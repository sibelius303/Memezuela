# Ejemplos de Uso - Sistema de Anillos

Este documento muestra ejemplos prácticos de cómo usar el nuevo sistema basado en anillos.

---

## 1. Inicializar Tokens

```typescript
import { Token, PlayerId } from '@/domain/types';
import { PLAYER_START_INDEX } from '@/domain/constants';

// Crear tokens para Player 1
const player1Tokens: Token[] = [
  {
    id: 'token-player1-0',
    playerId: 'player1',
    positionIndex: -1,  // En HOME
    status: 'HOME'
  },
  {
    id: 'token-player1-1',
    playerId: 'player1',
    positionIndex: -1,
    status: 'HOME'
  },
  {
    id: 'token-player1-2',
    playerId: 'player1',
    positionIndex: -1,
    status: 'HOME'
  },
  {
    id: 'token-player1-3',
    playerId: 'player1',
    positionIndex: -1,
    status: 'HOME'
  }
];
```

---

## 2. Sacar una Ficha de HOME

```typescript
import { canExitHome, getNewPosition } from '@/domain/game-logic';

const token: Token = {
  id: 'token-player1-0',
  playerId: 'player1',
  positionIndex: -1,
  status: 'HOME'
};

const diceValue = 6;  // Necesario para salir de HOME

// Verificar si puede salir
if (canExitHome(diceValue)) {
  // Obtener nueva posición
  const update = getNewPosition(token, diceValue, 'player1');
  
  // Actualizar token
  const updatedToken: Token = {
    ...token,
    ...update
  };
  
  console.log(updatedToken);
  // {
  //   id: 'token-player1-0',
  //   playerId: 'player1',
  //   positionIndex: 0,  // Índice de inicio de Player 1
  //   status: 'PLAYING'
  // }
}
```

---

## 3. Mover una Ficha en el Tablero

```typescript
import { canTokenMove, getNewPosition } from '@/domain/game-logic';
import { applyJump, applySpecialCellEffect } from '@/domain/board';

const token: Token = {
  id: 'token-player1-0',
  playerId: 'player1',
  positionIndex: 10,
  status: 'PLAYING'
};

const diceValue = 4;

// Verificar si puede moverse
if (canTokenMove(token, diceValue)) {
  // Calcular nueva posición (automáticamente aplica jumps y special cells)
  const update = getNewPosition(token, diceValue, 'player1');
  
  const updatedToken: Token = {
    ...token,
    ...update
  };
  
  console.log('Posición original:', token.positionIndex);
  console.log('Dado:', diceValue);
  console.log('Nueva posición:', updatedToken.positionIndex);
  console.log('Estado:', updatedToken.status);
}
```

---

## 4. Detectar y Aplicar Saltos

```typescript
import { JUMPS, isJumpPoint, applyJump, getRingNumber } from '@/domain/board';

const currentIndex = 14;  // Top-Right corner de Ring 0

console.log('Índice actual:', currentIndex);
console.log('¿Es punto de salto?', isJumpPoint(currentIndex));  // true
console.log('Ring actual:', getRingNumber(currentIndex));  // 0

if (isJumpPoint(currentIndex)) {
  const jumpedIndex = applyJump(currentIndex);
  console.log('Después del salto:', jumpedIndex);  // ~70 (Ring 1)
  console.log('Nuevo ring:', getRingNumber(jumpedIndex));  // 1
  
  const jump = JUMPS.get(currentIndex);
  console.log('Detalles del salto:', jump);
  // {
  //   fromIndex: 14,
  //   toIndex: 70,
  //   ringFrom: 0,
  //   ringTo: 1
  // }
}
```

---

## 5. Interactuar con Celdas Especiales

