# Ring-Based Labyrinth System - Guía Completa

## 📋 Resumen

El tablero de juego ha sido rediseñado completamente para usar un **sistema basado en anillos (rings)** con estructura tipo laberinto. El modelo de datos ahora usa `positionIndex` como única fuente de verdad, eliminando la dependencia de coordenadas (row, col).

---

## 🎯 Arquitectura del Sistema

### 1. Modelo de Datos

#### Token (Ficha)
```typescript
interface Token {
  id: string;
  playerId: PlayerId;
  positionIndex: number;  // Índice en el TRACK (-1 = HOME)
  status: TokenStatus;    // 'HOME' | 'PLAYING' | 'GOAL'
}
```

**Importante:** `positionIndex` es la única fuente de verdad. Las coordenadas (row, col) se calculan dinámicamente desde el índice.

#### TRACK (Camino Válido)
```typescript
const TRACK: Position[] = [
  { row: 0, col: 0 },
  { row: 0, col: 1 },
  // ... más posiciones
  { row: 7, col: 7 }  // Goal (última posición)
];
```

- Array ordenado de todas las posiciones válidas
- Representa el único camino transitable
- Última posición = meta (goal)

---

## 🔄 Estructura de Anillos

El tablero se divide en **4 anillos concéntricos**:

```
Ring 0 (Externo):  Offset 0  - Perímetro exterior
Ring 1:            Offset 2  - Segunda capa
Ring 2:            Offset 4  - Tercera capa
Ring 3 (Interno):  Offset 6  - Capa más cercana al centro
Centro:            (7, 7)    - Meta final
```

### Definición de Anillo

```typescript
interface RingDefinition {
  ringNumber: number;      // 0 = más externo
  startIndex: number;      // Primer índice en TRACK
  endIndex: number;        // Último índice en TRACK
  corners: {
    topLeft: number;       // Índice de esquina superior izquierda
    topRight: number;      // Índice de esquina superior derecha
    bottomRight: number;   // Índice de esquina inferior derecha
    bottomLeft: number;    // Índice de esquina inferior izquierda
  };
}
```

---

## 🎯 Sistema de Saltos (JUMPS)

### Concepto

Cuando una ficha cae en una **esquina de un anillo**, automáticamente salta a la **misma esquina del anillo interior**.

### Implementación

```typescript
interface JumpPoint {
  fromIndex: number;       // Índice de origen
  toIndex: number;         // Índice de destino
  ringFrom: number;        // Anillo de origen
  ringTo: number;          // Anillo de destino
}

const JUMPS: Map<number, JumpPoint>;
```

### Ejemplo

```
Ring 0, Top-Right Corner (index 14) 
  ↓ JUMP
Ring 1, Top-Right Corner (index 58)
  ↓ JUMP
Ring 2, Top-Right Corner (index 90)
```

### Aplicación en el Juego

```typescript
function applyJump(index: number): number {
  const jump = JUMPS.get(index);
  return jump ? jump.toIndex : index;
}
```

Los saltos se aplican **automáticamente** después del movimiento del dado.

---

## ⚡ Celdas Especiales

### Tipos de Celdas

| Tipo | Icono | Efecto | Color |
|------|-------|--------|-------|
| `BOOST` | ⚡ | Avanza 3 pasos extra | Verde claro |
| `TRAP` | ⚠️ | Retrocede 4 pasos | Rojo claro |
| `SAFE` | 🛡️ | No puede ser capturado | Azul claro |
| `TELEPORT` | 🌀 | Salta a otra posición | Púrpura claro |

### Definición

```typescript
interface SpecialCell {
  index: number;           // Índice en TRACK
  type: CellType;          // Tipo de celda especial
  value?: number;          // Valor del efecto (pasos o destino)
}

const SPECIAL_CELLS: Map<number, SpecialCell>;
```

### Distribución

- **BOOST**: Índices 8, 25, 42, 60, 78
- **TRAP**: Índices 15, 35, 55, 72, 90
- **SAFE**: Índices 20, 45, 65, 85
- **TELEPORT**: Pares (12→48), (30→70)

