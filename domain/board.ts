/**
 * Board layout and path generation for Ludo with Ring-based Labyrinth System
 * 
 * The board consists of:
 * - A square grid with concentric rings (layers)
 * - A single valid TRACK path that spirals from outer rings to center
 * - Corner JUMPS that allow skipping to inner rings
 * - Special cells (BOOST, TRAP, SAFE, TELEPORT)
 */

import { BoardCell, CellType, Position } from './types';

/**
 * Ring definitions
 * Each ring represents a layer of the maze, from outermost to center
 */
export interface RingDefinition {
  ringNumber: number;      // 0 = outermost, increases toward center
  startIndex: number;      // First index in TRACK for this ring
  endIndex: number;        // Last index in TRACK for this ring
  corners: {               // Corner positions in this ring
    topLeft: number;       // Index in TRACK
    topRight: number;
    bottomRight: number;
    bottomLeft: number;
  };
}

/**
 * Jump mapping from outer ring corners to inner ring corners
 * When a token lands on a jump point, it automatically moves to the destination
 * Player-specific to avoid cross-contamination
 */
export interface JumpPoint {
  fromIndex: number;       // Source position index
  toIndex: number;         // Destination position index
  ringFrom: number;        // Source ring number
  ringTo: number;          // Destination ring number
  playerId?: 'player1' | 'player2'; // Which player this jump belongs to
}

/**
 * Generate the complete TRACK with ring-based labyrinth structure
 * Movement is clockwise around each ring
 * Bridges connect rings at specific positions (mandatory transitions)
 */
export function generateRingTrack(): Position[] {
  const track: Position[] = [];
  
  // Ring definitions: [topRow, bottomRow, leftCol, rightCol]
  const rings = [
    { top: 0, bottom: 14, left: 2, right: 12 },  // Ring 1 (exterior)
    { top: 1, bottom: 13, left: 3, right: 11 },  // Ring 2
    { top: 2, bottom: 12, left: 4, right: 10 },  // Ring 3
    { top: 3, bottom: 11, left: 5, right: 9 },   // Ring 4
    { top: 4, bottom: 10, left: 6, right: 8 },   // Ring 5
  ];
  
  // Player 1 bridge positions (where to jump to next ring)
  const player1Bridges = [
    { ring: 0, row: 1, col: 2 },   // Ring 1 → Ring 2
    { ring: 1, row: 2, col: 3 },   // Ring 2 → Ring 3
    { ring: 2, row: 3, col: 4 },   // Ring 3 → Ring 4
    { ring: 3, row: 4, col: 5 },   // Ring 4 → Ring 5
    { ring: 4, row: 5, col: 6 },   // Ring 5 → Center
  ];
  
  // Player 2 bridge positions (where to jump to next ring)
  // Bottom-right corner path (valid TRACK positions)
  const player2Bridges = [
    { ring: 0, row: 14, col: 12 }, // Ring 1 → Ring 2 (bottom-right corner)
    { ring: 1, row: 13, col: 11 }, // Ring 2 → Ring 3 (bottom-right corner)
    { ring: 2, row: 12, col: 10 }, // Ring 3 → Ring 4 (bottom-right corner)
    { ring: 3, row: 11, col: 9 },  // Ring 4 → Ring 5 (bottom-right corner)
    { ring: 4, row: 10, col: 8 },  // Ring 5 → Center (bottom-right corner)
  ];
  
  // Build each ring clockwise
  for (let ringIdx = 0; ringIdx < rings.length; ringIdx++) {
    const ring = rings[ringIdx];
    
    // Top edge (left to right) - clockwise start
    for (let col = ring.left; col <= ring.right; col++) {
      track.push({ row: ring.top, col });
    }
    
    // Right edge (top to bottom)
    for (let row = ring.top + 1; row <= ring.bottom; row++) {
      track.push({ row, col: ring.right });
    }
    
    // Bottom edge (right to left)
    for (let col = ring.right - 1; col >= ring.left; col--) {
      track.push({ row: ring.bottom, col });
    }
    
    // Left edge (bottom to top) - back to start
    for (let row = ring.bottom - 1; row > ring.top; row--) {
      track.push({ row, col: ring.left });
    }
  }
  
  // Add center goal position (7,7)
  track.push({ row: 7, col: 7 });
  
  return track;
}

/**
 * Define all rings in the board
 */