```typescript
import { SPECIAL_CELLS, getSpecialCell, applySpecialCellEffect } from '@/domain/board';

const index = 8;  // Celda BOOST

const special = getSpecialCell(index);
if (special) {
  console.log('Tipo:', special.type);        // 'BOOST'
  console.log('Valor:', special.value);      // 3
  
  // Aplicar efecto
  const newIndex = applySpecialCellEffect(index);
  console.log('Índice original:', index);     // 8
  console.log('Después de BOOST:', newIndex); // 11
}

// Ejemplo con TRAP
const trapIndex = 15;
const trapSpecial = getSpecialCell(trapIndex);
if (trapSpecial?.type === 'TRAP') {
  const afterTrap = applySpecialCellEffect(trapIndex);
  console.log('Índice antes de TRAP:', trapIndex);   // 15
  console.log('Después de TRAP:', afterTrap);        // 11 (15 - 4)
}

// Ejemplo con TELEPORT
const teleportIndex = 12;
const teleportSpecial = getSpecialCell(teleportIndex);
if (teleportSpecial?.type === 'TELEPORT') {
  const afterTeleport = applySpecialCellEffect(teleportIndex);
  console.log('Índice antes de TELEPORT:', teleportIndex);  // 12
  console.log('Después de TELEPORT:', afterTeleport);       // 48
}
```

---

## 6. Verificar Captura

```typescript
import { checkCapture, captureToken } from '@/domain/game-logic';

const movingToken: Token = {
  id: 'token-player1-0',
  playerId: 'player1',
  positionIndex: 25,
  status: 'PLAYING'
};

const allTokens: Token[] = [
  movingToken,
  {
    id: 'token-player2-0',
    playerId: 'player2',
    positionIndex: 25,  // Misma posición!
    status: 'PLAYING'
  }
];

// Verificar captura
const capturedToken = checkCapture(movingToken, allTokens, 'player1');

if (capturedToken) {
  console.log('¡Captura!', capturedToken.id);
  
  // Enviar ficha capturada a HOME
  const update = captureToken(capturedToken);
  const resetToken: Token = {
    ...capturedToken,
    ...update
  };
  
  console.log('Token enviado a HOME:', resetToken);
  // {
  //   id: 'token-player2-0',
  //   playerId: 'player2',
  //   positionIndex: -1,
  //   status: 'HOME'
  // }
}
```

---

## 7. Verificar Posiciones Seguras

```typescript
import { isSafePosition } from '@/domain/game-logic';
import { getSpecialCell, isJumpPoint } from '@/domain/board';

const positions = [20, 25, 14];

positions.forEach(index => {
  const isSafe = isSafePosition(index);
  const special = getSpecialCell(index);
  const isJump = isJumpPoint(index);
  
  console.log(`Índice ${index}:`);
  console.log('  ¿Es seguro?', isSafe);
  console.log('  ¿Es SAFE cell?', special?.type === 'SAFE');
  console.log('  ¿Es Jump Point?', isJump);
  
  if (isSafe) {
    console.log('  → No puede ser capturado aquí');
  }
});

// Output:
// Índice 20:
//   ¿Es seguro? true
//   ¿Es SAFE cell? true
//   ¿Es Jump Point? false
//   → No puede ser capturado aquí
//
// Índice 25:
//   ¿Es seguro? false
//   ¿Es SAFE cell? false
//   ¿Es Jump Point? false
//
// Índice 14:
//   ¿Es seguro? true
//   ¿Es SAFE cell? false
//   ¿Es Jump Point? true
//   → No puede ser capturado aquí
```

---

## 8. Obtener Tokens Movibles

```typescript
import { getMovableTokens, hasValidMoves } from '@/domain/game-logic';

const tokens: Token[] = [
  { id: 'token-1', playerId: 'player1', positionIndex: -1, status: 'HOME' },
  { id: 'token-2', playerId: 'player1', positionIndex: 10, status: 'PLAYING' },
  { id: 'token-3', playerId: 'player1', positionIndex: 127, status: 'GOAL' },
  { id: 'token-4', playerId: 'player1', positionIndex: 124, status: 'PLAYING' }
];

const diceValue = 3;

// Verificar si hay movimientos válidos
const hasMove = hasValidMoves(tokens, diceValue, 'player1');
console.log('¿Tiene movimientos válidos?', hasMove);  // true

// Obtener tokens que pueden moverse
const movableTokens = getMovableTokens(tokens, diceValue, 'player1');
console.log('Tokens movibles:', movableTokens.length);  // 2

movableTokens.forEach(token => {
  console.log(`- ${token.id}: posición ${token.positionIndex}`);
});

// Output:
// - token-2: posición 10
// - token-4: posición 124
```

