# Guía de Migración - Sistema de Anillos

Esta guía te ayudará a migrar el código existente del sistema antiguo al nuevo sistema basado en anillos.

---

## ⚠️ Cambios Importantes

### 1. Estructura del Token

#### Antes (Sistema Antiguo)
```typescript
interface Token {
  id: string;
  playerId: PlayerId;
  status: TokenStatus;
  position: Position | null;      // ❌ REMOVIDO
  boardIndex: number;              // ❌ REMOVIDO
  inSafeZone: boolean;             // ❌ REMOVIDO
  safeZoneIndex: number;           // ❌ REMOVIDO
}
```

#### Ahora (Sistema de Anillos)
```typescript
interface Token {
  id: string;
  playerId: PlayerId;
  positionIndex: number;  // ✅ Única fuente de verdad
  status: TokenStatus;    // 'HOME' | 'PLAYING' | 'GOAL'
}
```

### 2. Estados del Token

#### Antes
```typescript
type TokenStatus = 
  | 'HOME'      
  | 'ACTIVE'    // ❌ CAMBIÓ
  | 'SAFE'      // ❌ REMOVIDO
  | 'FINISHED'; // ❌ CAMBIÓ
```

#### Ahora
```typescript
type TokenStatus = 
  | 'HOME'      // En base de inicio (positionIndex = -1)
  | 'PLAYING'   // En el TRACK (positionIndex >= 0)
  | 'GOAL';     // En la meta (positionIndex = TRACK.length - 1)
```

---

## 🔄 Patrones de Migración

### Patrón 1: Acceso a Posición

#### Antes
```typescript
// ❌ Sistema antiguo
const position = token.position;  // Position | null
const row = position?.row;
const col = position?.col;
```

#### Ahora
```typescript
// ✅ Sistema de anillos
import { indexToPosition } from '@/domain/board';

const position = indexToPosition(token.positionIndex);
const row = position.row;
const col = position.col;
```

### Patrón 2: Verificar si está en HOME

#### Antes
```typescript
// ❌ Sistema antiguo
if (token.status === 'HOME') {
  // ...
}
```

#### Ahora
```typescript
// ✅ Sistema de anillos (mismo código)
if (token.status === 'HOME') {
  // ...
}
// O también:
if (token.positionIndex === -1) {
  // ...
}
```

### Patrón 3: Verificar si está en Safe Zone

#### Antes
```typescript
// ❌ Sistema antiguo
if (token.inSafeZone) {
  // No puede ser capturado
}
```

#### Ahora
```typescript
// ✅ Sistema de anillos
import { isSafePosition } from '@/domain/game-logic';

if (isSafePosition(token.positionIndex)) {
  // No puede ser capturado
}
```

### Patrón 4: Verificar si llegó a la Meta

#### Antes
```typescript
// ❌ Sistema antiguo
if (token.status === 'FINISHED') {
  // ...
}
```

#### Ahora
```typescript
// ✅ Sistema de anillos
if (token.status === 'GOAL') {
  // ...
}
// O también:
import { isGoal } from '@/domain/board';

if (isGoal(token.positionIndex)) {
  // ...
}
```

### Patrón 5: Mover una Ficha

#### Antes
```typescript
// ❌ Sistema antiguo
import { getNewPosition } from '@/domain/game-logic';

const update = getNewPosition(token, diceValue, playerId);

// Update contenía:
// {
//   status: ...,
//   boardIndex: ...,
//   inSafeZone: ...,
//   safeZoneIndex: ...,
//   position: ...
// }
```

#### Ahora
```typescript
// ✅ Sistema de anillos
import { getNewPosition } from '@/domain/game-logic';

const update = getNewPosition(token, diceValue, playerId);

// Update ahora contiene solo:
// {
//   status: 'PLAYING' | 'GOAL',
//   positionIndex: number
// }

const updatedToken: Token = {
  ...token,
  ...update
};
```

### Patrón 6: Inicializar Token

