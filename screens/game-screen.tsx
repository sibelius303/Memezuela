/**
 * Game Screen - Main gameplay
 */

import { Board } from '@/components/game/board';
import { Dice } from '@/components/game/dice';
import { TRACK, applyJump, getNextClockwisePosition, indexToPosition } from '@/domain/board';
import { COLORS, PLAYER_NAMES, PLAYER_START_INDEX, SOUNDS } from '@/domain/constants';
import { Token } from '@/domain/types';
import { useGame } from '@/store/game-context';
import { soundManager } from '@/utils/sound-manager';
import { Image } from 'expo-image';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function GameScreen() {
  const { state, moveToken, useAbility, endTurn } = useGame();
  const [selectedTokenId, setSelectedTokenId] = useState<string | null>(null);
  const [diceValue, setDiceValue] = useState<number | null>(null);
  const [rolling, setRolling] = useState(false);

  const currentPlayer = state.players[state.currentPlayer];
  const opponentPlayer = state.players[state.currentPlayer === 'player1' ? 'player2' : 'player1'];
  
  // Support both character tokens (new) and legacy tokens
  const allTokens = [
    ...currentPlayer.characterTokens,
    ...opponentPlayer.characterTokens,
  ];

  const handleTokenPress = (token: Token) => {
    // Only allow moving if dice has been rolled
    if (diceValue === null) return;
    
    // Only allow moving own tokens
    if (token.playerId !== state.currentPlayer) return;
    
    // Execute movement immediately on token press
    executeMove(token.id);
  };

  const executeMove = async (tokenId: string) => {
    if (diceValue === null) return;
    
    const selectedToken = allTokens.find(t => t.id === tokenId);
    if (!selectedToken) return;
    
    const goalIndex = TRACK.length - 1;
    let newPositionIndex: number;
    let newStatus: 'HOME' | 'PLAYING' | 'GOAL';
    
    // If token is in HOME, can only exit with a 6
    if (selectedToken.status === 'HOME') {
      if (diceValue !== 6) {
        console.log('❌ Need a 6 to exit HOME');
        return;
      }
      newPositionIndex = PLAYER_START_INDEX[selectedToken.playerId];
      newStatus = 'PLAYING';
      
      // Play sound when exiting HOME
      soundManager.play(SOUNDS.TOKEN_MOVE);
    } else {
      // Move forward by dice value positions - step by step with sound
      let currentPos = indexToPosition(selectedToken.positionIndex);
      let stepsRemaining = diceValue;
      let currentIndex = selectedToken.positionIndex;
      
      // Move step by step in clockwise direction with animation and sound
      for (let step = 0; step < diceValue; step++) {
        currentPos = getNextClockwisePosition(currentPos);
        const nextIndex = TRACK.findIndex(
          pos => pos.row === currentPos.row && pos.col === currentPos.col
        );
        
        if (nextIndex === -1) {
          console.warn('Next position not found in TRACK:', currentPos);
          return;
        }
        
        currentIndex = nextIndex;
        
        // Update token position for visual feedback
        moveToken(tokenId, {
          positionIndex: currentIndex,
          status: 'PLAYING',
        });
        
        // Play step sound
        soundManager.play(SOUNDS.TOKEN_MOVE);
        
        // Wait for animation (400ms per step)
        if (step < diceValue - 1) {
          await new Promise(resolve => setTimeout(resolve, 400));
        }
      }
      
      newPositionIndex = currentIndex;
      
      // Check if it's the goal
      if (currentPos.row === 7 && currentPos.col === 7) {
        newPositionIndex = goalIndex;
        newStatus = 'GOAL';
      } else {
        // Apply jump if landed on a bridge (player-specific)
        const jumpedIndex = applyJump(newPositionIndex, selectedToken.playerId);
        
        if (jumpedIndex !== newPositionIndex) {
          newPositionIndex = jumpedIndex;
          const jumpedPos = indexToPosition(jumpedIndex);
          
          if (jumpedPos.row === 7 && jumpedPos.col === 7) {
            newStatus = 'GOAL';
          } else {
            newStatus = 'PLAYING';
          }
        } else {
          newStatus = 'PLAYING';
        }
      }
    }
    
    // Rule: Cannot move to a position occupied by own token
    if (newStatus === 'PLAYING') {
      const ownTokens = currentPlayer.characterTokens;
      const blockingOwnToken = ownTokens.find(
        t => t.id !== tokenId && 
             t.status === 'PLAYING' && 
             t.positionIndex === newPositionIndex
      );
      
      if (blockingOwnToken) {
        console.log('❌ Cannot move: own token already at that position');
        return;
      }
    }
    
    // Check for captures
    if (newStatus === 'PLAYING') {
      const opponentTokens = opponentPlayer.characterTokens;
      const capturedToken = opponentTokens.find(
        t => t.status === 'PLAYING' && t.positionIndex === newPositionIndex
      );
      
      if (capturedToken) {
        moveToken(capturedToken.id, {
          status: 'HOME',
          positionIndex: -1,
        });
        console.log(`🎯 Token ${capturedToken.id} captured and sent home!`);
      }
    }
    
    // Final position update
    moveToken(tokenId, {
      positionIndex: newPositionIndex,
      status: newStatus,
    });
    
    // Reset state and end turn automatically
    setDiceValue(null);
    
    // Change to next player automatically (wait a bit longer for animations)
    setTimeout(() => {
      endTurn();
    }, 500);
  };

  const handleRollDice = () => {
    if (rolling || diceValue !== null) return;
    
    setRolling(true);
    
    // Play dice sound
    soundManager.play(SOUNDS.DICE_ROLL);
    
    // Simulate dice roll animation
    setTimeout(() => {
      const roll = Math.floor(Math.random() * 6) + 1;
      setDiceValue(roll);
      setRolling(false);
      
      // Auto-skip turn if all tokens are in HOME and didn't roll a 6
      const allTokensInHome = currentPlayer.characterTokens.every(t => t.status === 'HOME');
      if (allTokensInHome && roll !== 6) {
        // No valid moves available, auto-skip turn
        setTimeout(() => {
          setDiceValue(null);
          endTurn();
        }, 1000); // Wait 1 second to show the dice result
      }
    }, 500);
  };



  const handleUseAbility = () => {
    if (!currentPlayer.character) return;
    if ((currentPlayer.abilityCooldown || 0) > 0) return;

    useAbility(state.currentPlayer);
  };

  const canUseAbility = currentPlayer.character !== null && (currentPlayer.abilityCooldown || 0) === 0;

  return (
    <View style={styles.container}>
      {/* Game board - Full screen */}
            {/* Large character image overlay */}
      {
        <View style={styles.selectedCharacterOverlay} pointerEvents="none">
          <Image
            source={
                require('@/assets/images/characters/rezamelo_en_cruz.png')
            }
            style={styles.selectedCharacterImage}

          />
        </View>
      }
      <View style={styles.boardSection}>
        <Board
          tokens={allTokens}
          onTokenPress={handleTokenPress}
          selectedTokenId={selectedTokenId}
          disabledTokenIds={[]}
        />
      </View>

      {/* Floating controls at bottom */}
      <View style={styles.floatingControls}>
        {/* Player info bar */}
        <View style={styles.playerInfoRow}>
          <View style={[styles.playerPill, { backgroundColor: COLORS[state.currentPlayer] }]}>
            <Text style={styles.playerPillText}>
              {PLAYER_NAMES[state.currentPlayer]}
              {currentPlayer.character && ` ${currentPlayer.character.icon}`}
            </Text>
            <Text style={styles.playerPillScore}>{currentPlayer.score}/4</Text>
          </View>
          <View style={styles.opponentPill}>
            <Text style={styles.opponentPillText}>
              {PLAYER_NAMES[opponentPlayer.id]} {opponentPlayer.score}/4
              {opponentPlayer.character && ` ${opponentPlayer.character.icon}`}
            </Text>
          </View>
        </View>

        {/* Action buttons */}
        <View style={styles.actionsRow}>
          {/* Dice */}
          <View style={styles.diceContainer}>
            <Dice 
              value={diceValue} 
              onRoll={handleRollDice} 
              disabled={diceValue !== null || rolling}
              rolling={rolling}
            />
          </View>

          {currentPlayer.character && (
            <Pressable 
              style={[styles.minimalButton, !canUseAbility && styles.minimalButtonDisabled]} 
              onPress={handleUseAbility}
              disabled={!canUseAbility}
            >
              <Text style={styles.minimalButtonText}>{currentPlayer.character.icon}</Text>
              {(currentPlayer.abilityCooldown || 0) > 0 && (
                <Text style={styles.cooldownBadge}>{currentPlayer.abilityCooldown}</Text>
              )}
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1F2937',
  },
  boardSection: {
    flex: 1, // Ocupa toda la pantalla
    justifyContent: 'center',
    alignItems: 'center',
  },
  floatingControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(55, 65, 81, 0.95)', // Semi-transparente
    paddingHorizontal: 12,
    paddingVertical: 10,
    paddingBottom: 12,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(75, 85, 99, 0.8)',
  },
  playerInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  playerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 8,
  },
  playerPillText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  playerPillScore: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  opponentPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(107, 114, 128, 0.5)',
    borderRadius: 16,
  },
  opponentPillText: {
    fontSize: 12,
    color: '#D1D5DB',
    fontWeight: '500',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  diceContainer: {
    transform: [{ scale: 0.7 }],
  },
  minimalButton: {
    backgroundColor: '#10B981',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    position: 'relative',
  },
  minimalButtonDisabled: {
    backgroundColor: '#6B7280',
    opacity: 0.5,
  },
  minimalButtonText: {
    fontSize: 24,
  },
  endButton: {
    backgroundColor: '#EF4444',
  },
  cooldownBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: '#DC2626',
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  selectedCharacterOverlay: {
    position: 'absolute',
    top: 24,
    right: 24,
    zIndex: 100,
    backgroundColor: 'rgba(31,41,55,0.85)',
    borderRadius: 24,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 20,
  },
  selectedCharacterImage: {
    width: 150,
    height: 150,
    borderRadius: 16,
  },
});
