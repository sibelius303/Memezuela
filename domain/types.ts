/**
 * Core types for the Ludo game with special characters
 */

export type PlayerId = 'player1' | 'player2';

export type GamePhase = 
  | 'HOME'
  | 'ROLL_ORDER'
  | 'DRAFT'
  | 'GAME'
  | 'END';

export type TokenStatus = 
  | 'HOME'      // In starting base
  | 'PLAYING'   // On the track (active)
  | 'GOAL';     // Reached goal

export type AbilityType =
  | 'INSTANT'   // Use immediately
  | 'PASSIVE'   // Always active
  | 'TRIGGERED'; // Activates on specific event

export type CellType = 
  | 'BOOST'      // Advance extra steps
  | 'TRAP'       // Move backwards
  | 'SAFE'       // Cannot be captured
  | 'TELEPORT';  // Jump to another cell

export interface Position {
  row: number;
  col: number;
}

// Legacy Token interface - will be replaced by CharacterToken
export interface Token {
  id: string;
  playerId: PlayerId;
  positionIndex: number; // Index in the TRACK array (-1 = HOME)
  status: TokenStatus;
}

// New: Each token is a unique character
export interface CharacterToken {
  id: string; // Unique token ID: e.g., "player1-speedster"
  playerId: PlayerId;
  character: Character; // The character this token represents
  positionIndex: number; // Index in the TRACK array (-1 = HOME)
  status: TokenStatus;
  abilityCooldowns: Record<string, number>; // Cooldown per ability
  activeEffects: ActiveEffect[]; // Effects active on this specific token
}

export interface Character {
  id: string;
  name: string;
  description: string;
  icon: string; // Emoji for UI
  image: string; // Image path for board token
  abilities: Ability[]; // Multiple abilities per character
  sounds: CharacterSounds;
  rarity?: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface CharacterSounds {
  captured: string; // Sound when this character is captured
  abilityActivate: string; // Sound when ability is activated
  move?: string; // Optional: unique move sound
}

export interface Ability {
  name: string;
  description: string;
  type: AbilityType;
  cooldown: number; // In turns
  effect: AbilityEffect;
}

export type AbilityEffect =
  | { type: 'EXTRA_DICE'; value: number }
  | { type: 'MOVE_MODIFIER'; value: number }
  | { type: 'REROLL' }
  | { type: 'TELEPORT'; range: number }
  | { type: 'SHIELD'; duration: number }
  | { type: 'CAPTURE_BONUS'; value: number }
  | { type: 'SWAP_POSITIONS' }
  | { type: 'DOUBLE_MOVE' };

export interface PlayerState {
  id: PlayerId;
  characterTokens: CharacterToken[]; // 4 unique character tokens
  currentTurn: boolean;
  score: number; // Tokens that reached the goal
  // Legacy fields (keep for compatibility during migration)
  character?: Character | null;
  tokens?: Token[];
  abilityCooldown?: number;
  activeEffects?: ActiveEffect[];
}

export interface ActiveEffect {
  type: string;
  duration: number;
  value?: any;
}

export interface DiceRoll {
  value: number;
  timestamp: number;
}

export interface GameState {
  phase: GamePhase;
  players: Record<PlayerId, PlayerState>;
  currentPlayer: PlayerId;
  diceValue: number | null;
  availableCharacters: Character[]; // Pool of characters to draft from
  draftOrder: PlayerId[]; // 8 picks total (4 per player)
  currentDraftIndex: number;
  winner: PlayerId | null;
  turnCount: number;
  rollOrderResults: Record<PlayerId, number | null>;
  // Track how many picks each player has made (0-4)
  playerPicks: Record<PlayerId, number>;
}

export interface BoardCell {
  index: number;
  position: Position;
  type: 'NORMAL' | 'SAFE' | 'START' | 'HOME' | 'GOAL' | CellType;
  owner?: PlayerId;
}
