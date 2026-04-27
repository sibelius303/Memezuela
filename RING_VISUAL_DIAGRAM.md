# Diagrama Visual del Sistema de Anillos

## Estructura del Tablero (15x15)

```
┌─────────────────────────────────────────────────────────────┐
│  0   1   2   3   4   5   6   7   8   9  10  11  12  13  14 │
├─────────────────────────────────────────────────────────────┤
│  ●   ─   ─   ─   ─   ─   ─   ─   ─   ─   ─   ─   ─   ─   ● │  0  Ring 0 (Outer)
│  │   ●   ─   ─   ─   ─   ─   ⚡  ─   ─   ─   ─   ─   ●   │ │  1
│  │   │   ●   ─   ─   ─   ─   ─   ─   ─   ─   ─   ●   │   │ │  2  Ring 1
│  │   │   │   ●   ─   ─   ─   ─   ─   ─   ─   ●   │   │   │ │  3
│  │   │   │   │   ●   ─   ─   🌀  ─   ─   ●   │   │   │   │ │  4  Ring 2
│  │   │   │   │   │   ●   ─   ─   ─   ●   │   │   │   │   │ │  5
│  │   │   │   │   │   │   ●   ─   ●   │   │   │   │   │   │ │  6  Ring 3
│  │   │   ⚠️  │   │   │   │   🏆  │   │   │   │   │   │   │ │  7  CENTER (Goal)
│  │   │   │   │   │   │   ●   ─   ●   │   │   │   │   │   │ │  8
│  │   │   │   │   │   ●   ─   ─   ─   ●   │   │   │   │   │ │  9
│  │   │   │   │   ●   ─   ─   ─   ─   ─   ●   │   │   │   │ │ 10
│  │   │   │   ●   ─   ─   ─   🛡️  ─   ─   ─   ●   │   │   │ │ 11
│  │   │   ●   ─   ─   ─   ─   ─   ─   ─   ─   ─   ●   │   │ │ 12
│  │   ●   ─   ─   ─   ─   ─   ─   ─   ─   ─   ─   ─   ●   │ │ 13
│  ●   ─   ─   ─   ─   ─   ─   ─   ─   ─   ─   ─   ─   ─   ● │ 14
└─────────────────────────────────────────────────────────────┘

Leyenda:
  ●  = Esquina (Jump Point)
  ─  = Camino del TRACK
  │  = Camino del TRACK
  🏆 = Meta (Goal)
  ⚡ = BOOST
  ⚠️  = TRAP
  🛡️  = SAFE
  🌀 = TELEPORT
```

## Flujo de un Anillo

```
Ring 0 (Índices 0-55):

    0 →  1 →  2 →  3 →  4 →  5 →  6 →  7 →  8 →  9 → 10 → 11 → 12 → 13
    ↑                                                                 ↓
   55                                                                14
    ↑                                                                 ↓
   54 ← 53 ← 52 ← 51 ← 50 ← 49 ← 48 ← 47 ← 46 ← 45 ← 44 ← 43 ← ... ← 15

    Esquinas:
    - Top-Left:     Índice 0   (Jump → Ring 1)
    - Top-Right:    Índice 14  (Jump → Ring 1)
    - Bottom-Right: Índice 28  (Jump → Ring 1)
    - Bottom-Left:  Índice 42  (Jump → Ring 1)
```

## Sistema de Saltos

```
Ejemplo de salto desde Ring 0 a Ring 1:

Player en índice 13
↓
Tira dado: 1
↓
Nuevo índice: 13 + 1 = 14
↓
¿Es jump point? Sí (Top-Right Corner de Ring 0)
↓
JUMP aplicado: 14 → 58 (Top-Right Corner de Ring 1)
↓
Ahora está en Ring 1, más cerca del goal!
```

## Ejemplo de Movimiento Completo

```
Estado inicial:
  positionIndex: 10
  Ring: 0
  
1. Tirar dado: 5
   ↓
   Nuevo índice: 10 + 5 = 15
   
2. Verificar Jump:
   ↓
   Índice 15 no es jump point
   ↓
   Índice sigue siendo 15
   
3. Verificar Special Cell:
   ↓
   Índice 15 es TRAP (retrocede 4 pasos)
   ↓
   Nuevo índice: 15 - 4 = 11
   
4. Estado final:
   positionIndex: 11
   Ring: 0
   Status: PLAYING
```

