
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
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
    <View style={styles.container}>
      <LinearGradient
        colors={[colors.background, colors.backgroundSecondary]}
        style={styles.gradient}
      >
        <SafeAreaView style={styles.safeArea}>
          <Stack.Screen 
            options={{ 
              headerShown: true, 
              title: 'Levels', 
              headerBackTitle: 'Back',
              headerStyle: {
                backgroundColor: colors.background,
              },
              headerTintColor: colors.text,
              headerTitleStyle: {
                fontWeight: '700',
                fontSize: 20,
              },
            }} 
          />
          <ScrollView 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {levels.map((level) => {
              const progress = progressMap.get(level.level_id);
              const isCompleted = progress?.completed || false;
              const bestMoves = progress?.best_moves;
              const isPerfect = bestMoves === level.optimal_moves;
              const gridSizeText = `${level.grid_size}×${level.grid_size} Grid`;
              const bestMovesLabelText = 'Best:';
              const completedIcon = isPerfect ? '★' : '✓';
              const lockedIcon = '🔒';
              
              return (
                <TouchableOpacity
                  key={level.level_id}
                  style={styles.levelCardWrapper}
                  onPress={() => handleLevelPress(level)}
                  disabled={!level.unlocked}
                  activeOpacity={0.8}
                >
                  <View
                    style={[
                      styles.levelCard,
                      !level.unlocked && styles.levelCardLocked,
                    ]}
                  >
                    {isCompleted && (
                      <LinearGradient
                        colors={isPerfect ? [colors.secondary, colors.secondaryLight] : [colors.success, colors.successLight]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.completedBorder}
                      />
                    )}
                    
                    <View style={styles.levelHeader}>
                      <View style={styles.levelNumberContainer}>
                        <Text style={[styles.levelNumber, !level.unlocked && styles.textLocked]}>
                          {level.level_id}
                        </Text>
                      </View>
                      
                      {isCompleted && (
                        <View style={styles.completedBadgeContainer}>
                          <LinearGradient
                            colors={isPerfect ? [colors.secondary, colors.secondaryLight] : [colors.success, colors.successLight]}
                            style={styles.completedBadge}
                          >
                            <Text style={styles.completedText}>{completedIcon}</Text>
                          </LinearGradient>
                        </View>
                      )}
                      
                      {!level.unlocked && (
                        <View style={styles.lockedBadge}>
                          <Text style={styles.lockedIcon}>{lockedIcon}</Text>
                        </View>
                      )}
                    </View>
                    
                    <View style={styles.levelInfo}>
                      <Text style={[styles.gridSize, !level.unlocked && styles.textLocked]}>
                        {gridSizeText}
                      </Text>
                      {bestMoves !== null && bestMoves !== undefined && (
                        <View style={styles.bestMovesContainer}>
                          <Text style={styles.bestMovesLabel}>{bestMovesLabelText}</Text>
                          <Text style={[styles.bestMoves, isPerfect && styles.perfectMoves]}>
                            {bestMoves}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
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
  scrollContent: {
    padding: 20,
    gap: 16,
    paddingBottom: 40,
  },
  levelCardWrapper: {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 5,
  },
  levelCard: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: colors.border,
    position: 'relative',
    overflow: 'hidden',
  },
  levelCardLocked: {
    opacity: 0.4,
  },
  completedBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
  },
  levelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  levelNumberContainer: {
    backgroundColor: colors.backgroundSecondary,
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.primary,
  },
  levelNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
  },
  completedBadgeContainer: {
    shadowColor: colors.success,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
  completedBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  completedText: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
  },
  lockedBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lockedIcon: {
    fontSize: 18,
  },
  levelInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  gridSize: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  bestMovesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.backgroundSecondary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  bestMovesLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  bestMoves: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: '700',
  },
  perfectMoves: {
    color: colors.secondary,
  },
  textLocked: {
    color: colors.textTertiary,
  },
});
