/**
 * Animation utilities and helpers
 */

import {
  withSpring,
  withTiming,
  withSequence,
  withRepeat,
  Easing,
} from 'react-native-reanimated';

/**
 * Bounce animation config
 */
export const bounceConfig = {
  damping: 10,
  stiffness: 100,
};

/**
 * Spring animation config
 */
export const springConfig = {
  damping: 15,
  stiffness: 150,
};

/**
 * Smooth timing config
 */
export const smoothTimingConfig = {
  duration: 300,
  easing: Easing.bezier(0.25, 0.1, 0.25, 1),
};

/**
 * Create a shake animation
 */
export function createShakeAnimation(intensity = 10, duration = 100) {
  return withSequence(
    withTiming(-intensity, { duration }),
    withTiming(intensity, { duration }),
    withTiming(-intensity, { duration }),
    withTiming(0, { duration })
  );
}

/**
 * Create a pulse animation
 */
export function createPulseAnimation(scale = 1.1) {
  return withRepeat(
    withSequence(
      withSpring(scale, springConfig),
      withSpring(1, springConfig)
    ),
    -1,
    false
  );
}

/**
 * Create a bounce-in animation
 */
export function createBounceIn() {
  return withSequence(
    withSpring(1.2, { damping: 3 }),
    withSpring(1, bounceConfig)
  );
}

/**
 * Create a fade-in animation
 */
export function createFadeIn(duration = 300) {
  return withTiming(1, { duration });
}

/**
 * Create a fade-out animation
 */
export function createFadeOut(duration = 300) {
  return withTiming(0, { duration });
}

/**
 * Create a slide-in animation
 */
export function createSlideIn(from: number, duration = 300) {
  return withTiming(0, { duration, easing: Easing.out(Easing.cubic) });
}

/**
 * Create a rotation animation
 */
export function createRotation(degrees = 360, duration = 1000) {
  return withRepeat(
    withTiming(degrees, { duration, easing: Easing.linear }),
    -1,
    false
  );
}