---

## 9. Verificar Victoria

```typescript
import { checkWinCondition } from '@/domain/game-logic';

// Jugador que ganó
const winningTokens: Token[] = [
  { id: 'token-1', playerId: 'player1', positionIndex: 128, status: 'GOAL' },
  { id: 'token-2', playerId: 'player1', positionIndex: 128, status: 'GOAL' },
  { id: 'token-3', playerId: 'player1', positionIndex: 128, status: 'GOAL' },
  { id: 'token-4', playerId: 'player1', positionIndex: 128, status: 'GOAL' }
];

console.log('¿Player 1 ganó?', checkWinCondition(winningTokens));  // true

// Jugador que NO ganó
const playingTokens: Token[] = [
  { id: 'token-1', playerId: 'player2', positionIndex: 128, status: 'GOAL' },
  { id: 'token-2', playerId: 'player2', positionIndex: 120, status: 'PLAYING' },
  { id: 'token-3', playerId: 'player2', positionIndex: -1, status: 'HOME' },
  { id: 'token-4', playerId: 'player2', positionIndex: 115, status: 'PLAYING' }
];

console.log('¿Player 2 ganó?', checkWinCondition(playingTokens));  // false
```

---

## 10. Renderizar Token en el Tablero

```typescript
import { indexToPosition } from '@/domain/board';
import { HOME_POSITIONS } from '@/domain/constants';

function getTokenVisualPosition(token: Token): { row: number; col: number } {
  if (token.status === 'HOME') {
    // Usar posiciones HOME predefinidas
    const homePositions = HOME_POSITIONS[token.playerId];
    const tokenIndex = parseInt(token.id.split('-')[2]) || 0;
    return homePositions[tokenIndex];
  }
  
  // Convertir positionIndex a coordenadas
  return indexToPosition(token.positionIndex);
}

const token: Token = {
  id: 'token-player1-0',
  playerId: 'player1',
  positionIndex: 15,
  status: 'PLAYING'
};

const position = getTokenVisualPosition(token);
console.log('Posición visual:', position);  // { row: 0, col: 15 }

// Para token en HOME
const homeToken: Token = {
  id: 'token-player1-1',
  playerId: 'player1',
  positionIndex: -1,
  status: 'HOME'
};

const homePosition = getTokenVisualPosition(homeToken);
console.log('Posición HOME:', homePosition);  // { row: 11, col: 2 }
```

---

## 11. Simular un Turno Completo

```typescript
import {
  canTokenMove,
  getNewPosition,
  checkCapture,
  captureToken,
  getsAnotherTurn
} from '@/domain/game-logic';

function playTurn(
  token: Token,
  diceValue: number,
  allTokens: Token[],
  playerId: PlayerId
): { updatedToken: Token; capturedToken?: Token; extraTurn: boolean } {
  
  // 1. Verificar si puede moverse
  if (!canTokenMove(token, diceValue)) {
    console.log('Token no puede moverse');
    return { updatedToken: token, extraTurn: false };
  }
  
  // 2. Calcular nueva posición
  const update = getNewPosition(token, diceValue, playerId);
  const movedToken: Token = { ...token, ...update };
  
  console.log(`Token movió de ${token.positionIndex} a ${movedToken.positionIndex}`);
  
  // 3. Verificar captura
  const captured = checkCapture(movedToken, allTokens, playerId);
  let capturedTokenUpdate: Token | undefined;
  
  if (captured) {
    console.log(`¡Captura! Token ${captured.id} enviado a HOME`);
    const captureUpdate = captureToken(captured);
    capturedTokenUpdate = { ...captured, ...captureUpdate };
  }
  
  // 4. Verificar si obtiene otro turno
  const extraTurn = getsAnotherTurn(diceValue);
  if (extraTurn) {
    console.log('¡Sacó 6! Turno extra');
  }
  
  return {
    updatedToken: movedToken,
    capturedToken: capturedTokenUpdate,
    extraTurn
  };
}

// Uso
const currentToken: Token = {
  id: 'token-player1-0',
  playerId: 'player1',
  positionIndex: 10,
  status: 'PLAYING'
};

const dice = 6;
const result = playTurn(currentToken, dice, [currentToken], 'player1');

console.log('Token actualizado:', result.updatedToken);
console.log('¿Turno extra?', result.extraTurn);
```

