
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/styles/commonStyles';
import { getLevels, getProgress, Level, Progress } from '@/utils/storage';
import * as Haptics from 'expo-haptics';

export default function LevelsScreen() {
  const router = useRouter();
  const [levels, setLevels] = useState<Level[]>([]);
  const [progressMap, setProgressMap] = useState<Map<number, Progress>>(new Map());

  useEffect(() => {
    console.log('Levels screen loaded');
    loadData();
  }, []);

  const loadData = async () => {
    console.log('Loading levels and progress data');
    const levelsData = await getLevels();
    setLevels(levelsData);
    
    const progressData = new Map<number, Progress>();
    for (const level of levelsData) {
      const progress = await getProgress(level.level_id);
      if (progress) {
        progressData.set(level.level_id, progress);
      }
    }
    setProgressMap(progressData);
    console.log('Loaded levels:', levelsData.length);
  };

  const handleLevelPress = (level: Level) => {
    if (!level.unlocked) {
      console.log('Level is locked:', level.level_id);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }
    console.log('User tapped level:', level.level_id);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/game/${level.level_id}`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: true, title: 'Levels', headerBackTitle: 'Back' }} />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {levels.map((level) => {
          const progress = progressMap.get(level.level_id);
          const isCompleted = progress?.completed || false;
          const bestMoves = progress?.best_moves;
          
          return (
            <TouchableOpacity
              key={level.level_id}
              style={[
                styles.levelCard,
                !level.unlocked && styles.levelCardLocked,
                isCompleted && styles.levelCardCompleted,
              ]}
              onPress={() => handleLevelPress(level)}
              disabled={!level.unlocked}
            >
              <View style={styles.levelHeader}>
                <Text style={[styles.levelNumber, !level.unlocked && styles.textLocked]}>
                  Level {level.level_id}
                </Text>
                {isCompleted && (
                  <View style={styles.completedBadge}>
                    <Text style={styles.completedText}>✓</Text>
                  </View>
                )}
              </View>
              
              <View style={styles.levelInfo}>
                <Text style={[styles.gridSize, !level.unlocked && styles.textLocked]}>
                  {level.grid_size}×{level.grid_size} Grid
                </Text>
                {bestMoves !== null && bestMoves !== undefined && (
                  <Text style={styles.bestMoves}>
                    Best: {bestMoves} moves
                  </Text>
                )}
              </View>
              
              {!level.unlocked && (
                <Text style={styles.lockedText}>🔒 Locked</Text>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: 20,
    gap: 12,
  },
  levelCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  levelCardLocked: {
    opacity: 0.5,
  },
  levelCardCompleted: {
    borderWidth: 2,
    borderColor: colors.highlight,
  },
  levelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  levelNumber: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
  },
  completedBadge: {
    backgroundColor: colors.highlight,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  completedText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  levelInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  gridSize: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  bestMoves: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
  lockedText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 8,
  },
  textLocked: {
    color: colors.textSecondary,
  },
});
