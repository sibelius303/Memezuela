# 📂 Estructura del Proyecto - Ludo Heroes

Mapa visual de todos los archivos y su propósito.

```
ludo-game/
│
├── 📱 app/                          # Expo Router (navegación)
│   ├── _layout.tsx                  # Root layout con GameProvider
│   ├── modal.tsx                    # Modal de ejemplo (no usado)
│   └── (tabs)/
│       ├── _layout.tsx              # Layout de tabs
│       ├── index.tsx                # ⭐ PUNTO DE ENTRADA - renderiza GameRouter
│       └── explore.tsx              # Tab explore (no usado actualmente)
│
├── 🎮 domain/                       # ⭐ LÓGICA DEL JUEGO (sin UI)
│   ├── types.ts                     # 📘 Tipos TypeScript de todo el juego
│   │                                #    - GameState, Player, Token, Character, etc.
│   │
│   ├── constants.ts                 # ⚙️ Configuración y constantes
│   │                                #    - GAME_CONFIG, COLORS, PLAYER_NAMES
│   │                                #    - Posiciones de inicio, animaciones, sonidos
│   │
│   ├── characters.ts                # 👥 Definición de 8 personajes
│   │                                #    - Cada uno con habilidad única
│   │                                #    - Funciones helper: getCharacterById, etc.
│   │
│   ├── game-logic.ts                # 🎯 Reglas de Ludo
│   │                                #    - canExitHome, canTokenMove
│   │                                #    - getNewPosition, checkCapture
│   │                                #    - hasValidMoves, checkWinCondition
│   │
│   └── board.ts                     # 🗺️ Lógica del tablero
│                                    #    - generateMainTrack (52 casillas)
│                                    #    - generateSafeZonePath
│                                    #    - Conversiones de posición
│
├── 🏪 store/                        # ⭐ ESTADO GLOBAL
│   ├── game-context.tsx             # 🌐 Context Provider
│   │                                #    - Wrapper de toda la app
│   │                                #    - Hook useGame() para acceder al estado
│   │                                #    - Métodos convenientes (startGame, rollDice, etc.)
│   │
│   ├── game-reducer.ts              # 🔄 Reducer (lógica de estado)
│   │                                #    - getInitialState()
│   │                                #    - gameReducer() - procesa todas las acciones
│   │                                #    - Maneja transiciones entre fases
│   │
│   └── actions.ts                   # 📋 Definición de acciones
│                                    #    - GameAction type union
│                                    #    - START_GAME, ROLL_DICE, MOVE_TOKEN, etc.
│
├── 🖥️ screens/                      # ⭐ PANTALLAS DEL JUEGO
│   ├── game-router.tsx              # 🔀 Router que decide qué pantalla mostrar
│   │                                #    - Lee state.phase
│   │                                #    - Renderiza la pantalla correspondiente
│   │
│   ├── home-screen.tsx              # 🏠 Pantalla inicial
│   │                                #    - Botón "Iniciar Partida"
│   │                                #    - Instrucciones del juego
│   │
│   ├── roll-order-screen.tsx        # 🎲 Determinar orden
│   │                                #    - Ambos jugadores tiran dado
│   │                                #    - Define orden del draft
│   │
│   ├── draft-screen.tsx             # 👤 Selección de personajes
│   │                                #    - Snake draft (1→2→2→1)
│   │                                #    - Grid de personajes disponibles
│   │
│   ├── game-screen.tsx              # 🎮 Pantalla principal del juego
│   │                                #    - ⭐ CORAZÓN DEL JUEGO
│   │                                #    - Tablero interactivo
│   │                                #    - Sistema de turnos
│   │                                #    - Uso de habilidades
│   │
│   └── end-screen.tsx               # 🏆 Pantalla de victoria
│                                    #    - Muestra ganador
│                                    #    - Estadísticas
│                                    #    - Botón "Jugar de nuevo"
│
├── 🧩 components/game/              # COMPONENTES ESPECÍFICOS DEL JUEGO
│   ├── dice.tsx                     # 🎲 Componente del dado
│   │                                #    - Animación de tirada
│   │                                #    - Muestra resultado
│   │
│   ├── token.tsx                    # ⚪ Ficha del juego
│   │                                #    - Representa una ficha en el tablero
│   │                                #    - Animaciones de movimiento
│   │                                #    - Estados: HOME, ACTIVE, SAFE, FINISHED
│   │
│   ├── board.tsx                    # 🗺️ Tablero completo
│   │                                #    - Grid 15x15
│   │                                #    - Renderiza todas las fichas
│   │                                #    - Gestiona clicks en fichas
│   │
│   ├── character-card.tsx           # 🃏 Tarjeta de personaje
│   │                                #    - Muestra icono, nombre, habilidad
│   │                                #    - Usada en draft screen
│   │
│   └── ability-button.tsx           # ✨ Botón de habilidad
│                                    #    - Muestra cooldown
│                                    #    - Efecto visual cuando está lista
│
├── 🛠️ utils/                        # UTILIDADES
│   ├── sound-manager.ts             # 🔊 Gestor de sonidos
│   │                                #    - SoundManager class
│   │                                #    - Hook useSound()
│   │                                #    - Carga y reproduce audio
│   │
│   └── animations.ts                # 🎬 Helpers de animaciones
│                                    #    - createShakeAnimation
│                                    #    - createPulseAnimation
│                                    #    - Configuraciones predefinidas
│
├── 📚 components/                   # Componentes base de Expo (no modificados)
│   ├── themed-text.tsx
│   ├── themed-view.tsx
│   └── ...
│
├── 🎨 assets/                       # Assets del proyecto
│   └── images/                      # Imágenes
│   # (Agregar: assets/sounds/ para archivos de audio)
│
├── ⚙️ Archivos de configuración
│   ├── package.json                 # Dependencias y scripts
│   ├── tsconfig.json                # Configuración TypeScript
│   ├── app.json                     # Configuración Expo
│   └── eslint.config.js             # Reglas de linting
│
└── 📖 Documentación
    ├── README.md                    # ⭐ Documentación principal
    ├── NEXT_STEPS.md                # Roadmap de mejoras futuras
    ├── DEV_GUIDE.md                 # Guía de desarrollo
    ├── TASKS.md                     # Tareas específicas por dificultad
    └── PROJECT_STRUCTURE.md         # Este archivo
```