Las celdas especiales **NO se colocan** en puntos de salto (jump points).

---

## 🎮 Flujo de Movimiento

### Secuencia de Aplicación

Cuando una ficha se mueve:

```
1. Tirar dado → obtener diceValue
2. Calcular nuevo índice: positionIndex + diceValue
3. Aplicar JUMP (si corresponde)
4. Aplicar efecto de SPECIAL CELL (si corresponde)
5. Verificar si llegó a GOAL
6. Actualizar token.positionIndex y token.status
```

### Código Simplificado

```typescript
function getNewPosition(token: Token, diceValue: number): Partial<Token> {
  let newIndex = token.positionIndex + diceValue;
  
  // Aplicar salto
  newIndex = applyJump(newIndex);
  
  // Aplicar celda especial
  newIndex = applySpecialCellEffect(newIndex);
  
  // Verificar goal
  if (newIndex >= TRACK.length - 1) {
    return { status: 'GOAL', positionIndex: TRACK.length - 1 };
  }
  
  return { status: 'PLAYING', positionIndex: newIndex };
}
```

---

## 🎨 Renderizado del Tablero

### Responsabilidad del Componente Board

El componente `Board.tsx` es **SOLO DE RENDERIZADO**:

✅ **Hace:**
- Convierte `positionIndex` → `(row, col)` usando `indexToPosition()`
- Dibuja celdas con colores según anillo y tipo
- Renderiza iconos de celdas especiales
- Muestra fichas en sus posiciones

❌ **NO Hace:**
- Validar movimientos
- Calcular nueva posición
- Aplicar reglas de juego
- Manejar lógica de captura

### Conversión de Índice a Posición

```typescript
function indexToPosition(index: number): Position {
  if (index < 0) return { row: 0, col: 0 }; // HOME
  if (index >= TRACK.length) return TRACK[TRACK.length - 1]; // GOAL
  return TRACK[index];
}
```

### Renderizado de Fichas

```typescript
const getTokenPosition = (token: Token): Position => {
  if (token.status === 'HOME') {
    // Usar posiciones HOME predefinidas
    const homePositions = HOME_POSITIONS[token.playerId];
    const tokenIndex = parseInt(token.id.split('-')[2]) || 0;
    return homePositions[tokenIndex];
  }
  
  // Convertir índice a coordenadas
  return indexToPosition(token.positionIndex);
};
```

---

## 🔧 API Principal

### En `domain/board.ts`

```typescript
// Constantes exportadas
export const TRACK: Position[];
export const JUMPS: Map<number, JumpPoint>;
export const SPECIAL_CELLS: Map<number, SpecialCell>;
export const RINGS: RingDefinition[];

// Funciones de utilidad
export function indexToPosition(index: number): Position;
export function isJumpPoint(index: number): boolean;
export function applyJump(index: number): number;
export function getSpecialCell(index: number): SpecialCell | undefined;
export function applySpecialCellEffect(index: number): number;
export function getRingNumber(index: number): number;
export function isGoal(index: number): boolean;
```

### En `domain/game-logic.ts`

```typescript
// Lógica de movimiento
export function canTokenMove(token: Token, diceValue: number): boolean;
export function getNewPosition(token: Token, diceValue: number, playerId: PlayerId): Partial<Token>;

// Interacción entre fichas
export function isSafePosition(index: number): boolean;
export function checkCapture(movingToken: Token, allTokens: Token[], playerId: PlayerId): Token | null;
export function captureToken(token: Token): Partial<Token>;

// Utilidades
export function hasValidMoves(tokens: Token[], diceValue: number, playerId: PlayerId): boolean;
export function checkWinCondition(tokens: Token[]): boolean;
export function getMovableTokens(tokens: Token[], diceValue: number, playerId: PlayerId): Token[];
```

---

## 📊 Ventajas del Sistema

### ✨ Beneficios Clave

1. **Fuente única de verdad**: `positionIndex` elimina inconsistencias
2. **Escalabilidad**: Fácil agregar más anillos o celdas especiales
3. **Flexibilidad**: TRACK puede modificarse sin cambiar lógica
4. **Separación de concerns**: Lógica vs. Renderizado
5. **Testeable**: Fácil de probar con índices numéricos
6. **Estrategia profunda**: Saltos y celdas especiales crean decisiones interesantes

