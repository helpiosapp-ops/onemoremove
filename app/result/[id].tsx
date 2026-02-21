
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '@/styles/commonStyles';
import { getLevel, getProgress, Level } from '@/utils/storage';
import * as Haptics from 'expo-haptics';

export default function ResultScreen() {
  const router = useRouter();
  const { id, moves, status } = useLocalSearchParams();
  const levelId = parseInt(id as string, 10);
  const moveCount = parseInt(moves as string, 10);
  const resultStatus = (status as string) || 'win';

  const [level, setLevel] = useState<Level | null>(null);
  const [bestMoves, setBestMoves] = useState<number | null>(null);

  useEffect(() => {
    console.log('Result screen loaded - Level:', levelId, 'Moves:', moveCount, 'Status:', resultStatus);
    loadData();
  }, [levelId]);

  const loadData = async () => {
    const levelData = await getLevel(levelId);
    setLevel(levelData);
    
    const progress = await getProgress(levelId);
    if (progress) {
      setBestMoves(progress.best_moves);
    }
    console.log('Result data loaded');
  };

  const handleNextLevel = () => {
    console.log('User tapped Next Level button');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/game/${levelId + 1}`);
  };

  const handleTryAgain = () => {
    console.log('User tapped Try Again button');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/game/${levelId}`);
  };

  const handleBackToLevels = () => {
    console.log('User tapped Back to Levels button');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/levels');
  };

  const handleGoHome = () => {
    console.log('User tapped Home button');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/');
  };

  if (!level) {
    const loadingMessage = 'Loading...';
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={[colors.background, colors.backgroundSecondary]}
          style={styles.gradient}
        >
          <SafeAreaView style={styles.safeArea}>
            <Stack.Screen options={{ headerShown: false }} />
            <View style={styles.centered}>
              <Text style={styles.loadingText}>{loadingMessage}</Text>
            </View>
          </SafeAreaView>
        </LinearGradient>
      </View>
    );
  }

  const isWin = resultStatus === 'win';
  const isPerfect = moveCount === level.optimal_moves;
  const isNewBest = bestMoves === null || moveCount < bestMoves;

  const resultTitle = isWin ? (isPerfect ? 'Perfect!' : 'Completed!') : 'Out of Moves!';
  const resultMessage = isWin ? (isPerfect ? 'You found the optimal solution!' : 'Great job!') : 'Try to find a more efficient path!';
  
  const movesFromOptimal = moveCount - level.optimal_moves;
  const movesAwayText = movesFromOptimal === 1 
    ? 'You were only 1 move away from optimal!' 
    : `You were only ${movesFromOptimal} moves away from optimal!`;
  const showMovesAway = !isWin;

  const newBestBadgeText = '🏆 New Best!';
  const nextLevelButtonText = 'Next Level';
  const tryAgainButtonText = 'Try Again';
  const homeButtonText = 'Home';
  const backToLevelsButtonText = 'Back to Levels';
  const yourMovesLabel = 'Your Moves';
  const optimalLabel = 'Optimal';
  const maxAllowedLabel = 'Max Allowed';
  const statLabelText = isWin ? optimalLabel : maxAllowedLabel;
  const statValueText = isWin ? level.optimal_moves : level.max_moves;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[colors.background, colors.backgroundSecondary]}
        style={styles.gradient}
      >
        <SafeAreaView style={styles.safeArea}>
          <Stack.Screen options={{ headerShown: false }} />
          
          <View style={styles.content}>
            <View style={styles.resultCardWrapper}>
              <View style={styles.resultCard}>
                {isWin && (
                  <LinearGradient
                    colors={isPerfect ? [colors.secondary, colors.secondaryLight] : [colors.success, colors.successLight]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.resultBorder}
                  />
                )}
                
                <Text style={[styles.resultTitle, !isWin && styles.loseTitleText]}>{resultTitle}</Text>
                
                <View style={styles.statsContainer}>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>{yourMovesLabel}</Text>
                    <LinearGradient
                      colors={isWin ? [colors.primary, colors.primaryDark] : [colors.error, '#DC2626']}
                      style={styles.statValueContainer}
                    >
                      <Text style={styles.statValue}>{moveCount}</Text>
                    </LinearGradient>
                  </View>
                  
                  <View style={styles.statDivider} />
                  
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>{statLabelText}</Text>
                    <View style={styles.statValueContainerSecondary}>
                      <Text style={styles.statValueSecondary}>{statValueText}</Text>
                    </View>
                  </View>
                </View>
                
                <Text style={styles.resultMessage}>{resultMessage}</Text>
                
                {showMovesAway && (
                  <View style={styles.movesAwayContainer}>
                    <Text style={styles.movesAwayText}>{movesAwayText}</Text>
                  </View>
                )}
                
                {isWin && isNewBest && (
                  <LinearGradient
                    colors={[colors.secondary, colors.secondaryLight]}
                    style={styles.newBestBadge}
                  >
                    <Text style={styles.newBestText}>{newBestBadgeText}</Text>
                  </LinearGradient>
                )}
              </View>
            </View>

            <View style={styles.buttonContainer}>
              {isWin && (
                <TouchableOpacity 
                  style={styles.buttonWrapper}
                  onPress={handleNextLevel}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={[colors.primary, colors.primaryDark]}
                    style={styles.button}
                  >
                    <Text style={styles.buttonText}>{nextLevelButtonText}</Text>
                  </LinearGradient>
                </TouchableOpacity>
              )}
              
              <TouchableOpacity 
                style={styles.buttonWrapper}
                onPress={handleTryAgain}
                activeOpacity={0.8}
              >
                <View style={styles.secondaryButton}>
                  <Text style={styles.secondaryButtonText}>{tryAgainButtonText}</Text>
                </View>
              </TouchableOpacity>
              
              {!isWin && (
                <TouchableOpacity 
                  style={styles.buttonWrapper}
                  onPress={handleGoHome}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={[colors.secondary, colors.secondaryLight]}
                    style={styles.button}
                  >
                    <Text style={styles.buttonText}>{homeButtonText}</Text>
                  </LinearGradient>
                </TouchableOpacity>
              )}
              
              <TouchableOpacity 
                style={styles.tertiaryButtonWrapper}
                onPress={handleBackToLevels}
                activeOpacity={0.8}
              >
                <View style={styles.tertiaryButton}>
                  <Text style={styles.tertiaryButtonText}>{backToLevelsButtonText}</Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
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
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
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
  resultCardWrapper: {
    width: '100%',
    marginBottom: 40,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 12,
  },
  resultCard: {
    backgroundColor: colors.card,
    borderRadius: 24,
    padding: 32,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    position: 'relative',
    overflow: 'hidden',
  },
  resultBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 6,
  },
  resultTitle: {
    fontSize: 40,
    fontWeight: '900',
    color: colors.text,
    marginBottom: 24,
    letterSpacing: 1,
  },
  loseTitleText: {
    color: colors.error,
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    width: '100%',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  statValueContainer: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 16,
    minWidth: 80,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 48,
    fontWeight: '900',
    color: colors.text,
  },
  statValueContainerSecondary: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 16,
    minWidth: 80,
    alignItems: 'center',
    backgroundColor: colors.backgroundSecondary,
  },
  statValueSecondary: {
    fontSize: 48,
    fontWeight: '900',
    color: colors.textSecondary,
  },
  statDivider: {
    width: 2,
    height: 80,
    backgroundColor: colors.border,
    marginHorizontal: 16,
  },
  resultMessage: {
    fontSize: 18,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '500',
  },
  movesAwayContainer: {
    backgroundColor: colors.backgroundSecondary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: colors.error,
  },
  movesAwayText: {
    fontSize: 16,
    color: colors.error,
    textAlign: 'center',
    fontWeight: '700',
  },
  newBestBadge: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
    marginTop: 16,
  },
  newBestText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  buttonContainer: {
    width: '100%',
    gap: 12,
  },
  buttonWrapper: {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  button: {
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
  },
  buttonText: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  secondaryButton: {
    backgroundColor: colors.card,
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.primary,
  },
  secondaryButtonText: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  tertiaryButtonWrapper: {
    shadowOpacity: 0,
    elevation: 0,
  },
  tertiaryButton: {
    backgroundColor: 'transparent',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
  },
  tertiaryButtonText: {
    color: colors.textSecondary,
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
});
