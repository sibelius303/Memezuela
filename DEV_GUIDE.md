# 🧑‍💻 Guía de Desarrollo - Ludo Heroes

Esta guía te ayudará a entender y modificar el código del juego.

## 🎯 Conceptos Clave

### 1. Separación de Responsabilidades

El proyecto sigue una arquitectura en capas:

**Domain (Dominio)**: Lógica pura del juego
- ✅ Sin dependencias de React/UI
- ✅ Testeable independientemente
- ✅ Reutilizable en diferentes plataformas

**Store (Estado)**: Gestión del estado global
- Patrón Context + Reducer
- Single source of truth
- Acciones tipadas

**UI (Interfaz)**: Componentes visuales
- Presentación
- Interacción
- Animaciones

### 2. Flujo de Datos

```
Usuario interactúa
    ↓
Componente UI dispara acción
    ↓
Reducer actualiza estado
    ↓
Context notifica cambios
    ↓
UI se re-renderiza
```

## 🔧 Casos de Uso Comunes

### Caso 1: Agregar una Nueva Habilidad

**Paso 1**: Define el tipo de efecto en `domain/types.ts`:

```typescript
export type AbilityEffect =
  | { type: 'EXTRA_DICE'; value: number }
  | { type: 'MOVE_MODIFIER'; value: number }
  // ... existentes
  | { type: 'TU_NUEVA_HABILIDAD'; parametro: string }; // NUEVO
```

**Paso 2**: Crea el personaje en `domain/characters.ts`:

```typescript
{
  id: 'mi-personaje',
  name: 'Mi Personaje',
  description: 'Descripción',
  icon: '🌟',
  ability: {
    name: 'Mi Habilidad',
    description: 'Qué hace la habilidad',
    type: 'INSTANT', // o 'PASSIVE' o 'TRIGGERED'
    cooldown: 3,
    effect: { type: 'TU_NUEVA_HABILIDAD', parametro: 'valor' },
  },
}
```

**Paso 3**: Implementa la lógica en `screens/game-screen.tsx`:

```typescript
const handleUseAbility = () => {
  const ability = currentPlayer.character?.ability;
  if (!ability) return;

  switch (ability.effect.type) {
    case 'TU_NUEVA_HABILIDAD':
      // Tu lógica aquí
      const parametro = ability.effect.parametro;
      // Hacer algo con parametro
      break;
    
    // ... otros casos
  }

  useAbility(state.currentPlayer);
};
```

### Caso 2: Modificar las Reglas del Tablero

**Cambiar número de fichas por jugador**:

En `domain/constants.ts`:

```typescript
export const GAME_CONFIG = {
  TOKENS_PER_PLAYER: 6, // Cambiar de 4 a 6
  // ...
```

Esto automáticamente:
- Crea 6 fichas por jugador
- Ajusta condición de victoria
- Actualiza UI de progreso

**Agregar nuevas posiciones seguras**:

En `domain/constants.ts`:

```typescript
export const SAFE_CELLS = [0, 8, 13, 21, 26, 34, 39, 47, 10, 15]; // Agregar 10 y 15
```

### Caso 3: Cambiar el Sistema de Draft

**Draft tradicional (1-2-2-1)** a **Draft simultáneo**:

En `screens/draft-screen.tsx`:

```typescript
// Permitir que ambos jugadores elijan al mismo tiempo
const handleSelectCharacter = (characterId: string) => {
  // Cada jugador tiene su propio timer
  // Ambos eligen simultáneamente
  // Conflictos se resuelven automáticamente
};
```

O modificar el reducer en `store/game-reducer.ts`:

```typescript
case 'SET_DRAFT_ORDER':
  return {
    ...state,
    draftOrder: ['player1', 'player1', 'player2', 'player2'], // Cada uno elige 2 seguidos
  };
```

### Caso 4: Agregar Efectos de Sonido

**Paso 1**: Agrega el archivo de sonido a `assets/sounds/mi-sonido.mp3`

**Paso 2**: Define la constante en `domain/constants.ts`:

```typescript
export const SOUNDS = {
  // ... existentes
  MI_SONIDO: 'mi-sonido',
} as const;
```

**Paso 3**: Carga el sonido en `utils/sound-manager.ts`:

```typescript
async initialize(): Promise<void> {
  // ... código existente
  await this.loadSound(
    SOUNDS.MI_SONIDO, 
    require('@/assets/sounds/mi-sonido.mp3')
  );
}
```

**Paso 4**: Usa el sonido en tu componente:

```typescript
import { useSound } from '@/utils/sound-manager';

const { playMiSonido } = useSound(); // Agregar export en el hook

// Luego
playMiSonido();
```

### Caso 5: Crear una Nueva Pantalla

**Paso 1**: Crea el archivo `screens/mi-nueva-screen.tsx`:

```typescript
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useGame } from '@/store/game-context';

export default function MiNuevaScreen() {
  const { state } = useGame();

  return (
    <View style={styles.container}>
      <Text>Mi Nueva Pantalla</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1F2937',
  },
});
```

**Paso 2**: Agrega la fase en `domain/types.ts`:

```typescript
export type GamePhase = 
  | 'HOME'
  | 'ROLL_ORDER'
  | 'DRAFT'
  | 'GAME'
  | 'END'
  | 'MI_NUEVA_FASE'; // NUEVO
```

**Paso 3**: Actualiza el router en `screens/game-router.tsx`:

```typescript
import MiNuevaScreen from './mi-nueva-screen';

const renderScreen = () => {
  switch (state.phase) {
    // ... casos existentes
    case 'MI_NUEVA_FASE':
      return <MiNuevaScreen />;
    default:
      return <HomeScreen />;
  }
};
```