### 🎯 Comparación con Sistema Anterior

| Aspecto | Sistema Anterior | Sistema de Anillos |
|---------|------------------|-------------------|
| Fuente de verdad | (row, col) + boardIndex | positionIndex |
| Safe zones | Separadas del track principal | Integradas como celdas SAFE |
| Camino | Único circuito simple | Anillos con saltos estratégicos |
| Celdas especiales | Solo SAFE cells | BOOST, TRAP, SAFE, TELEPORT |
| Complejidad visual | Tablero plano | Laberinto con profundidad |

---

## 🚀 Próximos Pasos

### Extensiones Posibles

1. **Más tipos de celdas especiales**:
   - `REVERSE`: Invierte dirección
   - `DOUBLE`: Duplica siguiente movimiento
   - `FREEZE`: Salta siguiente turno

2. **Caminos dinámicos**:
   - Generar TRACK aleatorio por partida
   - Diferentes layouts de anillos

3. **Power-ups coleccionables**:
   - Items en celdas que dan habilidades temporales

4. **Multi-ring jumps**:
   - Saltos que cruzan múltiples anillos a la vez

5. **Portales bidireccionales**:
   - TELEPORT que permite ir y volver

---

## 📝 Notas de Implementación

### Constantes Actualizadas

```typescript
// domain/constants.ts
export const PLAYER_START_INDEX: Record<PlayerId, number> = {
  player1: 0,   // Inicio del Ring 0
  player2: 28,  // Lado opuesto del Ring 0
};
```

### Estados de Token

```typescript
type TokenStatus = 
  | 'HOME'      // En base de inicio (positionIndex = -1)
  | 'PLAYING'   // En el TRACK (positionIndex >= 0)
  | 'GOAL';     // En la meta (positionIndex = TRACK.length - 1)
```

---

## 🔍 Debugging y Testing

### Verificar posición de una ficha

```typescript
const token: Token = { /* ... */ };
console.log('Index:', token.positionIndex);
console.log('Position:', indexToPosition(token.positionIndex));
console.log('Ring:', getRingNumber(token.positionIndex));
console.log('Is Jump?', isJumpPoint(token.positionIndex));
console.log('Special Cell:', getSpecialCell(token.positionIndex));
```

### Simular movimiento

```typescript
const diceValue = 4;
const currentIndex = 10;

let newIndex = currentIndex + diceValue;
console.log('After dice:', newIndex);

newIndex = applyJump(newIndex);
console.log('After jump:', newIndex);

newIndex = applySpecialCellEffect(newIndex);
console.log('After special:', newIndex);
```

---

## 📚 Referencias

- **Archivos principales**:
  - `domain/board.ts` - Generación de TRACK y sistema de anillos
  - `domain/game-logic.ts` - Lógica de movimiento y reglas
  - `domain/types.ts` - Definiciones de tipos
  - `components/game/board.tsx` - Renderizado visual
  - `domain/constants.ts` - Configuración del juego

---

## ✅ Checklist de Migración

- [x] Actualizar tipos (Token, CellType)
- [x] Generar TRACK con estructura de anillos
- [x] Implementar sistema de JUMPS
- [x] Definir SPECIAL_CELLS
- [x] Actualizar game-logic.ts
- [x] Actualizar Board.tsx para solo renderizar
- [x] Eliminar referencias a safe zones separadas
- [x] Actualizar constants.ts
- [x] Actualizar game-reducer.ts para nuevos tipos
- [x] Actualizar game-context.tsx (no requirió cambios)
- [x] Actualizar token.tsx para usar 'GOAL'
- [x] Verificar game-screen.tsx (compatible)
- [ ] Testear movimientos con dados
- [ ] Testear saltos entre anillos
- [ ] Testear celdas especiales
- [ ] Testear condiciones de victoria

---

**Última actualización:** 2026-04-26
**Versión del sistema:** 2.0 (Ring-based)
