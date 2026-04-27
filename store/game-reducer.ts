/**
 * Game state reducer
 */

import { CHARACTERS } from '@/domain/characters';
import { GAME_CONFIG } from '@/domain/constants';
import { captureToken } from '@/domain/game-logic';
import { Character, CharacterToken, GameState, PlayerId, Token, TokenStatus } from '@/domain/types';
import { GameAction } from './actions';

/**
 * Create initial token state for a player (Legacy)
 */
function createInitialTokens(playerId: PlayerId): Token[] {
  return Array.from({ length: GAME_CONFIG.TOKENS_PER_PLAYER }, (_, index) => ({
    id: `${playerId}-token-${index}`,
    playerId,
    positionIndex: -1,  // -1 = HOME
    status: 'HOME' as TokenStatus,
  }));
}

/**
 * Create a CharacterToken from a Character
 */
function createCharacterToken(playerId: PlayerId, character: Character, index: number): CharacterToken {
  return {
    id: `${playerId}-${character.id}`,
    playerId,
    character,
    positionIndex: -1, // -1 = HOME
    status: 'HOME' as TokenStatus,
    abilityCooldowns: character.abilities.reduce((acc, ability) => {
      acc[ability.name] = 0;
      return acc;
    }, {} as Record<string, number>),
    activeEffects: [],
  };
}

/**
 * Get initial game state
 */
export function getInitialState(): GameState {
  return {
    phase: 'HOME',
    players: {
      player1: {
        id: 'player1',
        characterTokens: [], // Start empty, will be filled during draft
        currentTurn: false,
        score: 0,
        // Legacy fields for compatibility
        character: null,
        tokens: createInitialTokens('player1'),
        abilityCooldown: 0,
        activeEffects: [],
      },
      player2: {
        id: 'player2',
        characterTokens: [], // Start empty, will be filled during draft
        currentTurn: false,
        score: 0,
        // Legacy fields for compatibility
        character: null,
        tokens: createInitialTokens('player2'),
        abilityCooldown: 0,
        activeEffects: [],
      },
    },
    currentPlayer: 'player1',
    diceValue: null,
    availableCharacters: [...CHARACTERS],
    draftOrder: [],
    currentDraftIndex: 0,
    winner: null,
    turnCount: 0,
    rollOrderResults: {
      player1: null,
      player2: null,
    },
    playerPicks: {
      player1: 0,
      player2: 0,
    },
  };
}

/**
 * Game reducer
 */
