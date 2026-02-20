
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/styles/commonStyles';
import { getLevel, saveProgress, unlockLevel, Level } from '@/utils/storage';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');
const GRID_PADDING = 40;
const MAX_GRID_SIZE = width - GRID_PADDING * 2;

interface Obstacle {
  x: number;
  y: number;
}

export default function GameScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const levelId = parseInt(id as string, 10);

  const [level, setLevel] = useState<Level | null>(null);
  const [playerX, setPlayerX] = useState(0);
  const [playerY, setPlayerY] = useState(0);
  const [moveCount, setMoveCount] = useState(0);
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);

  useEffect(() => {
    console.log('Game screen loaded for level:', levelId);
    loadLevel();
  }, [levelId]);

  const loadLevel = async () => {
    console.log('Loading level data:', levelId);
    const levelData = await getLevel(levelId);
    if (levelData) {
      setLevel(levelData);
      setPlayerX(levelData.start_x);
      setPlayerY(levelData.start_y);
      setMoveCount(0);
      const obstaclesData = JSON.parse(levelData.obstacles);
      setObstacles(obstaclesData);
      console.log('Level loaded:', levelData);
    }
  };

  const handleMove = (dx: number, dy: number) => {
    if (!level) return;

    const newX = playerX + dx;
    const newY = playerY + dy;

    console.log('Move attempt:', { from: { x: playerX, y: playerY }, to: { x: newX, y: newY } });

    if (newX < 0 || newX >= level.grid_size || newY < 0 || newY >= level.grid_size) {
      console.log('Move blocked: out of bounds');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }

    const isObstacle = obstacles.some(obs => obs.x === newX && obs.y === newY);
    if (isObstacle) {
      console.log('Move blocked: obstacle');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }

    console.log('Move successful');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPlayerX(newX);
    setPlayerY(newY);
    const newMoveCount = moveCount + 1;
    setMoveCount(newMoveCount);

    // Check win condition
    if (newX === level.exit_x && newY === level.exit_y) {
      console.log('Level completed! Moves:', newMoveCount);
      handleWin(newMoveCount);
      return;
    }

    // Check lose condition (exceeded max moves)
    if (newMoveCount >= level.max_moves) {
      console.log('Level failed! Exceeded max moves:', level.max_moves);
      handleLose(newMoveCount);
      return;
    }
  };

  const handleWin = async (moves: number) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await saveProgress(levelId, moves, true);
    await unlockLevel(levelId + 1);
    console.log('Progress saved, navigating to result screen');
    router.push(`/result/${levelId}?moves=${moves}&status=win`);
  };

  const handleLose = async (moves: number) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    console.log('Navigating to result screen with lose status');
    router.push(`/result/${levelId}?moves=${moves}&status=lose`);
  };

  const handleRestart = () => {
    console.log('User tapped Restart button');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (level) {
      setPlayerX(level.start_x);
      setPlayerY(level.start_y);
      setMoveCount(0);
      console.log('Level restarted');
    }
  };

  if (!level) {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ headerShown: true, title: 'Loading...', headerBackTitle: 'Back' }} />
        <View style={styles.centered}>
          <Text style={styles.loadingText}>Loading level...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const cellSize = MAX_GRID_SIZE / level.grid_size;
  const movesRemaining = level.max_moves - moveCount;
  const isLowOnMoves = movesRemaining <= 3;

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: true, title: `Level ${levelId}`, headerBackTitle: 'Back' }} />
      
      <View style={styles.content}>
        <View style={styles.header}>
          <View>
            <Text style={styles.moveCounter}>Moves: {moveCount}</Text>
            <Text style={[styles.movesRemaining, isLowOnMoves && styles.movesRemainingWarning]}>
              {movesRemaining} left
            </Text>
          </View>
          <View style={styles.optimalContainer}>
            <Text style={styles.optimal}>Optimal: {level.optimal_moves}</Text>
            <Text style={styles.maxMoves}>Max: {level.max_moves}</Text>
          </View>
        </View>

        <View style={[styles.gridContainer, { width: MAX_GRID_SIZE, height: MAX_GRID_SIZE }]}>
          {Array.from({ length: level.grid_size }).map((_, row) => (
            <View key={row} style={styles.gridRow}>
              {Array.from({ length: level.grid_size }).map((_, col) => {
                const isPlayer = playerX === col && playerY === row;
                const isExit = level.exit_x === col && level.exit_y === row;
                const isObstacle = obstacles.some(obs => obs.x === col && obs.y === row);

                return (
                  <View
                    key={`${row}-${col}`}
                    style={[
                      styles.cell,
                      { width: cellSize, height: cellSize },
                      isPlayer && styles.playerCell,
                      isExit && styles.exitCell,
                      isObstacle && styles.obstacleCell,
                    ]}
                  />
                );
              })}
            </View>
          ))}
        </View>

        <View style={styles.controls}>
          <View style={styles.controlRow}>
            <View style={styles.controlSpacer} />
            <TouchableOpacity style={styles.controlButton} onPress={() => handleMove(0, -1)}>
              <Text style={styles.controlText}>↑</Text>
            </TouchableOpacity>
            <View style={styles.controlSpacer} />
          </View>
          
          <View style={styles.controlRow}>
            <TouchableOpacity style={styles.controlButton} onPress={() => handleMove(-1, 0)}>
              <Text style={styles.controlText}>←</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.restartButton} onPress={handleRestart}>
              <Text style={styles.restartText}>↻</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.controlButton} onPress={() => handleMove(1, 0)}>
              <Text style={styles.controlText}>→</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.controlRow}>
            <View style={styles.controlSpacer} />
            <TouchableOpacity style={styles.controlButton} onPress={() => handleMove(0, 1)}>
              <Text style={styles.controlText}>↓</Text>
            </TouchableOpacity>
            <View style={styles.controlSpacer} />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 20,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
    color: colors.textSecondary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: MAX_GRID_SIZE,
    marginBottom: 20,
  },
  moveCounter: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  movesRemaining: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 2,
  },
  movesRemainingWarning: {
    color: '#FF3B30',
    fontWeight: '600',
  },
  optimalContainer: {
    alignItems: 'flex-end',
  },
  optimal: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  maxMoves: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 2,
  },
  gridContainer: {
    backgroundColor: colors.gridBackground,
    borderRadius: 16,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  gridRow: {
    flexDirection: 'row',
  },
  cell: {
    backgroundColor: colors.grid,
    margin: 2,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playerCell: {
    backgroundColor: colors.player,
  },
  exitCell: {
    backgroundColor: colors.highlight,
  },
  obstacleCell: {
    backgroundColor: colors.obstacle,
  },
  controls: {
    marginTop: 40,
    gap: 12,
  },
  controlRow: {
    flexDirection: 'row',
    gap: 12,
  },
  controlButton: {
    width: 70,
    height: 70,
    backgroundColor: colors.card,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  controlText: {
    fontSize: 32,
    color: colors.primary,
  },
  restartButton: {
    width: 70,
    height: 70,
    backgroundColor: colors.accent,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  restartText: {
    fontSize: 32,
    color: '#FFFFFF',
  },
  controlSpacer: {
    width: 70,
  },
});
