/**
 * Core game logic and rules for Ludo with Ring-based System
 * All logic is based on positionIndex (single source of truth)
 */

import {
    JUMPS,
    TRACK,
    applyJump,
    applySpecialCellEffect,
    getSpecialCell
} from './board';
import { GAME_CONFIG, PLAYER_START_INDEX } from './constants';
import { PlayerId, Token } from './types';

/**
 * Check if a token can exit home base
 */
export function canExitHome(diceValue: number): boolean {
  return diceValue === GAME_CONFIG.ROLL_TO_START;
}

/**
 * Check if a token can move
 */
export function canTokenMove(token: Token, diceValue: number): boolean {
  // If in home, need a 6 to exit
  if (token.status === 'HOME') {
    return canExitHome(diceValue);
  }

  // If at goal, cannot move
  if (token.status === 'GOAL') {
    return false;
  }

  // Check if move would go beyond goal
  const newIndex = token.positionIndex + diceValue;
  if (newIndex > TRACK.length - 1) {
    return false; // Cannot overshoot the goal
  }

  return true;
}

/**
 * Get the new position after moving a token
 * This applies: dice roll -> jump (if applicable) -> special cell effect
 */
export function getNewPosition(
  token: Token,
  diceValue: number,
  playerId: PlayerId
): Partial<Token> {
  // Exiting home
  if (token.status === 'HOME') {
    const startIndex = PLAYER_START_INDEX[playerId];
    return {
      status: 'PLAYING',
      positionIndex: startIndex,
    };
  }

  // Moving on the track
  let newIndex = token.positionIndex + diceValue;
  
  // Check if reached goal
  if (newIndex >= TRACK.length - 1) {
    return {
      status: 'GOAL',
      positionIndex: TRACK.length - 1,
    };
  }
  
  // Apply jump if landed on jump point (player-specific)
  newIndex = applyJump(newIndex, playerId);
  
  // Apply special cell effect if landed on special cell
  newIndex = applySpecialCellEffect(newIndex);
  
  // Final check for goal (in case special cell pushed to goal)
  if (newIndex >= TRACK.length - 1) {
    return {
      status: 'GOAL',
      positionIndex: TRACK.length - 1,
    };
  }

  return {
    status: 'PLAYING',
    positionIndex: newIndex,
  };
}

/**
 * Check if a position is safe (cannot be captured)
 */
export function isSafePosition(index: number): boolean {
  const special = getSpecialCell(index);
  return special?.type === 'SAFE' || JUMPS.has(index);
}

/**
 * Check if a capture occurred
 * Returns the captured token if any
 */
export function checkCapture(
  movingToken: Token,
  allTokens: Token[],
  movingPlayerId: PlayerId
): Token | null {
  // Can't capture at safe positions or at goal
  if (isSafePosition(movingToken.positionIndex) || movingToken.status === 'GOAL') {
    return null;
  }

  // Find enemy token on the same position
  const capturedToken = allTokens.find(
    token =>
      token.playerId !== movingPlayerId &&
      token.status === 'PLAYING' &&
      token.positionIndex === movingToken.positionIndex &&
      !isSafePosition(token.positionIndex)
  );

  return capturedToken || null;
}

/**
 * Reset a token to home after being captured
 */
export function captureToken(token: Token): Partial<Token> {
  return {
    status: 'HOME',
    positionIndex: -1,
  };
}

/**
 * Check if a player has any valid moves
 */
export function hasValidMoves(
  tokens: Token[],
  diceValue: number,
  playerId: PlayerId
): boolean {
  return tokens.some(token => canTokenMove(token, diceValue));
}

/**
 * Check if a player has won
 */
export function checkWinCondition(tokens: Token[]): boolean {
  return tokens.every(token => token.status === 'GOAL');
}

/**
 * Calculate if player gets another turn (rolled a 6)
 */
export function getsAnotherTurn(diceValue: number): boolean {
  return diceValue === 6;
}

/**
 * Get available tokens that can move
 */
export function getMovableTokens(
  tokens: Token[],
  diceValue: number,
  playerId: PlayerId
): Token[] {
  return tokens.filter(token => canTokenMove(token, diceValue));
}
