# 🎲 Ludo Heroes

Un juego móvil de Ludo con personajes especiales y habilidades únicas, desarrollado con React Native y Expo.

## ✨ Nuevo: Sistema de Anillos (Ring-based Labyrinth)

**✅ Estado: MIGRACIÓN COMPLETADA** - El tablero ha sido completamente rediseñado con un **sistema basado en anillos concéntricos** que crea una experiencia tipo laberinto:

- 🎯 **4 Anillos concéntricos** desde el exterior hacia el centro
- ⚡ **Saltos estratégicos** en las esquinas que permiten avanzar anillos
- 🎲 **Celdas especiales**: BOOST, TRAP, SAFE, TELEPORT
- 📍 **Sistema basado en índices** (positionIndex) - modelo más limpio y escalable
- 🔄 **Mecánica de profundidad** - el jugador debe navegar hacia el centro

**Documentación completa:**
- [Migration Complete](./MIGRATION_COMPLETE.md) - ✅ Estado de migración
- [Ring System Guide](./RING_SYSTEM_GUIDE.md) - Guía completa del sistema
- [Visual Diagram](./RING_VISUAL_DIAGRAM.md) - Diagramas visuales
- [Examples](./RING_EXAMPLES.md) - Ejemplos de código
- [Migration Guide](./MIGRATION_GUIDE.md) - Guía de migración (referencia)

## 🎮 Características

- **Modo Local**: 2 jugadores en el mismo dispositivo (hot-seat)
- **Personajes Únicos**: 8 personajes con habilidades especiales
- **Sistema de Draft**: Selección tipo "snake draft" de personajes
- **Mecánicas Clásicas**: Reglas tradicionales de Ludo
- **Animaciones Fluidas**: Implementadas con react-native-reanimated
- **Sistema de Habilidades**: Poderes únicos con cooldowns

## 🏗️ Arquitectura

El proyecto está organizado en capas claras:

```
ludo-game/
├── domain/              # Lógica del juego (pura, sin dependencias de UI)
│   ├── types.ts         # Tipos TypeScript
│   ├── constants.ts     # Constantes del juego
│   ├── game-logic.ts    # Reglas de Ludo
│   ├── board.ts         # Lógica del tablero
│   └── characters.ts    # Definición de personajes
│
├── store/               # Estado global
│   ├── game-context.tsx # Context Provider
│   ├── game-reducer.ts  # Reducer principal
│   └── actions.ts       # Acciones del reducer
│
├── screens/             # Pantallas del juego
│   ├── home-screen.tsx
│   ├── roll-order-screen.tsx
│   ├── draft-screen.tsx
│   ├── game-screen.tsx
│   ├── end-screen.tsx
│   └── game-router.tsx
│
├── components/game/     # Componentes específicos del juego
│   ├── dice.tsx
│   ├── token.tsx
│   ├── board.tsx
│   ├── character-card.tsx
│   └── ability-button.tsx
│
└── utils/               # Utilidades
    ├── sound-manager.ts
    └── animations.ts
```

## 🎯 Fases del Juego

### 1. **HOME** - Pantalla de Inicio
Pantalla inicial con botón para iniciar partida.

### 2. **ROLL_ORDER** - Tirada Inicial
Ambos jugadores tiran un dado para determinar el orden de selección de personajes.
- Si hay empate, se repite la tirada
- El ganador elige primero en el draft

### 3. **DRAFT** - Selección de Personajes
Sistema snake draft:
- Jugador 1 → Jugador 2 → Jugador 2 → Jugador 1
- 8 personajes disponibles
- Cada personaje tiene una habilidad única

### 4. **GAME** - Juego Principal
Mecánicas clásicas de Ludo:
- 4 fichas por jugador
- Necesitas un 6 para salir de la base
- Captura fichas enemigas
- Primer jugador en llevar todas sus fichas a la meta gana

Añadido:
- Sistema de habilidades con cooldowns
- Feedback visual y animaciones
- Turnos alternados

### 5. **END** - Fin del Juego
Pantalla de victoria con estadísticas y opción de reiniciar.

## 👥 Personajes y Habilidades

