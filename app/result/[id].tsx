
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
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
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.centered}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const isWin = resultStatus === 'win';
  const isPerfect = moveCount === level.optimal_moves;
  const isNewBest = bestMoves === null || moveCount < bestMoves;

  let resultTitle = '';
  let resultMessage = '';
  let movesAwayText = '';

  if (isWin) {
    resultTitle = isPerfect ? 'Perfect!' : 'Completed!';
    resultMessage = isPerfect ? 'You found the optimal solution!' : 'Great job!';
  } else {
    resultTitle = 'Out of Moves!';
    const movesFromOptimal = moveCount - level.optimal_moves;
    if (movesFromOptimal === 1) {
      movesAwayText = 'You were only 1 move away from optimal!';
    } else {
      movesAwayText = `You were only ${movesFromOptimal} moves away from optimal!`;
    }
    resultMessage = 'Try to find a more efficient path!';
  }

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <View style={styles.content}>
        <View style={styles.resultCard}>
          <Text style={[styles.resultTitle, !isWin && styles.loseTitle]}>{resultTitle}</Text>
          
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Your Moves</Text>
              <Text style={[styles.statValue, !isWin && styles.loseValue]}>{moveCount}</Text>
            </View>
            
            <View style={styles.statDivider} />
            
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>{isWin ? 'Optimal' : 'Max Allowed'}</Text>
              <Text style={styles.statValue}>{isWin ? level.optimal_moves : level.max_moves}</Text>
            </View>
          </View>
          
          <Text style={styles.resultMessage}>{resultMessage}</Text>
          
          {!isWin && movesAwayText !== '' && (
            <Text style={styles.movesAwayText}>{movesAwayText}</Text>
          )}
          
          {isWin && isNewBest && (
            <View style={styles.newBestBadge}>
              <Text style={styles.newBestText}>🏆 New Best!</Text>
            </View>
          )}
        </View>

        <View style={styles.buttonContainer}>
          {isWin && (
            <TouchableOpacity style={styles.button} onPress={handleNextLevel}>
              <Text style={styles.buttonText}>Next Level</Text>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity style={[styles.button, styles.secondaryButton]} onPress={handleTryAgain}>
            <Text style={[styles.buttonText, styles.secondaryButtonText]}>Try Again</Text>
          </TouchableOpacity>
          
          {!isWin && (
            <TouchableOpacity style={[styles.button, styles.homeButton]} onPress={handleGoHome}>
              <Text style={[styles.buttonText, styles.homeButtonText]}>Home</Text>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity style={[styles.button, styles.tertiaryButton]} onPress={handleBackToLevels}>
            <Text style={[styles.buttonText, styles.tertiaryButtonText]}>Back to Levels</Text>
          </TouchableOpacity>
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
  resultCard: {
    backgroundColor: colors.card,
    borderRadius: 24,
    padding: 32,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
    marginBottom: 40,
  },
  resultTitle: {
    fontSize: 36,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 24,
  },
  loseTitle: {
    color: '#FF3B30',
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 48,
    fontWeight: '700',
    color: colors.primary,
  },
  loseValue: {
    color: '#FF3B30',
  },
  statDivider: {
    width: 1,
    height: 60,
    backgroundColor: colors.grid,
    marginHorizontal: 20,
  },
  resultMessage: {
    fontSize: 18,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
  },
  movesAwayText: {
    fontSize: 16,
    color: '#FF3B30',
    textAlign: 'center',
    marginTop: 12,
    fontWeight: '600',
  },
  newBestBadge: {
    backgroundColor: colors.highlight,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 16,
  },
  newBestText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  buttonContainer: {
    width: '100%',
    gap: 12,
  },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: colors.primary,
    shadowOpacity: 0,
    elevation: 0,
  },
  secondaryButtonText: {
    color: colors.primary,
  },
  homeButton: {
    backgroundColor: colors.accent,
  },
  homeButtonText: {
    color: '#FFFFFF',
  },
  tertiaryButton: {
    backgroundColor: 'transparent',
    shadowOpacity: 0,
    elevation: 0,
  },
  tertiaryButtonText: {
    color: colors.textSecondary,
  },
});
