/**
 * Game token/piece component
 */

import { COLORS } from '@/domain/constants';
import { CharacterToken, Token as TokenType } from '@/domain/types';
import React from 'react';
import { Image, Pressable, StyleSheet, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

interface TokenProps {
  token: TokenType;
  onPress?: () => void;
  selected?: boolean;
  disabled?: boolean;
  size?: number;
}

export function Token({ 
  token, 
  onPress, 
  selected = false, 
  disabled = false,
  size = 32,
}: TokenProps) {
  const scale = useSharedValue(1);
  const color = COLORS[token.playerId];
  
  // Check if this is a CharacterToken and get the character's initial
  const characterToken = token as CharacterToken;
  const characterInitial = characterToken.character?.name?.[0]?.toUpperCase() || '';
  // Only use image for a specific character, e.g., 'speedster'
  const showImage = characterToken.character?.id === 'speedster' && !!characterToken.character?.image;

  const handlePress = () => {
    if (!disabled && onPress) {
      // Bounce animation on press
      scale.value = withSequence(
        withSpring(1.2, { damping: 3 }),
        withSpring(1)
      );
      onPress();
    }
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled || !onPress}
      style={({ pressed }) => [
        pressed && !disabled && styles.pressed,
      ]}
    >
      <Animated.View
        style={[ 
          styles.token,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: color,
            overflow: 'hidden',
          },
          selected && styles.selected,
          disabled && styles.disabled,
          animatedStyle,
        ]}
      >
        {showImage ? (
          <Image
            source={require('@/assets/images/characters/maburro.png')}
            style={{ width: size * 0.9, height: size * 0.9, borderRadius: size / 2 }}
            resizeMode="contain"
          />
        ) : (
          characterInitial && (
            <Text style={[styles.characterInitial, { fontSize: size * 0.5 }]}> 
              {characterInitial}
            </Text>
          )
        )}
        {token.status === 'GOAL' && (
          <Animated.View style={styles.crown}>
            <Animated.Text style={styles.crownText}>👑</Animated.Text>
          </Animated.View>
        )}
      </Animated.View>
    </Pressable>
  );
}

/**
 * Animate token movement
 */
export function useTokenAnimation() {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  const animateMove = (toX: number, toY: number, duration = 300) => {
    translateX.value = withTiming(toX, { duration });
    translateY.value = withTiming(toY, { duration });
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
    ],
  }));

  return { animateMove, animatedStyle };
}

const styles = StyleSheet.create({
  token: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  characterInitial: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  selected: {
    borderColor: '#FFD700',
    borderWidth: 4,
    shadowColor: '#FFD700',
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 10,
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.8,
  },
  crown: {
    position: 'absolute',
    top: -8,
    right: -8,
  },
  crownText: {
    fontSize: 16,
  },
});