| Personaje | Habilidad | Efecto | Cooldown |
|-----------|-----------|--------|----------|
| ⚡ Velocista | Impulso Rápido | +2 al dado | 3 turnos |
| 🛡️ Guardián | Escudo Protector | Inmunidad a captura (2 turnos) | 4 turnos |
| 🍀 Afortunado | Segunda Oportunidad | Re-tirar dado | 3 turnos |
| 🌀 Teletransportador | Salto Cuántico | Mover hasta 8 casillas | 4 turnos |
| 🎯 Cazador | Instinto Asesino | +3 al capturar | 2 turnos |
| 🎭 Tramposo | Cambiazo | Intercambiar posición | 5 turnos |
| 👥 Gemelo | Movimiento Doble | Dividir dado entre 2 fichas | 3 turnos |
| 🎲 Apostador | Doble o Nada | Tirar 2 dados | 4 turnos |

## 🚀 Instalación y Ejecución

### Requisitos
- Node.js 20.x
- npm o yarn
- Expo CLI

### Pasos

1. **Instalar dependencias**:
```bash
npm install
```

2. **Iniciar el servidor de desarrollo**:
```bash
npm start
```

3. **Ejecutar en dispositivo/emulador**:
```bash
# Android
npm run android

# iOS
npm run ios

# Web
npm run web
```

## 🛠️ Tecnologías

- **React Native** 0.81.5
- **Expo** ~54.0
- **TypeScript** ~5.9
- **react-native-reanimated** ~4.1 - Animaciones
- **expo-av** - Sistema de audio
- **expo-haptics** - Feedback háptico

## 📱 Estado del Proyecto

### ✅ Implementado

- [x] Estructura base del proyecto
- [x] Sistema de tipos TypeScript
- [x] Lógica del dominio (reglas de Ludo)
- [x] Estado global con Context + Reducer
- [x] Personajes con habilidades
- [x] Todas las pantallas del juego
- [x] Componentes UI base
- [x] Sistema de animaciones
- [x] Integración de sonido (base)

### 🚧 Pendiente

- [ ] Implementación completa de cada habilidad de personaje
- [ ] Archivos de sonido reales
- [ ] Mejoras en el tablero visual
- [ ] Animaciones de transición entre fichas
- [ ] Persistencia de estado (AsyncStorage)
- [ ] Modo multijugador online
- [ ] Más personajes
- [ ] Sistema de logros
- [ ] Tutorial interactivo

## 🎨 Personalización

### Agregar un Nuevo Personaje

1. Edita `domain/characters.ts`:

```typescript
{
  id: 'nuevo-personaje',
  name: 'Nombre',
  description: 'Descripción corta',
  icon: '🎨',
  ability: {
    name: 'Nombre de Habilidad',
    description: 'Descripción completa',
    type: 'INSTANT',
    cooldown: 3,
    effect: { type: 'MOVE_MODIFIER', value: 2 },
  },
}
```

2. Implementa la lógica en `screens/game-screen.tsx` en el handler de habilidades

### Modificar Reglas del Juego

Edita `domain/game-logic.ts` para cambiar:
- Condiciones de movimiento
- Reglas de captura
- Condiciones de victoria
- Lógica del tablero

## 📝 Notas de Desarrollo

### Gestión de Estado

El estado del juego se maneja con un patrón Context + Reducer:
- **GameContext**: Proporciona acceso al estado y acciones
- **gameReducer**: Maneja todas las actualizaciones de estado
- **Actions**: Define todas las acciones posibles

### Animaciones

Usa `react-native-reanimated` para:
- Animaciones de dados
- Movimiento de fichas
- Transiciones de UI
- Efectos de habilidades

### Sonido

El `SoundManager` centraliza todo el audio:
```typescript
import { useSound } from '@/utils/sound-manager';

const { playDiceRoll, playCapture } = useSound();
playDiceRoll(); // Reproduce sonido
```

## 🤝 Contribuir

Para contribuir al proyecto:

1. Crea un branch para tu feature
2. Implementa los cambios
3. Asegúrate de que no hay errores TypeScript
4. Prueba en dispositivo físico
5. Crea un Pull Request

## 📄 Licencia

Este proyecto es de código abierto para fines educativos.

## 🎯 Próximos Pasos

Ver [NEXT_STEPS.md](./NEXT_STEPS.md) para un roadmap detallado de mejoras futuras.
