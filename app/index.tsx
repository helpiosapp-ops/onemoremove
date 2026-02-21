
import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '@/styles/commonStyles';
import { initializeLevels, getFirstUncompletedLevel } from '@/utils/storage';
import * as Haptics from 'expo-haptics';

export default function HomeScreen() {
  const router = useRouter();

  useEffect(() => {
    console.log('Home screen loaded - Initializing game data');
    initializeLevels();
  }, []);

  const handleStart = async () => {
    console.log('User tapped Start button');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const levelId = await getFirstUncompletedLevel();
    console.log('Navigating to level:', levelId);
    router.push(`/game/${levelId}`);
  };

  const handleLevels = () => {
    console.log('User tapped Levels button');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/levels');
  };

  const titleLine1 = 'ONE MORE';
  const titleLine2 = 'MOVE';
  const subtitleText = 'A Premium Puzzle Experience';
  const startButtonText = 'Start Game';
  const levelsButtonText = 'View Levels';

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[colors.background, colors.backgroundSecondary, colors.background]}
        style={styles.gradient}
      >
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.content}>
            <View style={styles.titleContainer}>
              <Text style={styles.titleLine}>{titleLine1}</Text>
              <LinearGradient
                colors={[colors.primary, colors.accent]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.titleGradientWrapper}
              >
                <Text style={styles.titleLineGradient}>{titleLine2}</Text>
              </LinearGradient>
              <Text style={styles.subtitle}>{subtitleText}</Text>
            </View>
            
            <View style={styles.buttonContainer}>
              <TouchableOpacity 
                style={styles.buttonWrapper}
                onPress={handleStart}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={[colors.primary, colors.primaryDark]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.button}
                >
                  <Text style={styles.buttonText}>{startButtonText}</Text>
                </LinearGradient>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.buttonWrapper, styles.secondaryButtonWrapper]} 
                onPress={handleLevels}
                activeOpacity={0.8}
              >
                <View style={styles.secondaryButton}>
                  <Text style={styles.secondaryButtonText}>{levelsButtonText}</Text>
                </View>
              </TouchableOpacity>
            </View>

            <View style={styles.decorativeElements}>
              <View style={[styles.decorativeCircle, styles.decorativeCircle1]} />
              <View style={[styles.decorativeCircle, styles.decorativeCircle2]} />
              <View style={[styles.decorativeCircle, styles.decorativeCircle3]} />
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
  titleContainer: {
    alignItems: 'center',
    marginBottom: 80,
  },
  titleLine: {
    fontSize: 52,
    fontWeight: '900',
    color: colors.text,
    letterSpacing: 2,
    textAlign: 'center',
    textShadowColor: colors.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  titleGradientWrapper: {
    borderRadius: 8,
    paddingHorizontal: 8,
  },
  titleLineGradient: {
    fontSize: 52,
    fontWeight: '900',
    color: colors.text,
    letterSpacing: 2,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.textSecondary,
    letterSpacing: 1,
    marginTop: 16,
    textTransform: 'uppercase',
  },
  buttonContainer: {
    width: '100%',
    gap: 16,
  },
  buttonWrapper: {
    width: '100%',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  button: {
    paddingVertical: 20,
    borderRadius: 16,
    alignItems: 'center',
  },
  buttonText: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 1,
  },
  secondaryButtonWrapper: {
    shadowColor: colors.accent,
    shadowOpacity: 0.2,
  },
  secondaryButton: {
    backgroundColor: colors.card,
    paddingVertical: 20,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.primary,
  },
  secondaryButtonText: {
    color: colors.primary,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 1,
  },
  decorativeElements: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    zIndex: -1,
  },
  decorativeCircle: {
    position: 'absolute',
    borderRadius: 9999,
    opacity: 0.1,
  },
  decorativeCircle1: {
    width: 300,
    height: 300,
    backgroundColor: colors.primary,
    top: -100,
    right: -100,
  },
  decorativeCircle2: {
    width: 200,
    height: 200,
    backgroundColor: colors.accent,
    bottom: 100,
    left: -50,
  },
  decorativeCircle3: {
    width: 150,
    height: 150,
    backgroundColor: colors.secondary,
    top: '40%',
    right: -75,
  },
});
