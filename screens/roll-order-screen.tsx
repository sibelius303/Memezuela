/**
 * Roll Order Screen - Players roll dice to determine draft order
 */

import { Dice } from '@/components/game/dice';
import { COLORS, PLAYER_NAMES, SOUNDS } from '@/domain/constants';
import { useGame } from '@/store/game-context';
import { soundManager } from '@/utils/sound-manager';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function RollOrderScreen() {
  const { state, rollOrderDice } = useGame();
  const [rolling, setRolling] = useState(false);

  const handleRoll = () => {
    if (rolling) return;

    setRolling(true);
    
    // Play dice sound
    soundManager.play(SOUNDS.DICE_ROLL);
    
    // Simulate dice roll
    setTimeout(() => {
      const value = Math.floor(Math.random() * 6) + 1;
      rollOrderDice(state.currentPlayer, value);
      setRolling(false);
    }, 800);
  };

  const currentPlayerName = PLAYER_NAMES[state.currentPlayer];
  const currentPlayerColor = COLORS[state.currentPlayer];
  
  const player1Result = state.rollOrderResults.player1;
  const player2Result = state.rollOrderResults.player2;

  const bothRolled = player1Result !== null && player2Result !== null;

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Title */}
        <Text style={styles.title}>Determinar Orden</Text>
        <Text style={styles.subtitle}>
          Tiren el dado para decidir quién elige primero
        </Text>

        {/* Results display */}
        <View style={styles.resultsContainer}>
          <View style={styles.playerResult}>
            <View style={[styles.playerBadge, { backgroundColor: COLORS.player1 }]}>
              <Text style={styles.playerBadgeText}>P1</Text>
            </View>
            <Text style={styles.playerName}>{PLAYER_NAMES.player1}</Text>
            {player1Result !== null && (
              <View style={styles.resultBox}>
                <Text style={styles.resultValue}>{player1Result}</Text>
              </View>
            )}
          </View>

          <Text style={styles.vs}>VS</Text>

          <View style={styles.playerResult}>
            <View style={[styles.playerBadge, { backgroundColor: COLORS.player2 }]}>
              <Text style={styles.playerBadgeText}>P2</Text>
            </View>
            <Text style={styles.playerName}>{PLAYER_NAMES.player2}</Text>
            {player2Result !== null && (
              <View style={styles.resultBox}>
                <Text style={styles.resultValue}>{player2Result}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Current player indicator */}
        {!bothRolled && (
          <View style={[styles.turnIndicator, { backgroundColor: currentPlayerColor }]}>
            <Text style={styles.turnText}>Turno de: {currentPlayerName}</Text>
          </View>
        )}

        {/* Dice */}
        {!bothRolled && (
          <Dice
            value={state.rollOrderResults[state.currentPlayer]}
            onRoll={handleRoll}
            rolling={rolling}
          />
        )}

        {/* Tie message */}
        {bothRolled && player1Result === player2Result && (
          <View style={styles.tieMessage}>
            <Text style={styles.tieText}>¡Empate! Vuelvan a tirar 🎲</Text>
          </View>
        )}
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
    gap: 32,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#D1D5DB',
    textAlign: 'center',
    marginTop: -16,
  },
  resultsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
    width: '100%',
    justifyContent: 'center',
  },
  playerResult: {
    alignItems: 'center',
    gap: 12,
    flex: 1,
    maxWidth: 140,
  },
  playerBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  playerBadgeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  playerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F3F4F6',
  },
  resultBox: {
    backgroundColor: '#374151',
    width: 80,
    height: 80,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#4B5563',
  },
  resultValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
  },
  vs: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#9CA3AF',
  },
  turnIndicator: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#fff',
  },
  turnText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  tieMessage: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: '#D97706',
  },
  tieText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
});