export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START_GAME':
      return {
        ...getInitialState(),
        phase: 'ROLL_ORDER',
        currentPlayer: 'player1',
      };

    case 'SET_PHASE':
      return {
        ...state,
        phase: action.payload,
      };

    case 'ROLL_ORDER_DICE': {
      const { playerId, value } = action.payload;
      const newResults = {
        ...state.rollOrderResults,
        [playerId]: value,
      };

      // Check if both players have rolled
      if (newResults.player1 !== null && newResults.player2 !== null) {
        // Determine draft order (Snake draft: 8 picks total, 4 per player)
        let draftOrder: PlayerId[];
        
        if (newResults.player1 > newResults.player2) {
          // Player 1 wins: P1, P2, P2, P1, P1, P2, P2, P1
          draftOrder = ['player1', 'player2', 'player2', 'player1', 'player1', 'player2', 'player2', 'player1'];
        } else if (newResults.player2 > newResults.player1) {
          // Player 2 wins: P2, P1, P1, P2, P2, P1, P1, P2
          draftOrder = ['player2', 'player1', 'player1', 'player2', 'player2', 'player1', 'player1', 'player2'];
        } else {
          // Tie - reset and roll again
          return {
            ...state,
            rollOrderResults: { player1: null, player2: null },
            currentPlayer: 'player1',
          };
        }

        return {
          ...state,
          rollOrderResults: newResults,
          draftOrder,
          currentPlayer: draftOrder[0],
          phase: 'DRAFT',
          currentDraftIndex: 0,
        };
      }

      // Switch to next player
      const nextPlayer = playerId === 'player1' ? 'player2' : 'player1';
      return {
        ...state,
        rollOrderResults: newResults,
        currentPlayer: nextPlayer,
      };
    }

    case 'SET_DRAFT_ORDER':
      return {
        ...state,
        draftOrder: action.payload,
      };

    case 'SELECT_CHARACTER': {
      const { playerId, character } = action.payload;
      
      // Remove character from available pool
      const newAvailableCharacters = state.availableCharacters.filter(
        c => c.id !== character.id
      );

      // Get current pick count for this player
      const currentPickCount = state.playerPicks[playerId];
      
      // Create a new CharacterToken for this character
      const newCharacterToken = createCharacterToken(playerId, character, currentPickCount);
      
      // Add the CharacterToken to the player's collection
      const updatedPlayers = {
        ...state.players,
        [playerId]: {
          ...state.players[playerId],
          characterTokens: [...state.players[playerId].characterTokens, newCharacterToken],
          // Keep legacy character field for first pick (compatibility)
          character: currentPickCount === 0 ? character : state.players[playerId].character,
        },
      };

      // Update pick count
      const updatedPlayerPicks = {
        ...state.playerPicks,
        [playerId]: currentPickCount + 1,
      };

      const nextDraftIndex = state.currentDraftIndex + 1;
      
      // Check if draft is complete (8 picks total)
      if (nextDraftIndex >= state.draftOrder.length) {
        return {
          ...state,
          players: updatedPlayers,
          availableCharacters: newAvailableCharacters,
          playerPicks: updatedPlayerPicks,
          phase: 'GAME',
          currentPlayer: 'player1',
          currentDraftIndex: nextDraftIndex,
        };
      }

      // Move to next draft pick
      const nextPlayer = state.draftOrder[nextDraftIndex];
      return {
        ...state,
        players: updatedPlayers,
        availableCharacters: newAvailableCharacters,
        playerPicks: updatedPlayerPicks,
        currentPlayer: nextPlayer,
        currentDraftIndex: nextDraftIndex,
      };
    }

    case 'START_GAME_PHASE':
      return {
        ...state,
        phase: 'GAME',
        currentPlayer: 'player1',
        players: {
          ...state.players,
          player1: { ...state.players.player1, currentTurn: true },
          player2: { ...state.players.player2, currentTurn: false },
        },
      };

    case 'ROLL_DICE':
      return {
        ...state,
        diceValue: action.payload,
      };

    case 'MOVE_TOKEN': {
      const { tokenId, newState } = action.payload;
      const playerId = tokenId.startsWith('player1') ? 'player1' : 'player2';
      
      // Update CharacterTokens (new system)
      const updatedCharacterTokens = state.players[playerId].characterTokens.map(token =>
        token.id === tokenId ? { ...token, ...newState } : token
      );
      
      // Update legacy tokens for compatibility
      const updatedTokens = state.players[playerId].tokens?.map(token =>
        token.id === tokenId ? { ...token, ...newState } : token
      ) || [];

      // Update score if token reached goal
      const score = updatedCharacterTokens.filter(t => t.status === 'GOAL').length;

      // Check win condition (need all 4 tokens to reach goal)
      const hasWon = updatedCharacterTokens.length === 4 && 
                     updatedCharacterTokens.every(t => t.status === 'GOAL');

      return {
        ...state,
        players: {
          ...state.players,
          [playerId]: {
            ...state.players[playerId],
            characterTokens: updatedCharacterTokens,
            tokens: updatedTokens, // Legacy
            score,
          },
        },
        ...(hasWon && { winner: playerId, phase: 'END' }),
      };
    }

    case 'CAPTURE_TOKEN': {
      const tokenId = action.payload;
      const playerId = tokenId.startsWith('player1') ? 'player1' : 'player2';
      
      // Update CharacterTokens (new system)
      const updatedCharacterTokens = state.players[playerId].characterTokens.map(token =>
        token.id === tokenId 
          ? { ...token, positionIndex: -1, status: 'HOME' as TokenStatus, activeEffects: [] }
          : token
      );
      
      // Update legacy tokens for compatibility
      const updatedTokens = state.players[playerId].tokens?.map(token =>
        token.id === tokenId ? { ...token, ...captureToken(token) } : token
      ) || [];

      return {
        ...state,
        players: {
          ...state.players,
          [playerId]: {
            ...state.players[playerId],
            characterTokens: updatedCharacterTokens,
            tokens: updatedTokens, // Legacy
          },
        },
      };
    }

    case 'USE_ABILITY': {
      const playerId = action.payload;
      const character = state.players[playerId].character;
      
      if (!character) return state;

      // Legacy: Update player-level cooldown
      return {
        ...state,
        players: {
          ...state.players,
          [playerId]: {
            ...state.players[playerId],
            abilityCooldown: character.abilities?.[0]?.cooldown || 0,
          },
        },
      };
    }

    case 'DECREASE_COOLDOWNS': {
      // Decrease cooldowns for all CharacterTokens
      const updatedPlayers = {
        player1: {
          ...state.players.player1,
          abilityCooldown: Math.max(0, state.players.player1.abilityCooldown || 0 - 1),
          characterTokens: state.players.player1.characterTokens.map(token => ({
            ...token,
            abilityCooldowns: Object.keys(token.abilityCooldowns).reduce((acc, abilityName) => {
              acc[abilityName] = Math.max(0, token.abilityCooldowns[abilityName] - 1);
              return acc;
            }, {} as Record<string, number>),
          })),
        },
        player2: {
          ...state.players.player2,
          abilityCooldown: Math.max(0, state.players.player2.abilityCooldown || 0 - 1),
          characterTokens: state.players.player2.characterTokens.map(token => ({
            ...token,
            abilityCooldowns: Object.keys(token.abilityCooldowns).reduce((acc, abilityName) => {
              acc[abilityName] = Math.max(0, token.abilityCooldowns[abilityName] - 1);
              return acc;
            }, {} as Record<string, number>),
          })),
        },
      };

      return {
        ...state,
        players: updatedPlayers,
      };
    }

    case 'END_TURN': {
      const nextPlayer = state.currentPlayer === 'player1' ? 'player2' : 'player1';
      
      return {
        ...state,
        currentPlayer: nextPlayer,
        diceValue: null,
        turnCount: state.turnCount + 1,
        players: {
          ...state.players,
          [state.currentPlayer]: {
            ...state.players[state.currentPlayer],
            currentTurn: false,
          },
          [nextPlayer]: {
            ...state.players[nextPlayer],
            currentTurn: true,
          },
        },
      };
    }

    case 'SET_WINNER':
      return {
        ...state,
        winner: action.payload,
        phase: 'END',
      };

    case 'RESET_GAME':
      return getInitialState();

    case 'UPDATE_PLAYER_STATE': {
      const { playerId, updates } = action.payload;
      return {
        ...state,
        players: {
          ...state.players,
          [playerId]: {
            ...state.players[playerId],
            ...updates,
          },
        },
      };
    }

    default:
      return state;
  }
}
