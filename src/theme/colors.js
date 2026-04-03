// src/theme/colors.js
export const colors = {
  background: '#0A0C10',
  surface: '#13161E',
  surfaceElevated: '#1A1F2E',
  border: '#252A3A',

  gold: '#C8992A',
  goldLight: '#F5D97E',
  goldDark: '#8B6514',
  goldGradient: ['#C8992A', '#F5D97E', '#C8992A'],

  silver: '#9CA3AF',
  silverLight: '#E5E7EB',
  platinum: '#7DD3FC',
  platinumLight: '#BAE6FD',
  palladium: '#C084FC',
  palladiumLight: '#E9D5FF',

  text: '#F1F5F9',
  textSecondary: '#94A3B8',
  textMuted: '#4B5563',

  success: '#22C55E',
  error: '#EF4444',
  warning: '#F97316',

  white: '#FFFFFF',
  black: '#000000',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

export const typography = {
  h1: { fontSize: 28, fontWeight: '700', letterSpacing: -0.5 },
  h2: { fontSize: 22, fontWeight: '700', letterSpacing: -0.3 },
  h3: { fontSize: 18, fontWeight: '600' },
  body: { fontSize: 15, fontWeight: '400' },
  caption: { fontSize: 12, fontWeight: '400' },
  label: { fontSize: 11, fontWeight: '600', letterSpacing: 0.8, textTransform: 'uppercase' },
};