#### Antes
```typescript
// ❌ Sistema antiguo
const token: Token = {
  id: 'token-player1-0',
  playerId: 'player1',
  status: 'HOME',
  position: null,
  boardIndex: -1,
  inSafeZone: false,
  safeZoneIndex: 0
};
```

#### Ahora
```typescript
// ✅ Sistema de anillos
const token: Token = {
  id: 'token-player1-0',
  playerId: 'player1',
  positionIndex: -1,
  status: 'HOME'
};
```

---

## 📝 Actualizar Reducer

### game-reducer.ts

Buscar y reemplazar los siguientes patrones:

#### Patrón: Mover Token

```typescript
// ❌ Antes
case 'MOVE_TOKEN': {
  const { tokenId, diceValue } = action.payload;
  // ...
  const updatedToken = {
    ...token,
    boardIndex: newBoardIndex,
    position: indexToPosition(newBoardIndex),
    inSafeZone: false,
    // ...
  };
}
```

```typescript
// ✅ Ahora
case 'MOVE_TOKEN': {
  const { tokenId, diceValue } = action.payload;
  // ...
  const update = getNewPosition(token, diceValue, currentPlayer);
  const updatedToken = {
    ...token,
    ...update
  };
}
```

#### Patrón: Salir de HOME

```typescript
// ❌ Antes
case 'EXIT_HOME': {
  const startIndex = PLAYER_START_INDEX[playerId];
  return {
    ...token,
    status: 'ACTIVE',
    boardIndex: startIndex,
    position: indexToPosition(startIndex),
    inSafeZone: false,
    safeZoneIndex: 0
  };
}
```

```typescript
// ✅ Ahora
case 'EXIT_HOME': {
  const update = getNewPosition(token, 6, playerId);
  return {
    ...token,
    ...update
  };
}
```

#### Patrón: Capturar Token

```typescript
// ❌ Antes
case 'CAPTURE_TOKEN': {
  return {
    ...token,
    status: 'HOME',
    position: null,
    boardIndex: -1,
    inSafeZone: false,
    safeZoneIndex: 0
  };
}
```

```typescript
// ✅ Ahora
import { captureToken } from '@/domain/game-logic';

case 'CAPTURE_TOKEN': {
  const update = captureToken(token);
  return {
    ...token,
    ...update
  };
}
```

---

## 🎨 Actualizar Componentes

### Board Component

Ya actualizado ✅ - No requiere cambios

### Token Component

```typescript
// ❌ Antes
interface TokenProps {
  token: {
    // ...
    position: Position | null;
    boardIndex: number;
  };
}
```

```typescript
// ✅ Ahora
interface TokenProps {
  token: {
    // ...
    positionIndex: number;
  };
}
```

### Cualquier componente que renderice posiciones

```typescript
// ❌ Antes
<View style={{
  left: token.position?.col * CELL_SIZE,
  top: token.position?.row * CELL_SIZE
}}>
```

```typescript
// ✅ Ahora
import { indexToPosition } from '@/domain/board';

const position = indexToPosition(token.positionIndex);
<View style={{
  left: position.col * CELL_SIZE,
  top: position.row * CELL_SIZE
}}>
```

---

## 🧪 Testing

### Casos de Prueba Importantes

```typescript
import { TRACK } from '@/domain/board';
import { getNewPosition, checkCapture } from '@/domain/game-logic';

describe('Ring System', () => {
  test('Token sale de HOME con dado 6', () => {
    const token: Token = {
      id: 'test',
      playerId: 'player1',
      positionIndex: -1,
      status: 'HOME'
    };
    
    const update = getNewPosition(token, 6, 'player1');
    
    expect(update.status).toBe('PLAYING');
    expect(update.positionIndex).toBe(0);
  });
  
  test('Token aplica salto en esquina', () => {
    const token: Token = {
      id: 'test',
      playerId: 'player1',
      positionIndex: 13,
      status: 'PLAYING'
    };
    
    const update = getNewPosition(token, 1, 'player1');
    
    // Índice 14 es jump point, debe saltar
    expect(update.positionIndex).toBeGreaterThan(14);
  });
  
  test('Token aplica celda BOOST', () => {
    const token: Token = {
      id: 'test',
      playerId: 'player1',
      positionIndex: 7,
      status: 'PLAYING'
    };
    
    const update = getNewPosition(token, 1, 'player1');
    
    // Índice 8 es BOOST (+3), debe estar en 11
    expect(update.positionIndex).toBe(11);
  });
  
  test('Token llega a GOAL', () => {
    const goalIndex = TRACK.length - 2;
    const token: Token = {
      id: 'test',
      playerId: 'player1',
      positionIndex: goalIndex,
      status: 'PLAYING'
    };
    
    const update = getNewPosition(token, 1, 'player1');
    
    expect(update.status).toBe('GOAL');
    expect(update.positionIndex).toBe(TRACK.length - 1);
  });
  
  test('No puede capturar en posición SAFE', () => {
    import { isSafePosition } from '@/domain/game-logic';
    
    const safeIndex = 20; // SAFE cell
    
    expect(isSafePosition(safeIndex)).toBe(true);
  });
});
```