export function defineRings(): RingDefinition[] {
  const track = generateRingTrack();
  const rings: RingDefinition[] = [];
  
  // Ring sizes (approximate based on perimeter)
  // Ring 0: 15x15 perimeter = ~56 cells
  // Ring 1: 11x11 perimeter = ~40 cells
  // Ring 2: 7x7 perimeter = ~24 cells
  // Ring 3: 3x3 perimeter = ~8 cells
  
  const ringSizes = [56, 40, 24, 8];
  let currentIndex = 0;
  
  for (let i = 0; i < ringSizes.length; i++) {
    const size = ringSizes[i];
    const startIndex = currentIndex;
    const endIndex = Math.min(currentIndex + size - 1, track.length - 2); // -2 to exclude goal
    
    // Calculate corner positions within this ring
    const ringLength = endIndex - startIndex + 1;
    const quarterLength = Math.floor(ringLength / 4);
    
    rings.push({
      ringNumber: i,
      startIndex,
      endIndex,
      corners: {
        topLeft: startIndex,                           // Start of top edge
        topRight: startIndex + quarterLength,          // End of top edge
        bottomRight: startIndex + (quarterLength * 2), // End of right edge
        bottomLeft: startIndex + (quarterLength * 3),  // End of bottom edge
      },
    });
    
    currentIndex = endIndex + 1;
  }
  
  return rings;
}

/**
 * Generate jump points that connect ring to ring via bridges
 * Bridges are mandatory - when a player lands on a bridge position,
 * they automatically jump to the next ring following clockwise direction
 * Each bridge has explicit origin and destination positions
 */
export function generateJumps(): Map<number, JumpPoint> {
  const jumps = new Map<number, JumpPoint>();
  const track = generateRingTrack();
  
  // Player 1 bridges with explicit destinations (clockwise path)
  // Each bridge defines: origin → destination (next position clockwise in next ring)
  const player1Bridges = [
    { from: { row: 0, col: 2 }, to: { row: 1, col: 3 } },   // Ring 1 → Ring 2
    { from: { row: 1, col: 3 }, to: { row: 2, col: 4 } },   // Ring 2 → Ring 3
    { from: { row: 2, col: 4 }, to: { row: 3, col: 5 } },   // Ring 3 → Ring 4
    { from: { row: 3, col: 5 }, to: { row: 4, col: 6 } },   // Ring 4 → Ring 5
    { from: { row: 4, col: 6 }, to: { row: 7, col: 7 } },   // Ring 5 → Center
  ];
  
  // Player 2 bridges with explicit destinations (bottom-right corner path)
  // These positions are on the TRACK (ring perimeters)
  const player2Bridges = [
    { from: { row: 14, col: 12 }, to: { row: 13, col: 11 } }, // Ring 1 → Ring 2
    { from: { row: 13, col: 11 }, to: { row: 12, col: 10 } }, // Ring 2 → Ring 3
    { from: { row: 12, col: 10 }, to: { row: 11, col: 9 } },  // Ring 3 → Ring 4
    { from: { row: 11, col: 9 }, to: { row: 10, col: 8 } },   // Ring 4 → Ring 5
    { from: { row: 10, col: 8 }, to: { row: 7, col: 7 } },    // Ring 5 → Center
  ];
  
  // Process Player 1 bridges
  for (const bridge of player1Bridges) {
    const fromIndex = track.findIndex(
      pos => pos.row === bridge.from.row && pos.col === bridge.from.col
    );
    const toIndex = track.findIndex(
      pos => pos.row === bridge.to.row && pos.col === bridge.to.col
    );
    
    if (fromIndex === -1 || toIndex === -1) continue;
    
    const ringFrom = getRingFromPosition(bridge.from);
    const ringTo = getRingFromPosition(bridge.to);
    
    jumps.set(fromIndex, {
      fromIndex,
      toIndex,
      ringFrom,
      ringTo,
      playerId: 'player1',
    });
  }
  
  // Process Player 2 bridges
  for (const bridge of player2Bridges) {
    const fromIndex = track.findIndex(
      pos => pos.row === bridge.from.row && pos.col === bridge.from.col
    );
    const toIndex = track.findIndex(
      pos => pos.row === bridge.to.row && pos.col === bridge.to.col
    );
    
    if (fromIndex === -1 || toIndex === -1) continue;
    
    const ringFrom = getRingFromPosition(bridge.from);
    const ringTo = getRingFromPosition(bridge.to);
    
    jumps.set(fromIndex, {
      fromIndex,
      toIndex,
      ringFrom,
      ringTo,
      playerId: 'player2',
    });
  }
  
  return jumps;
}

/**
 * Helper: Determine ring number from position
 */
