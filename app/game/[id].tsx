
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, ScrollView, Platform } from 'react-native';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '@/styles/commonStyles';
import { getLevel, saveProgress, unlockLevel, Level } from '@/utils/storage';
import * as Haptics from 'expo-haptics';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const IS_TABLET = SCREEN_WIDTH >= 768;
const GRID_PADDING = IS_TABLET ? 60 : 32;
const MAX_GRID_SIZE = Math.min(SCREEN_WIDTH - GRID_PADDING * 2, IS_TABLET ? 500 : 360);
const CONTROL_BUTTON_SIZE = IS_TABLET ? 80 : 60;
const CONTROL_GAP = IS_TABLET ? 16 : 12;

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

    if (newX === level.exit_x && newY === level.exit_y) {
      console.log('Level completed! Moves:', newMoveCount);
      handleWin(newMoveCount);
      return;
    }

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
    const loadingMessage = 'Loading level...';
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={[colors.background, colors.backgroundSecondary]}
          style={styles.gradient}
        >
          <SafeAreaView style={styles.safeArea}>
            <Stack.Screen 
              options={{ 
                headerShown: true, 
                title: 'Loading...', 
                headerBackTitle: 'Back',
                headerStyle: { backgroundColor: colors.background },
                headerTintColor: colors.text,
              }} 
            />
            <View style={styles.centered}>
              <Text style={styles.loadingText}>{loadingMessage}</Text>
            </View>
          </SafeAreaView>
        </LinearGradient>
      </View>
    );
  }

  const cellSize = MAX_GRID_SIZE / level.grid_size;
  const movesRemaining = level.max_moves - moveCount;
  const isLowOnMoves = movesRemaining <= 3;
  const movesRemainingText = `${movesRemaining} left`;
  const levelTitle = `Level ${levelId}`;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[colors.background, colors.backgroundSecondary]}
        style={styles.gradient}
      >
        <SafeAreaView style={styles.safeArea} edges={['bottom']}>
          <Stack.Screen 
            options={{ 
              headerShown: true, 
              title: levelTitle, 
              headerBackTitle: 'Back',
              headerStyle: { backgroundColor: colors.background },
              headerTintColor: colors.text,
              headerTitleStyle: {
                fontWeight: '700',
                fontSize: IS_TABLET ? 24 : 20,
              },
            }} 
          />
          
          <ScrollView 
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.header}>
              <View style={styles.statsCard}>
                <Text style={styles.statsLabel}>Moves</Text>
                <Text style={styles.statsValue}>{moveCount}</Text>
                <Text style={[styles.movesRemaining, isLowOnMoves && styles.movesRemainingWarning]}>
                  {movesRemainingText}
                </Text>
              </View>
              
              <View style={styles.statsCard}>
                <Text style={styles.statsLabel}>Optimal</Text>
                <Text style={styles.statsValueSmall}>{level.optimal_moves}</Text>
              </View>
              
              <View style={styles.statsCard}>
                <Text style={styles.statsLabel}>Max</Text>
                <Text style={styles.statsValueSmall}>{level.max_moves}</Text>
              </View>
            </View>

            <View style={styles.gridWrapper}>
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
                          ]}
                        >
                          {isPlayer && (
                            <LinearGradient
                              colors={[colors.primary, colors.primaryDark]}
                              style={styles.cellContent}
                            />
                          )}
                          {isExit && !isPlayer && (
                            <LinearGradient
                              colors={[colors.success, colors.successLight]}
                              style={styles.cellContent}
                            />
                          )}
                          {isObstacle && (
                            <LinearGradient
                              colors={[colors.accent, colors.accentLight]}
                              style={styles.cellContent}
                            />
                          )}
                        </View>
                      );
                    })}
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.controls}>
              <View style={styles.controlRow}>
                <View style={styles.controlSpacer} />
                <TouchableOpacity 
                  style={styles.controlButtonWrapper} 
                  onPress={() => handleMove(0, -1)}
                  activeOpacity={0.7}
                >
                  <LinearGradient
                    colors={[colors.primary, colors.primaryDark]}
                    style={styles.controlButton}
                  >
                    <Text style={styles.controlText}>↑</Text>
                  </LinearGradient>
                </TouchableOpacity>
                <View style={styles.controlSpacer} />
              </View>
              
              <View style={styles.controlRow}>
                <TouchableOpacity 
                  style={styles.controlButtonWrapper} 
                  onPress={() => handleMove(-1, 0)}
                  activeOpacity={0.7}
                >
                  <LinearGradient
                    colors={[colors.primary, colors.primaryDark]}
                    style={styles.controlButton}
                  >
                    <Text style={styles.controlText}>←</Text>
                  </LinearGradient>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.restartButtonWrapper} 
                  onPress={handleRestart}
                  activeOpacity={0.7}
                >
                  <LinearGradient
                    colors={[colors.secondary, colors.secondaryLight]}
                    style={styles.restartButton}
                  >
                    <Text style={styles.restartText}>↻</Text>
                  </LinearGradient>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.controlButtonWrapper} 
                  onPress={() => handleMove(1, 0)}
                  activeOpacity={0.7}
                >
                  <LinearGradient
                    colors={[colors.primary, colors.primaryDark]}
                    style={styles.controlButton}
                  >
                    <Text style={styles.controlText}>→</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
              
              <View style={styles.controlRow}>
                <View style={styles.controlSpacer} />
                <TouchableOpacity 
                  style={styles.controlButtonWrapper} 
                  onPress={() => handleMove(0, 1)}
                  activeOpacity={0.7}
                >
                  <LinearGradient
                    colors={[colors.primary, colors.primaryDark]}
                    style={styles.controlButton}
                  >
                    <Text style={styles.controlText}>↓</Text>
                  </LinearGradient>
                </TouchableOpacity>
                <View style={styles.controlSpacer} />
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  gradient: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    alignItems: 'center',
    paddingTop: IS_TABLET ? 24 : 16,
    paddingBottom: IS_TABLET ? 80 : 60,
    paddingHorizontal: GRID_PADDING,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: IS_TABLET ? 22 : 18,
    color: colors.textSecondary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: MAX_GRID_SIZE,
    marginBottom: IS_TABLET ? 28 : 20,
    gap: IS_TABLET ? 14 : 10,
  },
  statsCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: IS_TABLET ? 18 : 14,
    padding: IS_TABLET ? 16 : 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  statsLabel: {
    fontSize: IS_TABLET ? 13 : 11,
    color: colors.textSecondary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  statsValue: {
    fontSize: IS_TABLET ? 34 : 28,
    fontWeight: '800',
    color: colors.text,
  },
  statsValueSmall: {
    fontSize: IS_TABLET ? 26 : 22,
    fontWeight: '800',
    color: colors.text,
  },
  movesRemaining: {
    fontSize: IS_TABLET ? 13 : 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  movesRemainingWarning: {
    color: colors.error,
    fontWeight: '700',
  },
  gridWrapper: {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
    marginBottom: IS_TABLET ? 48 : 36,
  },
  gridContainer: {
    backgroundColor: colors.gridBackground,
    borderRadius: IS_TABLET ? 24 : 20,
    padding: IS_TABLET ? 10 : 8,
    borderWidth: 2,
    borderColor: colors.border,
  },
  gridRow: {
    flexDirection: 'row',
  },
  cell: {
    backgroundColor: colors.grid,
    margin: IS_TABLET ? 3 : 2,
    borderRadius: IS_TABLET ? 8 : 6,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  cellContent: {
    width: '100%',
    height: '100%',
    borderRadius: IS_TABLET ? 8 : 6,
  },
  controls: {
    gap: CONTROL_GAP,
    paddingBottom: IS_TABLET ? 40 : 20,
  },
  controlRow: {
    flexDirection: 'row',
    gap: CONTROL_GAP,
    justifyContent: 'center',
  },
  controlButtonWrapper: {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  controlButton: {
    width: CONTROL_BUTTON_SIZE,
    height: CONTROL_BUTTON_SIZE,
    borderRadius: IS_TABLET ? 18 : 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.primaryLight,
  },
  controlText: {
    fontSize: IS_TABLET ? 38 : 30,
    color: colors.text,
    fontWeight: '700',
    textShadowColor: 'rgba(255, 255, 255, 0.3)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  restartButtonWrapper: {
    shadowColor: colors.secondary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  restartButton: {
    width: CONTROL_BUTTON_SIZE,
    height: CONTROL_BUTTON_SIZE,
    borderRadius: IS_TABLET ? 18 : 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.secondaryLight,
  },
  restartText: {
    fontSize: IS_TABLET ? 38 : 30,
    color: colors.text,
    fontWeight: '700',
  },
  controlSpacer: {
    width: CONTROL_BUTTON_SIZE,
  },
});
