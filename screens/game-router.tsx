/**
 * Main Game Screen Router
 * Renders the appropriate screen based on game phase
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useGame } from '@/store/game-context';
import HomeScreen from './home-screen';
import RollOrderScreen from './roll-order-screen';
import DraftScreen from './draft-screen';
import GameScreen from './game-screen';
import EndScreen from './end-screen';

export default function GameRouter() {
  const { state } = useGame();

  const renderScreen = () => {
    switch (state.phase) {
      case 'HOME':
        return <HomeScreen />;
      case 'ROLL_ORDER':
        return <RollOrderScreen />;
      case 'DRAFT':
        return <DraftScreen />;
      case 'GAME':
        return <GameScreen />;
      case 'END':
        return <EndScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return (
    <View style={styles.container}>
      {renderScreen()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