function getRingFromPosition(pos: Position): number {
  // Check if it's the center goal
  if (pos.row === 7 && pos.col === 7) {
    return 5; // Center is ring 5 (goal)
  }
  
  const rings = [
    { top: 0, bottom: 14, left: 2, right: 12 },   // Ring 0
    { top: 1, bottom: 13, left: 3, right: 11 },   // Ring 1
    { top: 2, bottom: 12, left: 4, right: 10 },   // Ring 2
    { top: 3, bottom: 11, left: 5, right: 9 },    // Ring 3
    { top: 4, bottom: 10, left: 6, right: 8 },    // Ring 4
  ];
  
  for (let i = 0; i < rings.length; i++) {
    const ring = rings[i];
    if (pos.row >= ring.top && pos.row <= ring.bottom &&
        pos.col >= ring.left && pos.col <= ring.right) {
      // Check if it's on the actual border of this ring
      if (pos.row === ring.top || pos.row === ring.bottom ||
          pos.col === ring.left || pos.col === ring.right) {
        return i;
      }
    }
  }
  
  return -1; // Not on any ring
}

/**
 * Get the main game TRACK (exported for use throughout the game)
 */
export const TRACK = generateRingTrack();

/**
 * Update PLAYER_START_INDEX in constants with calculated indices
 */
(function updatePlayerStartIndices() {
  const constants = require('./constants');
  
  // Player 1 starts at (0, 2)
  const player1Index = TRACK.findIndex(pos => pos.row === 0 && pos.col === 2);
  if (player1Index >= 0) {
    constants.PLAYER_START_INDEX.player1 = player1Index;
  }
  
  // Player 2 starts at (14, 12)
  const player2Index = TRACK.findIndex(pos => pos.row === 14 && pos.col === 12);
  if (player2Index >= 0) {
    constants.PLAYER_START_INDEX.player2 = player2Index;
  }
})();

/**
 * Get all jump points (exported for use in game logic)
 */
export const JUMPS = generateJumps();

/**
 * Get all ring definitions (exported for visualization)
 */
export const RINGS = defineRings();

/**
 * Special cell definitions
 */
export interface SpecialCell {
  index: number;
  type: CellType;
  value?: number; // For BOOST (steps forward) or TRAP (steps back) or TELEPORT (destination index)
}

/**
 * Generate special cells distributed throughout the track
 * These provide strategic advantages or challenges
 */
export function generateSpecialCells(): Map<number, SpecialCell> {
  const specialCells = new Map<number, SpecialCell>();
  const trackLength = TRACK.length - 1; // Exclude goal
  
  // Distribution strategy: place special cells every ~8-12 steps
  // Avoid placing on jump points
  
  const jumpIndices = new Set(Array.from(JUMPS.keys()));
  
  // BOOST cells - advance extra steps
  const boostPositions = [8, 25, 42, 60, 78];
  boostPositions.forEach(index => {
    if (index < trackLength && !jumpIndices.has(index)) {
      specialCells.set(index, {
        index,
        type: 'BOOST',
        value: 3, // Move 3 extra steps forward
      });
    }
  });
  
  // TRAP cells - move backward
  const trapPositions = [15, 35, 55, 72, 90];
  trapPositions.forEach(index => {
    if (index < trackLength && !jumpIndices.has(index)) {
      specialCells.set(index, {
        index,
        type: 'TRAP',
        value: 4, // Move 4 steps backward
      });
    }
  });
  
  // SAFE cells - cannot be captured
  const safePositions = [20, 45, 65, 85];
  safePositions.forEach(index => {
    if (index < trackLength && !jumpIndices.has(index)) {
      specialCells.set(index, {
        index,
        type: 'SAFE',
      });
    }
  });
  
  // TELEPORT cells - jump to a different location
  const teleportPairs: Array<[number, number]> = [
    [12, 48], // Early to mid-game
    [30, 70], // Mid to late-game
  ];
  
  teleportPairs.forEach(([from, to]) => {
    if (from < trackLength && to < trackLength && 
        !jumpIndices.has(from) && !jumpIndices.has(to)) {
      specialCells.set(from, {
        index: from,
        type: 'TELEPORT',
        value: to,
      });
    }
  });
  
  return specialCells;
}

/**
 * Get all special cells (exported for use in game logic)
 */
export const SPECIAL_CELLS = generateSpecialCells();

/**
 * Check if an index has a special cell
 */
export function getSpecialCell(index: number): SpecialCell | undefined {
  return SPECIAL_CELLS.get(index);
}

/**
 * Apply special cell effect to position index
 * Returns new index after applying effect
 */
