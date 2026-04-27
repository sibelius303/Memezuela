/**
 * Character card component for draft phase
 */

import { Character } from '@/domain/types';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

interface CharacterCardProps {
  character: Character;
  onSelect?: () => void;
  selected?: boolean;
  disabled?: boolean;
  size?: 'tiny' | 'small' | 'medium' | 'large';
}

export function CharacterCard({
  character,
  onSelect,
  selected = false,
  disabled = false,
  size = 'medium',
}: CharacterCardProps) {
  const scale = useSharedValue(1);

  const handlePress = () => {
    if (!disabled && onSelect) {
      scale.value = withSpring(1.05);
      setTimeout(() => {
        scale.value = withSpring(1);
      }, 150);
      onSelect();
    }
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const sizeStyles = {
    tiny: styles.tinyCard,
    small: styles.smallCard,
    medium: styles.mediumCard,
    large: styles.largeCard,
  };

  const firstAbility = character.abilities?.[0] || character.abilities; // Fallback for legacy

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled || !onSelect}
      style={({ pressed }) => [
        pressed && !disabled && styles.pressed,
      ]}
    >
      <Animated.View
        style={[
          styles.card,
          sizeStyles[size],
          selected && styles.selected,
          disabled && styles.disabled,
          animatedStyle,
        ]}
      >
        <View style={styles.iconContainer}>
          <Text style={[styles.icon, size === 'tiny' && styles.iconTiny]}>{character.icon}</Text>
        </View>
        
        {size !== 'tiny' && (
          <View style={styles.content}>
            <Text style={styles.name}>{character.name}</Text>
            <Text style={styles.description} numberOfLines={2}>
              {character.description}
            </Text>
            
            {firstAbility && (
              <View style={styles.abilitySection}>
                <Text style={styles.abilityName}>{firstAbility.name}</Text>
                <Text style={styles.abilityDescription} numberOfLines={3}>
                  {firstAbility.description}
                </Text>
                <View style={styles.cooldownBadge}>
                  <Text style={styles.cooldownText}>
                    ⏱️ {firstAbility.cooldown} turnos
                  </Text>
                </View>
              </View>
            )}
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  tinyCard: {
    width: 90,
    height: 90,
    padding: 8,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  smallCard: {
    width: 120,
  },
  mediumCard: {
    width: 160,
  },
  largeCard: {
    width: 200,
  },
  selected: {
    borderColor: '#3B82F6',
    borderWidth: 3,
    backgroundColor: '#EFF6FF',
  },
  disabled: {
    opacity: 0.4,
  },
  pressed: {
    opacity: 0.8,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 8,
  },
  icon: {
    fontSize: 48,
  },
  iconTiny: {
    fontSize: 40,
    marginBottom: 0,
  },
  content: {
    gap: 8,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    textAlign: 'center',
  },
  description: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
  },
  abilitySection: {
    marginTop: 8,
    padding: 8,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    gap: 4,
  },
  abilityName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3B82F6',
  },
  abilityDescription: {
    fontSize: 11,
    color: '#4b5563',
    lineHeight: 14,
  },
  cooldownBadge: {
    marginTop: 4,
    alignSelf: 'flex-start',
    backgroundColor: '#e0e7ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  cooldownText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#4338ca',
  },
});
