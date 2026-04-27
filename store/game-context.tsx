/**
 * Game Context Provider
 * Central state management for the entire game
 */

import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { GameState, PlayerId, Character, Token } from '@/domain/types';
import { gameReducer, getInitialState } from './game-reducer';
import { GameAction } from './actions';

interface GameContextType {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  
  // Convenience methods
  startGame: () => void;
  rollOrderDice: (playerId: PlayerId, value: number) => void;
  selectCharacter: (playerId: PlayerId, character: Character) => void;
  rollDice: (value: number) => void;
  moveToken: (tokenId: string, newState: Partial<Token>) => void;
  captureToken: (tokenId: string) => void;
  useAbility: (playerId: PlayerId) => void;
  endTurn: () => void;
  resetGame: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, getInitialState());

  const contextValue: GameContextType = {
    state,
    dispatch,

    // Convenience methods
    startGame: () => dispatch({ type: 'START_GAME' }),
    
    rollOrderDice: (playerId: PlayerId, value: number) =>
      dispatch({ type: 'ROLL_ORDER_DICE', payload: { playerId, value } }),
    
    selectCharacter: (playerId: PlayerId, character: Character) =>
      dispatch({ type: 'SELECT_CHARACTER', payload: { playerId, character } }),
    
    rollDice: (value: number) =>
      dispatch({ type: 'ROLL_DICE', payload: value }),
    
    moveToken: (tokenId: string, newState: Partial<Token>) =>
      dispatch({ type: 'MOVE_TOKEN', payload: { tokenId, newState } }),
    
    captureToken: (tokenId: string) =>
      dispatch({ type: 'CAPTURE_TOKEN', payload: tokenId }),
    
    useAbility: (playerId: PlayerId) =>
      dispatch({ type: 'USE_ABILITY', payload: playerId }),
    
    endTurn: () => {
      dispatch({ type: 'DECREASE_COOLDOWNS' });
      dispatch({ type: 'END_TURN' });
    },
    
    resetGame: () => dispatch({ type: 'RESET_GAME' }),
  };

  return (
    <GameContext.Provider value={contextValue}>
      {children}
    </GameContext.Provider>
  );
}

/**
 * Hook to use game context
 */
export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within GameProvider');
  }
  return context;
}
