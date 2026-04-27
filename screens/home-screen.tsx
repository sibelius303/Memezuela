/**
 * Home Screen - Initial screen with start button
 */

import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useGame } from '@/store/game-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSpring,
  withSequence,
} from 'react-native-reanimated';

export default function HomeScreen() {
  const { startGame } = useGame();
  const scale = useSharedValue(1);

  // Pulsing animation for the title
  React.useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withSpring(1.1, { damping: 2 }),
        withSpring(1, { damping: 2 })
      ),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Title */}
        <Animated.View style={animatedStyle}>
          <Text style={styles.title}>🎲 Ludo Heroes</Text>
        </Animated.View>
        
        <Text style={styles.subtitle}>
          Juego de mesa con personajes especiales
        </Text>

        {/* Game info */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>📋 Cómo Jugar</Text>
          <Text style={styles.infoText}>• 2 jugadores en el mismo dispositivo</Text>
          <Text style={styles.infoText}>• Selecciona tu personaje con habilidad única</Text>
          <Text style={styles.infoText}>• Mueve tus 4 fichas hasta la meta</Text>
          <Text style={styles.infoText}>• Usa tu habilidad en el momento correcto</Text>
          <Text style={styles.infoText}>• ¡El primero en llegar gana!</Text>
        </View>

        {/* Start button */}
        <Pressable
          style={({ pressed }) => [
            styles.startButton,
            pressed && styles.startButtonPressed,
          ]}
          onPress={startGame}
        >
          <Text style={styles.startButtonText}>Iniciar Partida</Text>
          <Text style={styles.startButtonIcon}>▶️</Text>
        </Pressable>

        {/* Footer */}
        <Text style={styles.footer}>
          Modo: Local • 2 Jugadores
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1F2937',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 24,
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 18,
    color: '#D1D5DB',
    textAlign: 'center',
    marginTop: -12,
  },
  infoCard: {
    backgroundColor: '#374151',
    borderRadius: 16,
    padding: 20,
    gap: 12,
    width: '100%',
    maxWidth: 400,
    borderWidth: 2,
    borderColor: '#4B5563',
  },
  infoTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#F9FAFB',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 16,
    color: '#D1D5DB',
    lineHeight: 24,
  },
  startButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 48,
    paddingVertical: 20,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 3,
    borderColor: '#2563EB',
  },
  startButtonPressed: {
    transform: [{ scale: 0.95 }],
    opacity: 0.8,
  },
  startButtonText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  startButtonIcon: {
    fontSize: 24,
  },
  footer: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
  },
});
