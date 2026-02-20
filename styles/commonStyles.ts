
import { StyleSheet } from 'react-native';

// One More Move - Minimalist Puzzle Game Theme
export const colors = {
  // Light, clean minimalist palette
  background: '#F5F5F7',
  card: '#FFFFFF',
  text: '#1D1D1F',
  textSecondary: '#86868B',
  primary: '#007AFF',
  secondary: '#5856D6',
  accent: '#FF9500',
  highlight: '#34C759',
  
  // Game-specific colors
  player: '#007AFF',
  exit: '#34C759',
  obstacle: '#FF3B30',
  grid: '#E5E5EA',
  gridBackground: '#FFFFFF',
};

export const commonStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  button: {
    backgroundColor: colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '600',
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
});
