/**
 * Game constants and configuration
 */

import { PlayerId, Position } from './types';

export const GAME_CONFIG = {
  TOKENS_PER_PLAYER: 4,
  BOARD_SIZE: 15, // 15x15 grid
  DICE_SIDES: 6,
  ROLL_TO_START: 6, // Need a 6 to exit home
  TOTAL_CHARACTERS: 8,
  CHARACTERS_PER_PLAYER: 1,
} as const;

export const COLORS: Record<PlayerId, string> = {
  player1: '#06B6D4', // Cyan
  player2: '#DC2626', // Rojo intenso
};

export const PLAYER_NAMES: Record<PlayerId, string> = {
  player1: 'Jugador 1',
  player2: 'Jugador 2',
};

// Starting positions on the TRACK for each player
// Player 1 starts at row: 0, col: 2 (beginning of Ring 1)
// Player 2 starts at row: 14, col: 12 (opposite side of Ring 1)
export const PLAYER_START_INDEX: Record<PlayerId, number> = {
  player1: 0,   // Will be calculated based on position (0,2) in TRACK
  player2: 0,   // Will be calculated based on position (14,12) in TRACK
};

// Home base positions (where tokens start before entering the track)
// These are visual positions only, not part of the TRACK
export const HOME_POSITIONS: Record<PlayerId, Position[]> = {
  player1: [
    { row: 0, col: 0 },
    { row: 0, col: 1 },
    { row: 1, col: 0 },
    { row: 1, col: 1 },
  ],
  player2: [
    { row: 14, col: 14 },
    { row: 14, col: 13 },
    { row: 13, col: 14 },
    { row: 13, col: 13 },
  ],
};

// Animation durations (in milliseconds)
export const ANIMATION = {
  TOKEN_MOVE: 300,
  DICE_ROLL: 800,
  ABILITY_ACTIVATE: 500,
  CAPTURE: 400,
  CELEBRATE: 1000,
} as const;

// Sound effects identifiers
export const SOUNDS = {
  DICE_ROLL: 'dice-roll',
  TOKEN_MOVE: 'token-move',
  CAPTURE: 'capture',
  ABILITY_USE: 'ability-use',
  WIN: 'win',
  SELECT: 'select',
  ERROR: 'error',
} as const;
