/**
 * End Screen - Game over, show winner
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withSequence,
} from 'react-native-reanimated';
import { useGame } from '@/store/game-context';
import { PLAYER_NAMES, COLORS } from '@/domain/constants';

export default function EndScreen() {
  const { state, resetGame } = useGame();
  const scale = useSharedValue(1);
  const rotation = useSharedValue(0);

  useEffect(() => {
    // Celebration animation
    scale.value = withRepeat(
      withSequence(
        withSpring(1.2),
        withSpring(1)
      ),
      -1,
      false
    );

    rotation.value = withRepeat(
      withSequence(
        withSpring(-10),
        withSpring(10),
        withSpring(0)
      ),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { rotate: `${rotation.value}deg` },
    ],
  }));

  if (!state.winner) {
    return null;
  }

  const winner = state.players[state.winner];
  const winnerName = PLAYER_NAMES[state.winner];
  const winnerColor = COLORS[state.winner];
  const loser = state.players[state.winner === 'player1' ? 'player2' : 'player1'];

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Confetti/celebration */}
        <View style={styles.celebration}>
          <Text style={styles.confetti}>🎉</Text>
          <Text style={styles.confetti}>🎊</Text>
          <Text style={styles.confetti}>✨</Text>
          <Text style={styles.confetti}>🏆</Text>
          <Text style={styles.confetti}>🎉</Text>
        </View>

        {/* Winner announcement */}
        <Animated.View style={animatedStyle}>
          <Text style={styles.trophy}>🏆</Text>
        </Animated.View>

        <Text style={styles.title}>¡Victoria!</Text>

        <View style={[styles.winnerCard, { borderColor: winnerColor }]}>
          <View style={[styles.winnerBadge, { backgroundColor: winnerColor }]}>
            <Text style={styles.winnerBadgeText}>
              {state.winner === 'player1' ? 'P1' : 'P2'}
            </Text>
          </View>

          <Text style={styles.winnerName}>{winnerName}</Text>

          {winner.character && (
            <View style={styles.characterInfo}>
              <Text style={styles.characterIcon}>{winner.character.icon}</Text>
              <Text style={styles.characterName}>{winner.character.name}</Text>
            </View>
          )}

          <Text style={styles.winnerMessage}>
            ¡Ha llevado todas sus fichas a la meta!
          </Text>
        </View>

        {/* Game stats */}
        <View style={styles.statsContainer}>
          <Text style={styles.statsTitle}>📊 Estadísticas</Text>
          
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Total de turnos:</Text>
            <Text style={styles.statValue}>{state.turnCount}</Text>
          </View>

          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Fichas de {winnerName}:</Text>
            <Text style={styles.statValue}>{winner.score}/4 ✅</Text>
          </View>

          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Fichas del oponente:</Text>
            <Text style={styles.statValue}>{loser.score}/4</Text>
          </View>
        </View>

        {/* Play again button */}
        <Pressable
          style={({ pressed }) => [
            styles.playAgainButton,
            pressed && styles.playAgainButtonPressed,
          ]}
          onPress={resetGame}
        >
          <Text style={styles.playAgainText}>🔄 Jugar de Nuevo</Text>
        </Pressable>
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
  celebration: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  confetti: {
    fontSize: 32,
  },
  trophy: {
    fontSize: 80,
    textAlign: 'center',
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FCD34D',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  winnerCard: {
    backgroundColor: '#374151',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    gap: 16,
    width: '100%',
    maxWidth: 400,
    borderWidth: 4,
  },
  winnerBadge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#fff',
  },
  winnerBadgeText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  winnerName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  characterInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#4B5563',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  characterIcon: {
    fontSize: 32,
  },
  characterName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#F3F4F6',
  },
  winnerMessage: {
    fontSize: 16,
    color: '#D1D5DB',
    textAlign: 'center',
  },
  statsContainer: {
    backgroundColor: '#374151',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    maxWidth: 400,
    gap: 12,
  },
  statsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#F3F4F6',
    marginBottom: 8,
    textAlign: 'center',
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#4B5563',
  },
  statLabel: {
    fontSize: 16,
    color: '#D1D5DB',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  playAgainButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: '#2563EB',
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  playAgainButtonPressed: {
    transform: [{ scale: 0.95 }],
    opacity: 0.8,
  },
  playAgainText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
});
