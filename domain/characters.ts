/**
 * Character definitions with unique abilities
 * Each character represents a unique token/piece with its own:
 * - Multiple abilities
 * - Unique sounds
 * - Unique image/appearance
 */

import { Character } from './types';

export const CHARACTERS: Character[] = [
  {
    id: 'speedster',
    name: 'Velocista',
    description: 'Mueve fichas más rápido',
    icon: '⚡',
    image: 'speedster.png',
    rarity: 'common',
    abilities: [
      {
        name: 'Impulso Rápido',
        description: 'Añade +2 al resultado del dado (Cooldown: 3 turnos)',
        type: 'INSTANT',
        cooldown: 3,
        effect: { type: 'MOVE_MODIFIER', value: 2 },
      },
    ],
    sounds: {
      captured: 'speedster_captured.ogg',
      abilityActivate: 'speedster_ability.ogg',
    },
  },
  {
    id: 'guardian',
    name: 'Guardián',
    description: 'Protege tus fichas',
    icon: '🛡️',
    image: 'guardian.png',
    rarity: 'rare',
    abilities: [
      {
        name: 'Escudo Protector',
        description: 'No puede ser capturado durante 2 turnos (Cooldown: 4 turnos)',
        type: 'INSTANT',
        cooldown: 4,
        effect: { type: 'SHIELD', duration: 2 },
      },
    ],
    sounds: {
      captured: 'guardian_captured.ogg',
      abilityActivate: 'guardian_ability.ogg',
    },
  },
  {
    id: 'lucky',
    name: 'Afortunado',
    description: 'Suerte con los dados',
    icon: '🍀',
    image: 'lucky.png',
    rarity: 'common',
    abilities: [
      {
        name: 'Segunda Oportunidad',
        description: 'Vuelve a tirar el dado (Cooldown: 3 turnos)',
        type: 'INSTANT',
        cooldown: 3,
        effect: { type: 'REROLL' },
      },
    ],
    sounds: {
      captured: 'lucky_captured.ogg',
      abilityActivate: 'lucky_ability.ogg',
    },
  },
  {
    id: 'teleporter',
    name: 'Teletransportador',
    description: 'Salta espacios',
    icon: '🌀',
    image: 'teleporter.png',
    rarity: 'epic',
    abilities: [
      {
        name: 'Salto Cuántico',
        description: 'Mueve hasta 8 casillas en cualquier dirección (Cooldown: 4 turnos)',
        type: 'INSTANT',
        cooldown: 4,
        effect: { type: 'TELEPORT', range: 8 },
      },
    ],
    sounds: {
      captured: 'teleporter_captured.ogg',
      abilityActivate: 'teleporter_ability.ogg',
    },
  },
  {
    id: 'hunter',
    name: 'Cazador',
    description: 'Bonus al capturar',
    icon: '🎯',
    image: 'hunter.png',
    rarity: 'rare',
    abilities: [
      {
        name: 'Instinto Asesino',
        description: 'Al capturar, mueve +3 espacios extra (Cooldown: 2 turnos)',
        type: 'INSTANT',
        cooldown: 2,
        effect: { type: 'CAPTURE_BONUS', value: 3 },
      },
    ],
    sounds: {
      captured: 'hunter_captured.ogg',
      abilityActivate: 'hunter_ability.ogg',
    },
  },
  {
    id: 'trickster',
    name: 'Tramposo',
    description: 'Intercambia posiciones',
    icon: '🎭',
    image: 'trickster.png',
    rarity: 'epic',
    abilities: [
      {
        name: 'Cambiazo',
        description: 'Intercambia posición con una ficha enemiga (Cooldown: 5 turnos)',
        type: 'INSTANT',
        cooldown: 5,
        effect: { type: 'SWAP_POSITIONS' },
      },
    ],
    sounds: {
      captured: 'trickster_captured.ogg',
      abilityActivate: 'trickster_ability.ogg',
    },
  },
  {
    id: 'twin',
    name: 'Gemelo',
    description: 'Mueve dos fichas',
    icon: '👥',
    image: 'twin.png',
    rarity: 'rare',
    abilities: [
      {
        name: 'Movimiento Doble',
        description: 'Divide el resultado del dado entre dos fichas (Cooldown: 3 turnos)',
        type: 'INSTANT',
        cooldown: 3,
        effect: { type: 'DOUBLE_MOVE' },
      },
    ],
    sounds: {
      captured: 'twin_captured.ogg',
      abilityActivate: 'twin_ability.ogg',
    },
  },
  {
    id: 'gambler',
    name: 'Apostador',
    description: 'Todo o nada',
    icon: '🎲',
    image: 'gambler.png',
    rarity: 'legendary',
    abilities: [
      {
        name: 'Doble o Nada',
        description: 'Tira dos dados, usa la suma o el mayor (Cooldown: 4 turnos)',
        type: 'INSTANT',
        cooldown: 4,
        effect: { type: 'EXTRA_DICE', value: 1 },
      },
    ],
    sounds: {
      captured: 'gambler_captured.ogg',
      abilityActivate: 'gambler_ability.ogg',
    },
  },
];

/**
 * Get a character by ID
 */
export function getCharacterById(id: string): Character | undefined {
  return CHARACTERS.find(char => char.id === id);
}

/**
 * Get random characters for draft
 */
export function getRandomCharacters(count: number): Character[] {
  const shuffled = [...CHARACTERS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}
