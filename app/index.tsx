
import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, commonStyles } from '@/styles/commonStyles';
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

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>ONE MORE</Text>
        <Text style={styles.title}>MOVE</Text>
        
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.button} onPress={handleStart}>
            <Text style={styles.buttonText}>Start</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.button, styles.secondaryButton]} onPress={handleLevels}>
            <Text style={[styles.buttonText, styles.secondaryButtonText]}>Levels</Text>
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
  title: {
    fontSize: 48,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -1,
    textAlign: 'center',
  },
  buttonContainer: {
    marginTop: 80,
    width: '100%',
    gap: 16,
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
    fontSize: 20,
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
});