**Paso 4**: Agrega acción para transicionar:

```typescript
// En store/actions.ts
export type GameAction =
  | { type: 'GO_TO_MI_FASE' }
  | // ... otros

// En store/game-reducer.ts
case 'GO_TO_MI_FASE':
  return {
    ...state,
    phase: 'MI_NUEVA_FASE',
  };
```

## 🎨 Personalización Visual

### Cambiar Colores de Jugadores

En `domain/constants.ts`:

```typescript
export const COLORS: Record<PlayerId, string> = {
  player1: '#10B981', // Verde en lugar de azul
  player2: '#F59E0B', // Naranja en lugar de rojo
};
```

### Cambiar Tamaño del Tablero

En `domain/constants.ts`:

```typescript
export const GAME_CONFIG = {
  BOARD_SIZE: 17, // Cambiar de 15 a 17
  // ...
```

**Nota**: Esto requiere recalcular las posiciones en `domain/board.ts`.

### Personalizar Iconos de Personajes

En `domain/characters.ts`, simplemente cambia el campo `icon`:

```typescript
{
  id: 'speedster',
  icon: '🚀', // Cambiar de ⚡ a 🚀
  // ...
}
```

## 🧪 Testing

### Test de Lógica del Juego

Crea `domain/__tests__/game-logic.test.ts`:

```typescript
import { canExitHome, canTokenMove, checkCapture } from '../game-logic';
import { Token } from '../types';

describe('Game Logic', () => {
  test('can exit home with a 6', () => {
    expect(canExitHome(6)).toBe(true);
    expect(canExitHome(5)).toBe(false);
  });

  test('finished token cannot move', () => {
    const token: Token = {
      id: 'test',
      playerId: 'player1',
      status: 'FINISHED',
      // ... otros campos
    };
    expect(canTokenMove(token, 6)).toBe(false);
  });
});
```

Ejecutar:
```bash
npm test
```

## 🐛 Debugging

### Ver Estado del Juego

Agrega un botón de debug en cualquier pantalla:

```typescript
import { useGame } from '@/store/game-context';

const { state } = useGame();

<Pressable onPress={() => console.log('Estado:', JSON.stringify(state, null, 2))}>
  <Text>Debug State</Text>
</Pressable>
```

### React Native Debugger

1. Instala React Native Debugger
2. Abre el debugger antes de iniciar la app
3. En la app, presiona:
   - iOS: Cmd+D → Debug
   - Android: Cmd+M → Debug

### Logs Útiles

```typescript
// En game-reducer.ts
export function gameReducer(state: GameState, action: GameAction): GameState {
  console.log('Action:', action.type);
  console.log('Previous State:', state.phase);
  
  // ... lógica del reducer
  
  console.log('New State:', newState.phase);
  return newState;
}
```

## ⚡ Performance

### Optimizar Re-renders

Usa `React.memo` para componentes costosos:

```typescript
import React from 'react';

const ExpensiveComponent = React.memo(({ data }) => {
  // Componente costoso
  return <View>{/* ... */}</View>;
});
```

### useCallback para Callbacks

```typescript
const handleTokenPress = useCallback((token: Token) => {
  // lógica
}, [dependencias]); // Solo recrear si dependencias cambian
```

### useMemo para Cálculos Pesados

```typescript
const movableTokens = useMemo(() => {
  return getMovableTokens(tokens, diceValue, playerId);
}, [tokens, diceValue, playerId]);
```

## 🔍 Herramientas Útiles

### TypeScript Autocomplete

Aprovecha el tipado fuerte:

```typescript
// Hover sobre variables para ver su tipo
const state = useGame().state;
// TypeScript muestra: GameState

// Autocomplete de propiedades
state. // Ctrl+Space muestra todas las propiedades
```

### VS Code Snippets

Crea `.vscode/ludo.code-snippets`:

```json
{
  "Game Component": {
    "prefix": "lgcomp",
    "body": [
      "import React from 'react';",
      "import { View, Text, StyleSheet } from 'react-native';",
      "",
      "export default function ${1:ComponentName}() {",
      "  return (",
      "    <View style={styles.container}>",
      "      <Text>$1</Text>",
      "    </View>",
      "  );",
      "}",
      "",
      "const styles = StyleSheet.create({",
      "  container: {",
      "    flex: 1,",
      "  },",
      "});"
    ]
  }
}
```

## 📚 Recursos Adicionales

- [React Native Docs](https://reactnative.dev/)
- [Expo Docs](https://docs.expo.dev/)
- [Reanimated Docs](https://docs.swmansion.com/react-native-reanimated/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

## ❓ Preguntas Frecuentes

**P: ¿Cómo cambio el número de jugadores de 2 a 4?**

R: Es un cambio grande que requiere:
1. Actualizar `PlayerId` en types.ts a `'player1' | 'player2' | 'player3' | 'player4'`
2. Ajustar posiciones en constants.ts
3. Modificar lógica de turnos en el reducer
4. Actualizar UI para 4 jugadores

**P: ¿Puedo usar este código en producción?**

R: Sí, pero considera:
- Agregar tests completos
- Mejorar manejo de errores
- Agregar analytics
- Optimizar para producción

**P: ¿Cómo agrego un bot/IA?**

R: Ver NEXT_STEPS.md sección "IA para Práctica". Básicamente:
1. Crea clase `LudoAI`
2. Simula acciones del jugador
3. Integra en el flujo del juego

**P: ¿El código funciona en web?**

R: Sí, Expo soporta web. Algunas animaciones pueden necesitar ajustes.

---

**¡Happy Coding! 🎮✨**

Si tienes dudas específicas, revisa el código - está bien comentado y organizado.
