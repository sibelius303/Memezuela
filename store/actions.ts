/**
 * Game actions for the reducer
 */

import { Character, PlayerId, Token } from '@/domain/types';

export type GameAction =
  | { type: 'START_GAME' }
  | { type: 'SET_PHASE'; payload: 'HOME' | 'ROLL_ORDER' | 'DRAFT' | 'GAME' | 'END' }
  | { type: 'ROLL_ORDER_DICE'; payload: { playerId: PlayerId; value: number } }
  | { type: 'SET_DRAFT_ORDER'; payload: PlayerId[] }
  | { type: 'SELECT_CHARACTER'; payload: { playerId: PlayerId; character: Character } }
  | { type: 'START_GAME_PHASE' }
  | { type: 'ROLL_DICE'; payload: number }
  | { type: 'MOVE_TOKEN'; payload: { tokenId: string; newState: Partial<Token> } }
  | { type: 'CAPTURE_TOKEN'; payload: string }
  | { type: 'USE_ABILITY'; payload: PlayerId }
  | { type: 'DECREASE_COOLDOWNS' }
  | { type: 'END_TURN' }
  | { type: 'SET_WINNER'; payload: PlayerId }
  | { type: 'RESET_GAME' }
  | { type: 'UPDATE_PLAYER_STATE'; payload: { playerId: PlayerId; updates: any } };