export function applySpecialCellEffect(index: number): number {
  const special = getSpecialCell(index);
  if (!special) return index;
  
  switch (special.type) {
    case 'BOOST':
      return Math.min(index + (special.value || 0), TRACK.length - 1);
    
    case 'TRAP':
      return Math.max(index - (special.value || 0), 0);
    
    case 'TELEPORT':
      return special.value || index;
    
    case 'SAFE':
      // No position change, just marks the cell as safe
      return index;
    
    default:
      return index;
  }
}


/**
 * Convert position index to grid coordinates
 */
export function indexToPosition(index: number): Position {
  if (index < 0) {
    return { row: 0, col: 0 }; // HOME position handled separately
  }
  if (index >= TRACK.length) {
    return TRACK[TRACK.length - 1]; // GOAL
  }
  return TRACK[index];
}

/**
 * Check if a position is a jump point
 */
export function isJumpPoint(index: number): boolean {
  return JUMPS.has(index);
}

/**
 * Get next position moving clockwise within current ring
 * Returns the next position following clockwise direction
 */
export function getNextClockwisePosition(currentPos: Position): Position {
  // Determine which ring we're on
  const rings = [
    { top: 0, bottom: 14, left: 2, right: 12 },   // Ring 0
    { top: 1, bottom: 13, left: 3, right: 11 },   // Ring 1
    { top: 2, bottom: 12, left: 4, right: 10 },   // Ring 2
    { top: 3, bottom: 11, left: 5, right: 9 },    // Ring 3
    { top: 4, bottom: 10, left: 6, right: 8 },    // Ring 4
  ];
  
  // Find which ring we're on
  let currentRing = null;
  for (const ring of rings) {
    if ((currentPos.row === ring.top || currentPos.row === ring.bottom) &&
        currentPos.col >= ring.left && currentPos.col <= ring.right) {
      currentRing = ring;
      break;
    }
    if ((currentPos.col === ring.left || currentPos.col === ring.right) &&
        currentPos.row >= ring.top && currentPos.row <= ring.bottom) {
      currentRing = ring;
      break;
    }
  }
  
  if (!currentRing) {
    // Not on a ring border, return center or current
    return currentPos;
  }
  
  const { top, bottom, left, right } = currentRing;
  const { row, col } = currentPos;
  
  // Clockwise movement:
  // Top edge: move right
  if (row === top && col < right) {
    return { row, col: col + 1 };
  }
  // Top-right corner: move down
  if (row === top && col === right) {
    return { row: row + 1, col };
  }
  // Right edge: move down
  if (col === right && row < bottom) {
    return { row: row + 1, col };
  }
  // Bottom-right corner: move left
  if (row === bottom && col === right) {
    return { row, col: col - 1 };
  }
  // Bottom edge: move left
  if (row === bottom && col > left) {
    return { row, col: col - 1 };
  }
  // Bottom-left corner: move up
  if (row === bottom && col === left) {
    return { row: row - 1, col };
  }
  // Left edge: move up
  if (col === left && row > top) {
    return { row: row - 1, col };
  }
  // Top-left corner: move right (wrap around)
  if (row === top && col === left) {
    return { row, col: col + 1 };
  }
  
  // Shouldn't reach here
  return currentPos;
}

/**
 * Apply jump if token lands on jump point (player-specific)
 * Returns new index after jump, or original index if no jump or wrong player
 */
export function applyJump(index: number, playerId?: 'player1' | 'player2'): number {
  const jump = JUMPS.get(index);
  
  // Only apply jump if it belongs to this player (or no player specified)
  if (jump && (!jump.playerId || jump.playerId === playerId)) {
    return jump.toIndex;
  }
  
  return index;
}

/**
 * Get ring number for a given track index
 */
export function getRingNumber(index: number): number {
  for (const ring of RINGS) {
    if (index >= ring.startIndex && index <= ring.endIndex) {
      return ring.ringNumber;
    }
  }
  return -1; // Not in any ring (e.g., goal)
}

/**
 * Check if index is in the goal
 */
export function isGoal(index: number): boolean {
  return index >= TRACK.length - 1;
}

/**
 * Generate all board cells with metadata
 */
export function generateBoardCells(): BoardCell[] {
  const cells: BoardCell[] = [];

  TRACK.forEach((position, index) => {
    let type: BoardCell['type'] = 'NORMAL';
    
    // Determine cell type
    if (isGoal(index)) {
      type = 'GOAL';
    } else if (isJumpPoint(index)) {
      type = 'SAFE'; // Jump points are safe from capture
    }
    
    cells.push({
      index,
      position,
      type,
    });
  });

  return cells;
}
