import { Platform } from 'react-native';

export const colors = {
  primary: '#A85A43',        // terracotta
  primaryDark: '#8C4632',
  secondary: '#1E3F33',      // deep forest green
  secondaryLight: '#2A5746',
  accent: '#DAA520',         // turmeric gold
  accentSoft: '#F2E2B8',
  background: '#FAF8F5',     // warm ivory
  surface: '#FFFFFF',
  surfaceSoft: '#F4EFE8',
  text: '#1A1918',
  textMuted: '#756F6B',
  textOnDark: '#FFFFFF',
  border: '#E8E1D9',
  borderSoft: '#F0E9DF',
  status: {
    confirmed: '#1E3F33',
    confirmedBg: '#E1ECE6',
    pending: '#B7841A',
    pendingBg: '#FBF1D7',
    completed: '#8C7448',
    completedBg: '#F0E9DA',
  },
  overlay: 'rgba(26, 25, 24, 0.45)',
  shadow: 'rgba(168, 90, 67, 0.18)',
};

export const fonts = {
  // System serif works on both platforms; warm + premium without needing font files
  serif: Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia' }),
  serifBold: Platform.select({ ios: 'Georgia-Bold', android: 'serif', default: 'Georgia' }),
  sans: Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' }),
  sansMedium: Platform.select({ ios: 'System', android: 'sans-serif-medium', default: 'System' }),
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radii = {
  sm: 8,
  md: 12,
  card: 16,
  lg: 20,
  pill: 9999,
};

export const shadows = {
  card: {
    shadowColor: '#A85A43',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.10,
    shadowRadius: 16,
    elevation: 4,
  },
  soft: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
};
