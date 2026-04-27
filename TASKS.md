# ✅ Tareas Específicas - Ludo Heroes

Tareas concretas organizadas por dificultad. Perfectas para ir implementando paso a paso.

## 🟢 Fácil (1-2 horas cada una)

### UI/UX

- [ ] **Agregar vibración al tirar el dado**
  - Archivo: `components/game/dice.tsx`
  - Usar: `expo-haptics`
  ```typescript
  import * as Haptics from 'expo-haptics';
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  ```

- [ ] **Mostrar número de turno actual**
  - Archivo: `screens/game-screen.tsx`
  - Ya existe `state.turnCount`, solo mostrarlo en UI

- [ ] **Agregar botón de configuración en Home**
  - Archivo: `screens/home-screen.tsx`
  - Icono de engranaje en esquina
  - Modal con opciones básicas

- [ ] **Cambiar colores de tema**
  - Archivo: `domain/constants.ts`
  - Experimentar con diferentes paletas de colores

- [ ] **Agregar más emojis a las celebraciones**
  - Archivo: `screens/end-screen.tsx`
  - Array aleatorio de emojis

### Validaciones

- [ ] **Prevenir clicks múltiples en el dado**
  - Archivo: `screens/game-screen.tsx`
  - Deshabilitar botón mientras está tirando

- [ ] **Mostrar mensaje cuando no hay movimientos válidos**
  - Archivo: `screens/game-screen.tsx`
  - Toast o banner temporal

- [ ] **Confirmar antes de salir de una partida en curso**
  - Archivo: `screens/game-screen.tsx`
  - Alert nativo de React Native

## 🟡 Medio (3-5 horas cada una)

### Funcionalidad

- [ ] **Implementar habilidad "Afortunado" (Re-roll)**
  - Archivos: `screens/game-screen.tsx`
  - Permitir tirar el dado de nuevo
  - Mostrar ambos resultados

- [ ] **Implementar habilidad "Velocista" (+2 al dado)**
  - Archivos: `screens/game-screen.tsx`
  - Modificar `diceValue` antes de mover
  - Mostrar visualmente el bonus

- [ ] **Implementar habilidad "Cazador" (Bonus al capturar)**
  - Archivos: `screens/game-screen.tsx`
  - Detectar captura
  - Mover ficha +3 espacios adicionales

- [ ] **Historial de movimientos (últimos 5)**
  - Nuevo estado en reducer
  - Panel deslizable desde abajo
  - Mostrar quién movió qué

- [ ] **Contador de capturas por jugador**
  - Agregar campo `captures` a `PlayerState`
  - Incrementar en cada captura
  - Mostrar en UI

### Animaciones

- [ ] **Animar movimiento de fichas entre casillas**
  - Archivo: `components/game/token.tsx`
  - Calcular path entre posiciones
  - Animar con `withTiming`

- [ ] **Efecto de captura (explosión/destello)**
  - Archivo: `components/game/token.tsx`
  - Partículas o escala+fade

- [ ] **Transición suave entre pantallas**
  - Archivos: Todas las screens
  - Fade in/out al cambiar fase

- [ ] **Pulso en fichas que pueden moverse**
  - Archivo: `components/game/token.tsx`
  - Escala pulsante cuando `movableTokenIds` incluye la ficha

### Persistencia

- [ ] **Guardar partida en curso**
  - Nuevo archivo: `utils/storage.ts`
  - Guardar `state` en AsyncStorage
  - Restaurar al abrir app

- [ ] **Contador de victorias por jugador**
  - Guardar en AsyncStorage
  - Mostrar en pantalla Home

- [ ] **Personaje favorito (más usado)**
  - Trackear uso de cada personaje
  - Mostrar estadística

## 🔴 Difícil (6+ horas cada una)

### Habilidades Complejas

- [ ] **Implementar habilidad "Teletransportador"**
  - UI para seleccionar destino
  - Validar rango (8 casillas)
  - Animar teletransporte

- [ ] **Implementar habilidad "Tramposo" (Swap)**
  - UI para seleccionar ficha enemiga
  - Validar que ambas estén en tablero
  - Intercambiar posiciones con animación

