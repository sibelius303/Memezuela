/**
 * Ludo game board component - Ring-based Labyrinth System
 * This component is RENDER-ONLY, contains NO game logic
 */

import {
  TRACK,
  indexToPosition
} from '@/domain/board';
import { COLORS, GAME_CONFIG, HOME_POSITIONS } from '@/domain/constants';
import { PlayerId, Position, Token as TokenType } from '@/domain/types';
import React, { useEffect } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { Token } from './token';

interface BoardProps {
  tokens: TokenType[];
  onTokenPress?: (token: TokenType) => void;
  selectedTokenId?: string | null;
  disabledTokenIds?: string[];
}

const { width, height } = Dimensions.get('window');
const BOARD_PADDING = 8; // Padding reducido para más espacio
const CONTROLS_HEIGHT = 140; // Altura aproximada de los controles flotantes
// Usar casi toda la altura disponible (restar controles y un poco de margen)
const AVAILABLE_HEIGHT = height - CONTROLS_HEIGHT - 20;
const AVAILABLE_WIDTH = width - BOARD_PADDING * 2; // Usar casi todo el ancho
const BOARD_SIZE_PX = Math.min(AVAILABLE_HEIGHT, AVAILABLE_WIDTH); // Sin límite máximo
const INNER_PADDING = 2; // Padding interno del tablero
const CELL_SIZE = (BOARD_SIZE_PX - INNER_PADDING * 2) / GAME_CONFIG.BOARD_SIZE;

/**
 * Helper to check if a position is in the TRACK
 */
const isInTrack = (row: number, col: number): number => {
  return TRACK.findIndex(pos => pos.row === row && pos.col === col);
};

/**
 * Helper to check if position is in player home area
 */
const isInHomeArea = (row: number, col: number, playerId: PlayerId): boolean => {
  const homes = HOME_POSITIONS[playerId];
  return homes.some(pos => pos.row === row && pos.col === col);
};

/**
 * Get cell background color based on position and special properties
 */
const getCellColor = (row: number, col: number): string => {
  // Verificar si es la casilla #1 del TRACK
  const trackIndex = isInTrack(row, col);
  if (row === 0 && col === 0 || row === 1 && col === 0 || row === 0 && col === 1 || row === 1 && col === 1) {
    return '#06B6D4'; // Cyan - HOME Player 1
  }
  if (row === 14 && col === 14 || row === 14 && col === 13 || row === 13 && col === 14 || row === 13 && col === 13) {
    return '#DC2626'; // Rojo intenso - HOME Player 2
  }
  // if (row === 0 && col === 14 || row === 1 && col === 13 || row === 0 && col === 13 || row === 1 && col === 14) {
  //   return '#00FF00'; // Verde para identificarla
  // }

  // if (row === 14 && col === 0 || row === 13 && col === 1 || row === 14 && col === 1 || row === 13 && col === 0) {
  //   return '#F000FF'; // Azul para identificarla
  // }
  // Primer anillo del laberinto - Esquinas: (0,2), (0,12), (14,12), (14,2)
  const isRing1 = (
    (row === 0 && col >= 2 && col <= 12) ||  // Borde superior
    (row === 14 && col >= 2 && col <= 12) || // Borde inferior
    (col === 2 && row >= 0 && row <= 14) ||  // Borde izquierdo
    (col === 12 && row >= 0 && row <= 14)    // Borde derecho
  );

  const isRing2 = (
    (row === 1 && col >= 3 && col <= 11) ||  // Borde superior
    (row === 13 && col >= 3 && col <= 11) || // Borde inferior
    (col === 3 && row >= 1 && row <= 13) ||  // Borde izquierdo
    (col === 11 && row >= 1 && row <= 13)    // Borde derecho
  );

  const isRing3 = (
    (row === 2 && col >= 4 && col <= 10) ||  // Borde superior
    (row === 12 && col >= 4 && col <= 10) || // Borde inferior
    (col === 4 && row >= 2 && row <= 12) ||  // Borde izquierdo
    (col === 10 && row >= 2 && row <= 12)    // Borde derecho
  );

  const isRing4 = (
    (row === 3 && col >= 5 && col <= 9) ||  // Borde superior
    (row === 11 && col >= 5 && col <= 9) || // Borde inferior
    (col === 5 && row >= 3 && row <= 11) ||  // Borde izquierdo
    (col === 9 && row >= 3 && row <= 11)    // Borde derecho
  );

  const isRing5 = (
    (row === 4 && col >= 6 && col <= 8) ||  // Borde superior
    (row === 10 && col >= 6 && col <= 8) || // Borde inferior
    (col === 6 && row >= 4 && row <= 10) ||  // Borde izquierdo
    (col === 8 && row >= 4 && row <= 10)    // Borde derecho
  );

  const isCenter = (
    row === 5 && col === 7 ||
    row === 6 && col === 7 ||
    row === 7 && col === 7 ||
    row === 8 && col === 7 ||
    row === 9 && col === 7
  )

  if (isCenter) {
    return '#FBBF24'; // Dorado brillante - META/OBJETIVO
  }

  if (isRing5) {
    return '#F87171'; // Rojo coral - Muy cerca de la meta (caliente)
  }

  if (isRing4) {
    return '#FB923C'; // Naranja - Acercándose (tibio)
  }

  if (isRing3) {
    return '#34D399'; // Verde esmeralda - Zona media (neutral)
  }

  if (isRing2) {
    return '#38BDF8'; // Azul cielo - Avanzando (fresco)
  }

  if (isRing1) {
    return '#818CF8'; // Índigo/violeta - Inicio (frío)
  }
  // Celdas vacías - mismo color que el fondo de la pantalla
  return '#1F2937'; // Gris oscuro uniforme (mismo que el fondo)
};