## 🔍 Flujo de Datos Detallado

### Inicio de la App

```
1. app/_layout.tsx
   └── Wrappea con <GameProvider>
       └── Inicializa soundManager
           └── Renderiza <Stack>
               └── app/(tabs)/index.tsx
                   └── Renderiza <GameRouter>
```

### Flujo de un Turno

```
1. Usuario presiona dado
   ↓
2. screens/game-screen.tsx → handleRollDice()
   ↓
3. dispatch({ type: 'ROLL_DICE', payload: 5 })
   ↓
4. store/game-reducer.ts → case 'ROLL_DICE'
   ↓
5. state.diceValue = 5
   ↓
6. Context notifica cambio
   ↓
7. game-screen se re-renderiza
   ↓
8. domain/game-logic.ts → getMovableTokens()
   ↓
9. UI muestra fichas disponibles
   ↓
10. Usuario selecciona ficha
   ↓
11. domain/game-logic.ts → getNewPosition()
   ↓
12. dispatch({ type: 'MOVE_TOKEN', payload: {...} })
   ↓
13. Reducer actualiza posición
   ↓
14. domain/game-logic.ts → checkCapture()
   ↓
15. Si hay captura: dispatch({ type: 'CAPTURE_TOKEN' })
   ↓
16. domain/game-logic.ts → checkWinCondition()
   ↓
17. Si ganó: dispatch({ type: 'SET_WINNER' })
   ↓
18. Si no: dispatch({ type: 'END_TURN' })
   ↓
19. GameRouter detecta cambio de fase
   ↓
20. Renderiza pantalla correspondiente
```

## 📊 Jerarquía de Estado