- [ ] **Implementar habilidad "Gemelo" (Dividir movimiento)**
  - UI para seleccionar dos fichas
  - UI para asignar movimiento a cada una
  - Validar suma = diceValue

- [ ] **Implementar habilidad "Guardián" (Escudo)**
  - Sistema de efectos temporales
  - Visual indicator en ficha protegida
  - Prevenir captura durante 2 turnos

- [ ] **Implementar habilidad "Apostador" (2 dados)**
  - Tirar dos dados visualmente
  - UI para elegir: suma o mayor
  - Mostrar ambas opciones

### Sistema

- [ ] **Sistema de efectos temporales completo**
  - Nuevos archivos en `domain/`
  - `ActiveEffect` con duración
  - Procesar al inicio/fin de turno
  - Visual indicators en UI

- [ ] **Replay de partida**
  - Grabar todas las acciones
  - Poder reproducir la partida
  - Controles play/pause/speed

- [ ] **IA básica (bot)**
  - Nuevo archivo: `domain/ai.ts`
  - Lógica de decisión simple
  - Modo práctica vs bot

- [ ] **Tutorial interactivo**
  - Nueva fase TUTORIAL
  - Paso a paso guiado
  - Highlights y tooltips

### Multijugador

- [ ] **Sistema de salas local (Bluetooth)**
  - React Native Bluetooth
  - Crear/unirse a sala
  - Sincronizar estado

- [ ] **Chat en partida**
  - Input de texto
  - Mensajes predefinidos
  - Historial

## 🎯 Tareas Recomendadas para Empezar

Si no sabes por dónde empezar, intenta en este orden:

1. ✅ **Agregar vibración al dado** (Fácil, impacto inmediato)
2. ✅ **Prevenir clicks múltiples** (Fácil, mejora UX)
3. ✅ **Implementar habilidad "Velocista"** (Medio, aprendes sobre habilidades)
4. ✅ **Animar movimiento de fichas** (Medio, mejora visual significativa)
5. ✅ **Guardar partida en curso** (Medio, feature útil)
6. ✅ **Implementar habilidad compleja** (Difícil, desafío técnico)

## 📝 Template de Issue/Task

Cuando trabajes en una tarea, usa este template:

```markdown
## [Nombre de la Tarea]

**Dificultad**: 🟢/🟡/🔴

**Archivos a modificar**:
- [ ] archivo1.ts
- [ ] archivo2.tsx

**Pasos**:
1. Paso 1
2. Paso 2
3. Paso 3

**Criterios de aceptación**:
- [ ] Funciona correctamente
- [ ] No rompe tests existentes
- [ ] UI es responsive
- [ ] Funciona en iOS y Android

**Tiempo estimado**: X horas

**Notas**:
- Consideraciones especiales
- Referencias útiles
```

## 🔄 Workflow Sugerido

```
1. Elige una tarea
   ↓
2. Crea un branch: git checkout -b feature/nombre-tarea
   ↓
3. Implementa
   ↓
4. Prueba en simulador
   ↓
5. Prueba en dispositivo real
   ↓
6. Commit: git commit -m "feat: descripción"
   ↓
7. Merge a main
   ↓
8. ¡Siguiente tarea!
```

## 🏆 Achievements Personales

Mientras desarrollas, trackea tu progreso:

- [ ] Primera tarea completada
- [ ] 5 tareas completadas
- [ ] 10 tareas completadas
- [ ] Implementé todas las habilidades
- [ ] Agregué animaciones custom
- [ ] Creé mi primer personaje
- [ ] Implementé multiplayer
- [ ] Publiqué en una store

## 💡 Tips

- **Commits frecuentes**: Haz commit cada vez que algo funciona
- **Testea en dispositivo real**: Algunas cosas se ven diferente
- **Un cambio a la vez**: No mezcles múltiples features
- **Lee el código existente**: Sigue los patrones establecidos
- **Diviértete**: Si no es divertido, cambia de tarea

---

**¡Éxito con tu desarrollo! 🚀**

Marca las tareas completadas con `- [x]` en lugar de `- [ ]`