/**
 * Get cell icon/marker based on special properties
 */
const getCellMarker = (trackIndex: number): string | null => {
  // Sin marcadores - tablero homogéneo
  return null;
};

/**
 * Animated token wrapper component
 */
const AnimatedToken = ({ 
  token, 
  position, 
  isSelected, 
  isDisabled, 
  tokenSize, 
  offset, 
  onTokenPress 
}: { 
  token: TokenType; 
  position: Position; 
  isSelected: boolean; 
  isDisabled: boolean; 
  tokenSize: number; 
  offset: number; 
  onTokenPress?: (token: TokenType) => void;
}) => {
  const left = useSharedValue(position.col * CELL_SIZE + INNER_PADDING + offset);
  const top = useSharedValue(position.row * CELL_SIZE + INNER_PADDING + offset);

  useEffect(() => {
    left.value = withTiming(position.col * CELL_SIZE + INNER_PADDING + offset, {
      duration: 400,
      easing: Easing.out(Easing.cubic),
    });
    top.value = withTiming(position.row * CELL_SIZE + INNER_PADDING + offset, {
      duration: 400,
      easing: Easing.out(Easing.cubic),
    });
  }, [position.col, position.row, offset]);

  const animatedStyle = useAnimatedStyle(() => ({
    left: left.value,
    top: top.value,
  }));

  return (
    <Animated.View
      key={token.id}
      style={[styles.tokenWrapper, animatedStyle]}
    >
      <Token
        token={token}
        onPress={() => onTokenPress?.(token)}
        selected={isSelected}
        disabled={isDisabled}
        size={tokenSize}
      />
    </Animated.View>
  );
};