```
GameState
├── phase: 'HOME' | 'ROLL_ORDER' | 'DRAFT' | 'GAME' | 'END'
├── currentPlayer: 'player1' | 'player2'
├── diceValue: number | null
├── turnCount: number
├── winner: PlayerId | null
├── rollOrderResults: { player1: number | null, player2: number | null }
├── draftOrder: PlayerId[]
├── currentDraftIndex: number
├── availableCharacters: Character[]
└── players: {
    player1: PlayerState
    │   ├── id: 'player1'
    │   ├── character: Character | null
    │   ├── tokens: Token[] (4 fichas)
    │   │   └── Token
    │   │       ├── id: string
    │   │       ├── status: 'HOME' | 'ACTIVE' | 'SAFE' | 'FINISHED'
    │   │       ├── boardIndex: number
    │   │       ├── inSafeZone: boolean
    │   │       └── safeZoneIndex: number
    │   ├── currentTurn: boolean
    │   ├── abilityCooldown: number
    │   ├── activeEffects: ActiveEffect[]
    │   └── score: number (fichas que llegaron)
    │
    player2: PlayerState
        └── (misma estructura)
}
```

## 🎯 Puntos Clave de Extensión

### Para agregar funcionalidad:

1. **Nueva regla de juego** → Editar `domain/game-logic.ts`
2. **Nuevo personaje** → Agregar en `domain/characters.ts`
3. **Nueva acción** → Agregar en `store/actions.ts` y `store/game-reducer.ts`
4. **Nueva pantalla** → Crear en `screens/` y agregar en `game-router.tsx`
5. **Nuevo componente UI** → Crear en `components/game/`
6. **Nueva constante** → Agregar en `domain/constants.ts`

## 📝 Patrones de Código

### Acceder al estado:
```typescript
import { useGame } from '@/store/game-context';

const { state, dispatch, startGame, rollDice } = useGame();
```

### Despachar una acción:
```typescript
dispatch({ type: 'MOVE_TOKEN', payload: { tokenId, newState } });
// O usar método helper:
moveToken(tokenId, newState);
```

### Usar lógica del dominio:
```typescript
import { canTokenMove, getNewPosition } from '@/domain/game-logic';

if (canTokenMove(token, diceValue)) {
  const newState = getNewPosition(token, diceValue, playerId);
  // ...
}
```

### Crear un componente con animación:
```typescript
import Animated, { 
  useSharedValue, 
  useAnimatedStyle,
  withSpring 
} from 'react-native-reanimated';

const scale = useSharedValue(1);

const animatedStyle = useAnimatedStyle(() => ({
  transform: [{ scale: scale.value }],
}));

// En el JSX:
<Animated.View style={animatedStyle}>
  {/* contenido */}
</Animated.View>
```

## 🔐 Inmutabilidad del Estado

**IMPORTANTE**: El reducer NUNCA debe mutar el estado:

❌ **Incorrecto**:
```typescript
state.players.player1.score = 5; // Mutación directa
return state;
```

✅ **Correcto**:
```typescript
return {
  ...state,
  players: {
    ...state.players,
    player1: {
      ...state.players.player1,
      score: 5,
    },
  },
};
```

## 🎨 Convenciones de Estilo

- **Archivos**: kebab-case (`game-screen.tsx`)
- **Componentes**: PascalCase (`GameScreen`)
- **Funciones**: camelCase (`handleRollDice`)
- **Constantes**: UPPER_SNAKE_CASE (`GAME_CONFIG`)
- **Tipos**: PascalCase (`GameState`)
- **Interfaces**: PascalCase con I opcional (`Character`)

## 🧪 Testing (cuando lo implementes)

```
domain/__tests__/
├── game-logic.test.ts
├── board.test.ts
└── characters.test.ts

store/__tests__/
├── game-reducer.test.ts
└── actions.test.ts

components/__tests__/
└── game/
    ├── dice.test.tsx
    └── token.test.tsx
```

---

**Nota**: Este proyecto sigue principios de Clean Architecture:
- **Domain**: No depende de nada, lógica pura
- **Store**: Depende de Domain
- **UI**: Depende de Store y Domain

Esto hace el código:
- ✅ Testeable
- ✅ Mantenible
- ✅ Escalable
- ✅ Reutilizable
