
import { StyleSheet } from 'react-native';

// One More Move - Premium Aesthetic Theme
// Sophisticated color palette with deep purples, golds, and rich tones
export const colors = {
  // Premium dark palette with rich accents
  background: '#0A0A0F',
  backgroundSecondary: '#13131A',
  card: '#1A1A24',
  cardElevated: '#22222E',
  text: '#FFFFFF',
  textSecondary: '#A8A8B8',
  textTertiary: '#6B6B7B',
  
  // Luxurious accent colors
  primary: '#8B5CF6',        // Rich purple
  primaryLight: '#A78BFA',   // Light purple
  primaryDark: '#6D28D9',    // Deep purple
  
  secondary: '#F59E0B',      // Warm gold
  secondaryLight: '#FBBF24', // Light gold
  
  accent: '#EC4899',         // Vibrant pink
  accentLight: '#F472B6',    // Light pink
  
  success: '#10B981',        // Emerald green
  successLight: '#34D399',   // Light emerald
  
  warning: '#F59E0B',        // Amber
  error: '#EF4444',          // Red
  
  // Game-specific colors with premium feel
  player: '#8B5CF6',         // Rich purple
  exit: '#10B981',           // Emerald
  obstacle: '#EC4899',       // Vibrant pink
  grid: '#2A2A38',           // Dark grid lines
  gridBackground: '#1A1A24', // Dark grid background
  
  // Gradient colors for premium effects
  gradientStart: '#8B5CF6',
  gradientEnd: '#EC4899',
  
  // Border and divider colors
  border: '#2A2A38',
  divider: '#2A2A38',
  
  // Overlay colors
  overlay: 'rgba(10, 10, 15, 0.8)',
  overlayLight: 'rgba(10, 10, 15, 0.6)',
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
    fontWeight: '800',
    color: colors.text,
    letterSpacing: 1,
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
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
