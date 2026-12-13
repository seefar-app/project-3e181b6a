export const Colors = {
  light: {
    primary: '#2dd4bf',
    primaryDark: '#14b8a6',
    primarySoft: '#5eead4',
    secondary: '#f0fdfa',
    accent: '#fdba74',
    accentSoft: '#fff7ed',
    background: '#ffffff',
    surface: '#ffffff',
    text: '#1f2937',
    textMuted: '#6b7280',
    textFaint: '#9ca3af',
    border: '#f3f4f6',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
    info: '#3b82f6',
  },
  dark: {
    primary: '#2dd4bf',
    primaryDark: '#14b8a6',
    primarySoft: '#5eead4',
    secondary: '#0f2e2b',
    accent: '#fdba74',
    accentSoft: '#3a2a1a',
    background: '#0b1514',
    surface: '#12201e',
    text: '#f3f4f6',
    textMuted: '#9ca3af',
    textFaint: '#6b7280',
    border: '#1f2f2d',
    success: '#34d399',
    warning: '#fbbf24',
    error: '#f87171',
    info: '#60a5fa',
  },
};

export type ThemeColors = typeof Colors.light;

export const statusColors: Record<string, { bg: string; fg: string }> = {
  pending: { bg: '#fff7ed', fg: '#c2410c' },
  confirmed: { bg: '#f0fdfa', fg: '#0f766e' },
  in_progress: { bg: '#eff6ff', fg: '#1d4ed8' },
  completed: { bg: '#ecfdf5', fg: '#047857' },
  cancelled: { bg: '#fef2f2', fg: '#b91c1c' },
  no_show: { bg: '#f3f4f6', fg: '#4b5563' },
};