export function Board({
  tokens,
  onTokenPress,
  selectedTokenId = null,
  disabledTokenIds = [],
}: BoardProps) {
  /**
   * Convert token to visual position
   * Pure conversion from positionIndex -> (row, col)
   */
  const getTokenPosition = (token: TokenType): Position => {
    if (token.status === 'HOME') {
      // Use home position based on token's position in the characterTokens array
      const homePositions = HOME_POSITIONS[token.playerId];
      
      // Get all tokens for this player that are in the allTokens array
      const playerTokens = tokens.filter(t => t.playerId === token.playerId);
      // Find the index of this specific token in the player's tokens
      const tokenIndex = playerTokens.findIndex(t => t.id === token.id);
      
      // Use tokenIndex to determine which HOME position to use (0-3)
      return homePositions[tokenIndex] || homePositions[0];
    }

    // Convert positionIndex to grid position
    return indexToPosition(token.positionIndex);
  };

  const renderToken = (token: TokenType) => {
    const position = getTokenPosition(token);
    const isSelected = token.id === selectedTokenId;
    const isDisabled = disabledTokenIds.includes(token.id);

    // Centrar la ficha en la celda
    const tokenSize = CELL_SIZE * 0.9;
    const offset = (CELL_SIZE - tokenSize) / 2;

    return (
      <AnimatedToken
        key={token.id}
        token={token}
        position={position}
        isSelected={isSelected}
        isDisabled={isDisabled}
        tokenSize={tokenSize}
        offset={offset}
        onTokenPress={onTokenPress}
      />
    );
  };

  return (
    <View style={[styles.container, { width: BOARD_SIZE_PX, height: BOARD_SIZE_PX }]}>
      {/* Board background - Grid rendering */}
      <View style={[styles.board, { padding: INNER_PADDING }]}>
        {Array.from({ length: GAME_CONFIG.BOARD_SIZE }).map((_, row) => (
          <View key={`row-${row}`} style={styles.row}>
            {Array.from({ length: GAME_CONFIG.BOARD_SIZE }).map((_, col) => {
              const cellColor = getCellColor(row, col);
              const trackIndex = isInTrack(row, col);
              const marker = getCellMarker(trackIndex);
              const inHomeArea = isInHomeArea(row, col, 'player1') || isInHomeArea(row, col, 'player2');

              return (
                <View
                  key={`cell-${row}-${col}`}
                  style={[
                    styles.cell,
                    {
                      width: CELL_SIZE,
                      height: CELL_SIZE,
                      backgroundColor: cellColor,
                    },
                    (trackIndex >= 0 || inHomeArea) && styles.trackCell,
                  ]}
                >
                  {/* Cell marker for special cells and jump points */}
                  {marker && (
                    <Text style={[styles.cellMarker, { fontSize: CELL_SIZE * 0.5 }]}>
                      {marker}
                    </Text>
                  )}
                </View>
              );
            })}
          </View>
        ))}

        {/* Track path lines */}
        {/* Línea Player 1: de (1,2) a (1,3) */}

        <View
          style={{
            position: 'absolute',
            top: INNER_PADDING + 1 * CELL_SIZE + CELL_SIZE / 2 - 2,
            left: INNER_PADDING + 2 * CELL_SIZE + CELL_SIZE / 2,
            width: CELL_SIZE,
            height: 4,
            backgroundColor: COLORS.player1,
          }}
        />

        {/* Línea Player 1: de (2,3) a (2,4) */}
        <View
          style={{
            position: 'absolute',
            top: INNER_PADDING + 0 * CELL_SIZE + CELL_SIZE / 2 - 2,
            left: INNER_PADDING + 1 * CELL_SIZE + CELL_SIZE / 2,
            width: CELL_SIZE,
            height: 4,
            backgroundColor: COLORS.player1,
          }}
        />
        <View
          style={{
            position: 'absolute',
            top: INNER_PADDING + 2 * CELL_SIZE + CELL_SIZE / 2 - 2,
            left: INNER_PADDING + 3 * CELL_SIZE + CELL_SIZE / 2,
            width: CELL_SIZE,
            height: 4,
            backgroundColor: COLORS.player1,
          }}
        />
        <View
          style={{
            position: 'absolute',
            top: INNER_PADDING + 3 * CELL_SIZE + CELL_SIZE / 2 - 2,
            left: INNER_PADDING + 4 * CELL_SIZE + CELL_SIZE / 2,
            width: CELL_SIZE,
            height: 4,
            backgroundColor: COLORS.player1,
          }}
        />

          <View
            style={{
              position: 'absolute',
              top: INNER_PADDING + 4 * CELL_SIZE + CELL_SIZE / 2 - 2,
              left: INNER_PADDING + 5 * CELL_SIZE + CELL_SIZE / 2,
              width: CELL_SIZE,
              height: 4,
              backgroundColor: COLORS.player1,
            }}
          />
          <View
            style={{
              position: 'absolute',
              top: INNER_PADDING + 5 * CELL_SIZE + CELL_SIZE / 2 - 2,
              left: INNER_PADDING + 6 * CELL_SIZE + CELL_SIZE / 2,
              width: CELL_SIZE,
              height: 4,
              backgroundColor: COLORS.player1,
            }}
          />
          {/* Player 2 bridges - Bottom-right corner path (valid TRACK positions) */}
          <View
            style={{
              position: 'absolute',
              top: INNER_PADDING + 14 * CELL_SIZE + CELL_SIZE / 2 - 2,
              left: INNER_PADDING + 12 * CELL_SIZE + CELL_SIZE / 2,
              width: CELL_SIZE,
              height: 4,
              backgroundColor: COLORS.player2,
            }}
          />
          <View
            style={{
              position: 'absolute',
              top: INNER_PADDING + 13 * CELL_SIZE + CELL_SIZE / 2 - 2,
              left: INNER_PADDING + 11 * CELL_SIZE + CELL_SIZE / 2,
              width: CELL_SIZE,
              height: 4,
              backgroundColor: COLORS.player2,
            }}
          />
          <View
            style={{
              position: 'absolute',
              top: INNER_PADDING + 12 * CELL_SIZE + CELL_SIZE / 2 - 2,
              left: INNER_PADDING + 10 * CELL_SIZE + CELL_SIZE / 2,
              width: CELL_SIZE,
              height: 4,
              backgroundColor: COLORS.player2,
            }}
          />
          <View
            style={{
              position: 'absolute',
              top: INNER_PADDING + 11 * CELL_SIZE + CELL_SIZE / 2 - 2,
              left: INNER_PADDING + 9 * CELL_SIZE + CELL_SIZE / 2,
              width: CELL_SIZE,
              height: 4,
              backgroundColor: COLORS.player2,
            }}
          />
          <View
            style={{
              position: 'absolute',
              top: INNER_PADDING + 10 * CELL_SIZE + CELL_SIZE / 2 - 2,
              left: INNER_PADDING + 8 * CELL_SIZE + CELL_SIZE / 2,
              width: CELL_SIZE,
              height: 4,
              backgroundColor: COLORS.player2,
            }}
          />
          <View
            style={{
              position: 'absolute',
              top: INNER_PADDING + 9 * CELL_SIZE + CELL_SIZE / 2 - 2,
              left: INNER_PADDING + 7 * CELL_SIZE + CELL_SIZE / 2,
              width: CELL_SIZE,
              height: 4,
              backgroundColor: COLORS.player2,
            }}
          />


          {/* Player home areas */}
          {/* <View style={[styles.playerHome, styles.player1Home]}>
          <View style={styles.homeCircle}>
            <Text style={[styles.homeLabel, { color: COLORS.player1 }]}>🏠</Text>
          </View>
        </View> */}
          {/* <View style={[styles.playerHome, styles.player2Home]}>
          <View style={styles.homeCircle}>
            <Text style={[styles.homeLabel, { color: COLORS.player2 }]}>🏠</Text>
          </View>
        </View> */}

          {/* Center goal */}
          {/* <View style={styles.centerGoal}>
          <View style={styles.goalInner}>
            <Text style={styles.goalText}>🏆</Text>
            <Text style={styles.goalLabel}>META</Text>
          </View>
        </View> */}
        </View>

        {/* Tokens layer - rendered on top */}
        <View style={styles.tokensLayer}>
          {tokens.map(renderToken)}
        </View>
      </View>
      );
}


      const styles = StyleSheet.create({
        container: {
        position: 'relative',
      backgroundColor: '#1F2937', // Mismo color de fondo
      borderRadius: 12,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 6 },
      shadowOpacity: 0.15,
      shadowRadius: 12,
      elevation: 10,
      borderWidth: 0, // Sin borde exterior
  },
      board: {
        flex: 1,
      position: 'relative',
      backgroundColor: 'transparent', // Transparente para que se vea el fondo
  },
      row: {
        flexDirection: 'row',
  },
      cell: {
        borderWidth: 0, // Sin bordes por defecto
      alignItems: 'center',
      justifyContent: 'center',
  },
      trackCell: {
        borderWidth: 0.5, // Bordes solo para celdas de los anillos
      borderColor: 'rgba(0, 0, 0, 0.15)', // Líneas sutiles
  },
      cellMarker: {
        position: 'absolute',
  },
      tokensLayer: {
        position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      pointerEvents: 'box-none',
  },
      tokenWrapper: {
        position: 'absolute',
      alignItems: 'center',
      justifyContent: 'center',
  },
      playerHome: {
        position: 'absolute',
      width: CELL_SIZE * 3.5,
      height: CELL_SIZE * 3.5,
      borderRadius: 16,
      borderWidth: 4,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 4,
      elevation: 6,
  },
      player1Home: {
        bottom: CELL_SIZE * 1.5,
      left: CELL_SIZE * 0.5,
      backgroundColor: 'rgba(59, 130, 246, 0.2)',
      borderColor: COLORS.player1,
  },
      player2Home: {
        top: CELL_SIZE * 1.5,
      right: CELL_SIZE * 0.5,
      backgroundColor: 'rgba(239, 68, 68, 0.2)',
      borderColor: COLORS.player2,
  },
      homeCircle: {
        width: CELL_SIZE * 2,
      height: CELL_SIZE * 2,
      borderRadius: CELL_SIZE,
      backgroundColor: 'rgba(255, 255, 255, 0.8)',
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: 'rgba(255, 255, 255, 0.9)',
  },
      homeLabel: {
        fontSize: CELL_SIZE * 1.2,
      fontWeight: 'bold',
  },
      centerGoal: {
        position: 'absolute',
      top: '50%',
      left: '50%',
      transform: [{translateX: -CELL_SIZE * 1.5 }, {translateY: -CELL_SIZE * 1.5 }],
      width: CELL_SIZE * 3,
      height: CELL_SIZE * 3,
      backgroundColor: '#FCD34D',
      borderRadius: CELL_SIZE * 1.5,
      borderWidth: 5,
      borderColor: '#F59E0B',
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#F59E0B',
      shadowOffset: {width: 0, height: 0 },
      shadowOpacity: 0.5,
      shadowRadius: 8,
      elevation: 8,
  },
      goalInner: {
        alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
  },
      goalText: {
        fontSize: CELL_SIZE * 1.5,
  },
      goalLabel: {
        fontSize: CELL_SIZE * 0.4,
      fontWeight: 'bold',
      color: '#92400E',
      letterSpacing: 1,
  },
});
