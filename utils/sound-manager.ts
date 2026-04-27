/**
 * Sound Manager - Handle all game audio
 */

import { SOUNDS } from '@/domain/constants';
import { Audio } from 'expo-av';

class SoundManager {
  private sounds: Map<string, Audio.Sound> = new Map();
  private isEnabled: boolean = true;

  /**
   * Load a sound file
   */
  async loadSound(id: string, source: any): Promise<void> {
    try {
      const { sound } = await Audio.Sound.createAsync(
        source,
        { shouldPlay: false }, // Don't auto-play
        null, // No update callback
        true // Download first (for remote files)
      );
      this.sounds.set(id, sound);
      console.log(`✅ Sound loaded: ${id}`);
    } catch (error) {
      console.error(`❌ Failed to load sound: ${id}`, error);
    }
  }

  /**
   * Play a sound (non-blocking for rapid repeated sounds)
   */
  play(id: string): void {
    if (!this.isEnabled) {
      console.log(`🔇 Sound disabled, skipping: ${id}`);
      return;
    }

    const sound = this.sounds.get(id);
    if (!sound) {
      console.warn(`⚠️ Sound not loaded: ${id}`);
      return;
    }

    console.log(`🔊 Playing sound: ${id}`);
    
    // Play without waiting - allows overlapping sounds
    sound.replayAsync().catch((error) => {
      console.error(`❌ Failed to play sound: ${id}`, error);
    });
  }

  /**
   * Stop a sound
   */
  async stop(id: string): Promise<void> {
    try {
      const sound = this.sounds.get(id);
      if (sound) {
        await sound.stopAsync();
      }
    } catch (error) {
      console.warn(`Failed to stop sound: ${id}`, error);
    }
  }

  /**
   * Enable/disable sound
   */
  setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
  }

  /**
   * Unload all sounds
   */
  async unloadAll(): Promise<void> {
    for (const sound of this.sounds.values()) {
      try {
        await sound.unloadAsync();
      } catch (error) {
        console.warn('Failed to unload sound', error);
      }
    }
    this.sounds.clear();
  }

  /**
   * Initialize all game sounds
   * NOTE: Add your sound files to assets/sounds/ directory
   */
  async initialize(): Promise<void> {
    try {
      console.log('🎵 Initializing sound manager...');
      
      // Configure audio mode
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
      });

      // Load sound files
      console.log('📂 Loading sounds...');
      await this.loadSound(SOUNDS.DICE_ROLL, require('@/assets/sounds/dice.mp3'));
      await this.loadSound(SOUNDS.TOKEN_MOVE, require('@/assets/sounds/fichas/pasos_ichas.ogg'));
      // await this.loadSound(SOUNDS.CAPTURE, require('@/assets/sounds/capture.mp3'));
      // await this.loadSound(SOUNDS.ABILITY_USE, require('@/assets/sounds/ability-use.mp3'));
      // await this.loadSound(SOUNDS.WIN, require('@/assets/sounds/win.mp3'));
      // await this.loadSound(SOUNDS.SELECT, require('@/assets/sounds/select.mp3'));
      // await this.loadSound(SOUNDS.ERROR, require('@/assets/sounds/error.mp3'));

      console.log('✅ Sound manager initialized successfully');
    } catch (error) {
      console.error('❌ Failed to initialize sound manager', error);
    }
  }
}

export const soundManager = new SoundManager();

/**
 * Hook for using sound in components
 */
export function useSound() {
  const playDiceRoll = () => soundManager.play(SOUNDS.DICE_ROLL);
  const playTokenMove = () => soundManager.play(SOUNDS.TOKEN_MOVE);
  const playCapture = () => soundManager.play(SOUNDS.CAPTURE);
  const playAbility = () => soundManager.play(SOUNDS.ABILITY_USE);
  const playWin = () => soundManager.play(SOUNDS.WIN);
  const playSelect = () => soundManager.play(SOUNDS.SELECT);
  const playError = () => soundManager.play(SOUNDS.ERROR);

  return {
    playDiceRoll,
    playTokenMove,
    playCapture,
    playAbility,
    playWin,
    playSelect,
    playError,
  };
}