## Distribución de Jugadores

```
Tablero 15x15:

╔═══════════════════════════════════════════════════════════╗
║                       Player 2 Home                       ║
║                       ┌─────────┐                        ║
║                       │ 🏠 🟥 🟥│ (Top-Right)           ║
║                       │ 🟥 🟥   │                        ║
║                       └─────────┘                        ║
║                                                           ║
║                                                           ║
║                         Ring Path                         ║
║                       ═══════════                        ║
║                         🏆 Goal                          ║
║                       ═══════════                        ║
║                                                           ║
║                                                           ║
║  ┌─────────┐                                            ║
║  │ 🟦 🟦 🏠│  Player 1 Home (Bottom-Left)               ║
║  │   🟦 🟦│                                             ║
║  └─────────┘                                            ║
╚═══════════════════════════════════════════════════════════╝

Player 1 Start Index: 0  (Ring 0, posición inicial)
Player 2 Start Index: 28 (Ring 0, opuesto a Player 1)
```

## Índices del TRACK

```
Total de celdas en TRACK: ~130 (aproximado)

Ring 0:  Índices 0-55   (56 celdas)
Ring 1:  Índices 56-95  (40 celdas)
Ring 2:  Índices 96-119 (24 celdas)
Ring 3:  Índices 120-127 (8 celdas)
Goal:    Índice 128     (1 celda)

Jump Points (corners):
  Ring 0 → Ring 1:
    - 0  → 56  (Top-Left)
    - 14 → 70  (Top-Right)
    - 28 → 84  (Bottom-Right)
    - 42 → 98  (Bottom-Left)
    
  Ring 1 → Ring 2:
    - 56  → 96  (Top-Left)
    - 70  → 102 (Top-Right)
    - 84  → 108 (Bottom-Right)
    - 98  → 114 (Bottom-Left)
    
  Ring 2 → Ring 3:
    - 96  → 120 (Top-Left)
    - 102 → 122 (Top-Right)
    - 108 → 124 (Bottom-Right)
    - 114 → 126 (Bottom-Left)
```

## Mecánica de Captura

```
Dos fichas en el mismo positionIndex:

Player 1 Token A:  positionIndex = 25
Player 2 Token B:  positionIndex = 25

¿Es posición segura?
  ├─ ¿Es SAFE cell? → No
  ├─ ¿Es Jump Point? → No
  └─ NO es segura
  
→ Player 1 captura a Player 2
→ Token B vuelve a HOME (positionIndex = -1)


Ejemplo con celda segura:

Player 1 Token A:  positionIndex = 20
Player 2 Token B:  positionIndex = 20

¿Es posición segura?
  └─ ¿Es SAFE cell? → Sí (índice 20 es SAFE)
  
→ NO hay captura
→ Ambas fichas coexisten en la posición
```

## Colores del Tablero (Renderizado)

```css
Goal (Center):           #FCD34D  (Gold)
Ring 0 Track:            rgba(254, 252, 232, 0.30)  (Cream)
Ring 1 Track:            rgba(254, 252, 232, 0.25)
Ring 2 Track:            rgba(254, 252, 232, 0.20)
Ring 3 Track:            rgba(254, 252, 232, 0.15)

Special Cells:
  BOOST:                 #A7F3D0  (Light Green)
  TRAP:                  #FECACA  (Light Red)
  SAFE:                  #BFDBFE  (Light Blue)
  TELEPORT:              #DDD6FE  (Light Purple)

Jump Points:             #FDE68A  (Light Yellow)

Player Homes:
  Player 1 (Blue):       rgba(59, 130, 246, 0.25)
  Player 2 (Red):        rgba(239, 68, 68, 0.25)

Non-Track Cells:         #F3F4F6  (Light Gray)
```

## Condiciones de Victoria

```
Para que un jugador gane:

Todos los tokens del jugador deben tener:
  token.status === 'GOAL'
  Y
  token.positionIndex === TRACK.length - 1

Verificación:
  checkWinCondition(player.tokens) 
    → tokens.every(token => token.status === 'GOAL')
```

---

**Nota:** Los números de índices son aproximados y se calculan dinámicamente en el código real basándose en el tamaño del tablero (15x15) y la generación del TRACK.