---

## 📋 Checklist de Migración

### Archivos a Actualizar

- [x] `domain/types.ts` - ✅ Completado
- [x] `domain/board.ts` - ✅ Completado
- [x] `domain/game-logic.ts` - ✅ Completado
- [x] `domain/constants.ts` - ✅ Completado
- [x] `components/game/board.tsx` - ✅ Completado
- [x] `store/game-reducer.ts` - ✅ Completado
- [x] `store/game-context.tsx` - ✅ Completado (no requirió cambios)
- [x] `screens/game-screen.tsx` - ✅ Completado (no requirió cambios)
- [x] `components/game/token.tsx` - ✅ Completado

### Pasos Siguientes

1. **Actualizar game-reducer.ts**
   - Reemplazar acciones que usan `boardIndex`, `position`, etc.
   - Usar funciones de `game-logic.ts` en lugar de lógica manual
   
2. **Actualizar game-context.tsx**
   - Verificar inicialización de tokens
   - Actualizar helpers si existen
   
3. **Revisar screens/**
   - Buscar referencias directas a `token.position`
   - Reemplazar con `indexToPosition(token.positionIndex)`
   
4. **Testing completo**
   - Probar movimientos básicos
   - Probar saltos entre anillos
   - Probar celdas especiales
   - Probar capturas
   - Probar victoria

---

## 🆘 Solución de Problemas Comunes

### Error: "Cannot read property 'row' of null"

**Causa:** Intentando acceder a `token.position` que ya no existe

**Solución:**
```typescript
// ❌ Mal
const row = token.position?.row;

// ✅ Bien
import { indexToPosition } from '@/domain/board';
const position = indexToPosition(token.positionIndex);
const row = position.row;
```

### Error: "Property 'boardIndex' does not exist"

**Causa:** Usando propiedad antigua del token

**Solución:**
```typescript
// ❌ Mal
const index = token.boardIndex;

// ✅ Bien
const index = token.positionIndex;
```

### Error: "Property 'inSafeZone' does not exist"

**Causa:** Verificando safe zone con propiedad antigua

**Solución:**
```typescript
// ❌ Mal
if (token.inSafeZone) { ... }

// ✅ Bien
import { isSafePosition } from '@/domain/game-logic';
if (isSafePosition(token.positionIndex)) { ... }
```

### Error: Token status 'ACTIVE' no es válido

**Causa:** Usando estado antiguo

**Solución:**
```typescript
// ❌ Mal
token.status = 'ACTIVE';
token.status = 'FINISHED';

// ✅ Bien
token.status = 'PLAYING';
token.status = 'GOAL';
```

---

## 📞 Soporte

Si encuentras problemas durante la migración:

1. Revisa [RING_SYSTEM_GUIDE.md](./RING_SYSTEM_GUIDE.md) para entender el sistema
2. Consulta [RING_EXAMPLES.md](./RING_EXAMPLES.md) para ejemplos de código
3. Verifica que estás usando las funciones de `game-logic.ts` en lugar de lógica manual
4. Usa TypeScript - los errores de tipo te guiarán

---

**Última actualización:** 2026-04-26