---

## 12. Explorar el TRACK

```typescript
import { TRACK, RINGS, getRingNumber } from '@/domain/board';

// Ver información del TRACK
console.log('Total de posiciones en TRACK:', TRACK.length);
console.log('Primera posición:', TRACK[0]);
console.log('Última posición (GOAL):', TRACK[TRACK.length - 1]);

// Explorar anillos
console.log('\nAnillos del tablero:');
RINGS.forEach(ring => {
  console.log(`Ring ${ring.ringNumber}:`);
  console.log(`  Índices: ${ring.startIndex} - ${ring.endIndex}`);
  console.log(`  Tamaño: ${ring.endIndex - ring.startIndex + 1} celdas`);
  console.log('  Esquinas:');
  console.log(`    Top-Left: ${ring.corners.topLeft}`);
  console.log(`    Top-Right: ${ring.corners.topRight}`);
  console.log(`    Bottom-Right: ${ring.corners.bottomRight}`);
  console.log(`    Bottom-Left: ${ring.corners.bottomLeft}`);
});

// Verificar ring de una posición
const index = 25;
const ring = getRingNumber(index);
console.log(`\nÍndice ${index} está en Ring ${ring}`);
```

---

## 13. Debugging de Movimientos

```typescript
import {
  indexToPosition,
  applyJump,
  applySpecialCellEffect,
  getSpecialCell,
  isJumpPoint,
  getRingNumber
} from '@/domain/board';

function debugMove(startIndex: number, diceValue: number): void {
  console.log('=== DEBUG MOVIMIENTO ===');
  console.log(`Inicio: índice ${startIndex}`);
  console.log(`  Posición: ${JSON.stringify(indexToPosition(startIndex))}`);
  console.log(`  Ring: ${getRingNumber(startIndex)}`);
  
  let currentIndex = startIndex + diceValue;
  console.log(`\nDespués de dado (${diceValue}): índice ${currentIndex}`);
  console.log(`  Posición: ${JSON.stringify(indexToPosition(currentIndex))}`);
  
  // Check jump
  if (isJumpPoint(currentIndex)) {
    const jumpedIndex = applyJump(currentIndex);
    console.log(`\n¡JUMP DETECTADO!`);
    console.log(`  De: índice ${currentIndex} (Ring ${getRingNumber(currentIndex)})`);
    console.log(`  A: índice ${jumpedIndex} (Ring ${getRingNumber(jumpedIndex)})`);
    currentIndex = jumpedIndex;
  }
  
  // Check special cell
  const special = getSpecialCell(currentIndex);
  if (special) {
    console.log(`\n¡CELDA ESPECIAL! Tipo: ${special.type}`);
    const afterSpecial = applySpecialCellEffect(currentIndex);
    console.log(`  De: índice ${currentIndex}`);
    console.log(`  A: índice ${afterSpecial}`);
    currentIndex = afterSpecial;
  }
  
  console.log(`\nFinal: índice ${currentIndex}`);
  console.log(`  Posición: ${JSON.stringify(indexToPosition(currentIndex))}`);
  console.log(`  Ring: ${getRingNumber(currentIndex)}`);
  console.log('========================\n');
}

// Ejecutar debug
debugMove(10, 5);
debugMove(12, 3);
debugMove(50, 8);
```

---

Estos ejemplos cubren los casos de uso más comunes del sistema de anillos. Para más detalles, consulta [RING_SYSTEM_GUIDE.md](./RING_SYSTEM_GUIDE.md).
