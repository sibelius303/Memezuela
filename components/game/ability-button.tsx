/**
 * Ability button component
 */

import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
} from 'react-native-reanimated';
import { Character } from '@/domain/types';

interface AbilityButtonProps {
  character: Character;
  cooldown: number;
  onUse: () => void;
  disabled?: boolean;
}

export function AbilityButton({
  character,
  cooldown,
  onUse,
  disabled = false,
}: AbilityButtonProps) {
  const scale = useSharedValue(1);
  const isOnCooldown = cooldown > 0;
  const isDisabled = disabled || isOnCooldown;

  const handlePress = () => {
    if (!isDisabled) {
      scale.value = withSequence(
        withSpring(1.1),
        withSpring(1)
      );
      onUse();
    }
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable
      onPress={handlePress}
      disabled={isDisabled}
      style={({ pressed }) => [
        pressed && !isDisabled && styles.pressed,
      ]}
    >
      <Animated.View
        style={[
          styles.container,
          isOnCooldown && styles.onCooldown,
          isDisabled && styles.disabled,
          animatedStyle,
        ]}
      >
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>{character.icon}</Text>
        </View>
        
        <View style={styles.content}>
          <Text style={styles.abilityName} numberOfLines={1}>
            {character.ability.name}
          </Text>
          
          {isOnCooldown ? (
            <View style={styles.cooldownContainer}>
              <Text style={styles.cooldownText}>
                ⏱️ {cooldown} {cooldown === 1 ? 'turno' : 'turnos'}
              </Text>
            </View>
          ) : (
            <Text style={styles.readyText}>✨ Listo</Text>
          )}
        </View>
        
        {!isOnCooldown && !disabled && (
          <View style={styles.pulse} />
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3B82F6',
    borderRadius: 16,
    padding: 12,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
    borderWidth: 2,
    borderColor: '#2563EB',
    position: 'relative',
    overflow: 'hidden',
  },
  iconContainer: {
    width: 48,
    height: 48,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 28,
  },
  content: {
    flex: 1,
    gap: 4,
  },
  abilityName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  readyText: {
    fontSize: 12,
    color: '#FDE047',
    fontWeight: '600',
  },
  cooldownContainer: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  cooldownText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  onCooldown: {
    backgroundColor: '#6B7280',
    borderColor: '#4B5563',
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.8,
  },
  pulse: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 8,
    height: 8,
    backgroundColor: '#10B981',
    borderRadius: 4,
    margin: 8,
  },
});
