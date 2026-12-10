export type ExperiencePreset = 'cinematic' | 'balanced' | 'reduced';

/**
 * Shared WHITEWAKE Design System tokens adapted for LAB-01 Character Collection.
 * Mirrors OFFICIAL_PORTAL/src/lib/design-system/tokens.ts so the standalone
 * experience can be integrated later with zero token drift.
 */
export const WHITEWAKE_DESIGN_TOKENS = {
  schemaVersion: '1.0.0',
  colors: {
    bgVoid: '#080809',
    bgObsidian: '#121215',
    bgSurface: '#1A1A1E',
    bgHeader: '#010101',
    fgIvory: '#F5F3EF',
    fgSilver: '#B8B8C0',
    accentGold: '#BFA06A',
    accentGoldHover: '#D4B782',
  },
  borders: {
    subtle: 'rgba(184, 184, 192, 0.14)',
    strong: 'rgba(184, 184, 192, 0.28)',
    gold: 'rgba(191, 160, 106, 0.44)',
  },
  gradients: {
    heroBottomScrim:
      'linear-gradient(to top, rgba(8, 8, 9, 0.9) 0%, rgba(8, 8, 9, 0.42) 26%, rgba(8, 8, 9, 0) 56%)',
    heroSideScrim:
      'linear-gradient(to left, rgba(8, 8, 9, 0.88) 0%, rgba(8, 8, 9, 0.56) 28%, rgba(8, 8, 9, 0.14) 56%, rgba(8, 8, 9, 0) 80%)',
  },
  typography: {
    serif: "'Cormorant Garamond', 'Cormorant Fallback', Georgia, 'Times New Roman', serif",
    sans: "'Inter', 'Inter Fallback', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  breakpoints: {
    xs: '320px',
    sm: '520px',
    md: '768px',
    lg: '1024px',
    xl: '1440px',
    xxl: '1920px',
  },
  motion: {
    easeDefault: 'cubic-bezier(0.22, 1, 0.36, 1)',
    durations: {
      fastMs: 220,
      standardMs: 360,
      revealMs: 620,
      bootFadeMs: 420,
    },
    experienceModes: ['cinematic', 'balanced', 'reduced'] as readonly ExperiencePreset[],
  },
  states: {
    focusOutline: '2px solid #BFA06A',
    focusOffset: '3px',
  },
} as const;

export type WhitewakeDesignTokens = typeof WHITEWAKE_DESIGN_TOKENS;

