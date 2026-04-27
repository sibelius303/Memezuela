/**
 * Draft Screen - Character selection with snake draft
 */

import { CharacterCard } from '@/components/game/character-card';
import { COLORS, PLAYER_NAMES } from '@/domain/constants';
import { useGame } from '@/store/game-context';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

export default function DraftScreen() {
  const { state, selectCharacter } = useGame();

  const currentPlayer = state.currentPlayer;
  const currentPlayerName = PLAYER_NAMES[currentPlayer];
  const currentPlayerColor = COLORS[currentPlayer];

  const handleSelectCharacter = (characterId: string) => {
    const character = state.availableCharacters.find(c => c.id === characterId);
    if (character) {
      selectCharacter(currentPlayer, character);
    }
  };

  const player1Tokens = state.players.player1.characterTokens;
  const player2Tokens = state.players.player2.characterTokens;
  const player1PickCount = state.playerPicks.player1;
  const player2PickCount = state.playerPicks.player2;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Selección de Fichas</Text>
        
        <View style={[styles.turnIndicator, { backgroundColor: currentPlayerColor }]}>
          <Text style={styles.turnText}>
            Turno: {currentPlayerName}
          </Text>
        </View>

        {/* Draft progress */}
        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>
            Pick {state.currentDraftIndex + 1} de {state.draftOrder.length} (Total)
          </Text>
          <View style={styles.playerProgress}>
            <Text style={styles.playerProgressText}>
              P1: {player1PickCount}/4  |  P2: {player2PickCount}/4
            </Text>
          </View>
          <View style={styles.progressBar}>
            {state.draftOrder.map((playerId, index) => (
              <View
                key={index}
                style={[
                  styles.progressSegment,
                  { backgroundColor: COLORS[playerId] },
                  index < state.currentDraftIndex && styles.progressSegmentActive,
                  index === state.currentDraftIndex && styles.progressSegmentCurrent,
                ]}
              />
            ))}
          </View>
        </View>
      </View>

      {/* Selected characters display */}
      <View style={styles.selectedContainer}>
        {/* Player 1 Tokens */}
        <View style={styles.selectedPlayer}>
          <View style={[styles.playerBadge, { backgroundColor: COLORS.player1 }]}>
            <Text style={styles.playerBadgeText}>P1</Text>
          </View>
          <View style={styles.tokenGrid}>
            {[0, 1, 2, 3].map((index) => {
              const token = player1Tokens[index];
              return token ? (
                <CharacterCard
                  key={token.id}
                  character={token.character}
                  size="tiny"
                  disabled
                />
              ) : (
                <View key={`empty-p1-${index}`} style={styles.emptySlot}>
                  <Text style={styles.emptyText}>?</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Player 2 Tokens */}
        <View style={styles.selectedPlayer}>
          <View style={[styles.playerBadge, { backgroundColor: COLORS.player2 }]}>
            <Text style={styles.playerBadgeText}>P2</Text>
          </View>
          <View style={styles.tokenGrid}>
            {[0, 1, 2, 3].map((index) => {
              const token = player2Tokens[index];
              return token ? (
                <CharacterCard
                  key={token.id}
                  character={token.character}
                  size="tiny"
                  disabled
                />
              ) : (
                <View key={`empty-p2-${index}`} style={styles.emptySlot}>
                  <Text style={styles.emptyText}>?</Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>

      {/* Available characters */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.charactersGrid}
      >
        {state.availableCharacters.map((character) => (
          <CharacterCard
            key={character.id}
            character={character}
            onSelect={() => handleSelectCharacter(character.id)}
            size="medium"
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1F2937',
  },
  header: {
    padding: 20,
    gap: 16,
    borderBottomWidth: 2,
    borderBottomColor: '#374151',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  turnIndicator: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
    alignSelf: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  turnText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  progressContainer: {
    gap: 8,
  },
  progressText: {
    fontSize: 14,
    color: '#D1D5DB',
    textAlign: 'center',
  },
  playerProgress: {
    paddingVertical: 4,
  },
  playerProgressText: {
    fontSize: 14,
    color: '#F3F4F6',
    textAlign: 'center',
    fontWeight: '600',
  },
  progressBar: {
    flexDirection: 'row',
    gap: 4,
    justifyContent: 'center',
  },
  progressSegment: {
    width: 40,
    height: 8,
    borderRadius: 4,
    opacity: 0.3,
  },
  progressSegmentActive: {
    opacity: 1,
  },
  progressSegmentCurrent: {
    opacity: 1,
    borderWidth: 2,
    borderColor: '#FFF',
  },
  selectedContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 16,
    backgroundColor: '#374151',
    borderBottomWidth: 2,
    borderBottomColor: '#4B5563',
  },
  selectedPlayer: {
    alignItems: 'center',
    gap: 12,
  },
  playerBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  playerBadgeText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  tokenGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
    maxWidth: 200,
  },
  emptySlot: {
    width: 90,
    height: 90,
    backgroundColor: '#4B5563',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#6B7280',
    borderStyle: 'dashed',
  },
  emptyText: {
    fontSize: 32,
    color: '#9CA3AF',
  },
  scrollView: {
    flex: 1,
  },
  charactersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 16,
    justifyContent: 'center',
  },
});
