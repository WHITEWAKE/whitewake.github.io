import { SCHEMA_VERSIONS } from '../site/version';

/**
 * Shared WHITEWAKE Design System Tokens Foundation
 * Mirrors src/styles/tokens.css for reuse by future independent Lab modules (LAB-01..LAB-04)
 * without publishing a separate npm package or altering existing licenses.
 */
export const WHITEWAKE_DESIGN_TOKENS = {
  schemaVersion: SCHEMA_VERSIONS.designTokens,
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
      'linear-gradient(to top, rgba(8, 8, 9, 0.86) 0%, rgba(8, 8, 9, 0.34) 16%, rgba(8, 8, 9, 0) 42%)',
    heroSideScrim:
      'linear-gradient(to left, rgba(8, 8, 9, 0.86) 0%, rgba(8, 8, 9, 0.62) 28%, rgba(8, 8, 9, 0.18) 54%, rgba(8, 8, 9, 0) 76%)',
  },
  shadows: {
    volumePlateHover:
      '12px 32px 64px rgba(0, 0, 0, 0.8), inset 0 0 0 8px rgba(8, 8, 9, 0.65), inset 0 0 0 9px rgba(191, 160, 106, 0.42)',
    volumeCoverHover:
      '10px 36px 72px rgba(0, 0, 0, 0.88), 0 0 54px rgba(191, 160, 106, 0.14)',
    collectionViewport: '0 22px 48px rgba(0, 0, 0, 0.55)',
  },
  typography: {
    serif: "'Cormorant Garamond', 'Cormorant Fallback', Georgia, 'Times New Roman', serif",
    sans: "'Inter', 'Inter Fallback', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    scale: {
      h1: 'clamp(2.65rem, 6vw, 5.4rem)',
      h2: 'clamp(1.95rem, 3.6vw, 3.2rem)',
      h3: 'clamp(1.3rem, 2.1vw, 1.6rem)',
      lead: 'clamp(1.06rem, 1.48vw, 1.24rem)',
      eyebrow: '0.72rem',
      body: '1rem',
    },
  },
  spacing: {
    container: 'min(1240px, calc(100% - 2.5rem))',
    headerHeight: '78px',
    sectionBlock: 'clamp(3.25rem, 6.5vw, 6rem)',
  },
  breakpoints: {
    xs: '320px',
    sm: '520px',
    md: '800px',
    lg: '1024px',
    xl: '1440px',
    xxl: '1920px',
  },
  motion: {
    easeDefault: 'cubic-bezier(0.22, 1, 0.36, 1)',
    durations: {
      fastMs: 220,
      standardMs: 360,
      revealMs: 650,
      bootFadeMs: 480,
    },
    experienceModes: ['cinematic', 'balanced', 'reduced'] as const,
  },
  states: {
    focusOutline: '2px solid #BFA06A',
    focusOffset: '4px',
  },
} as const;

export type WhitewakeDesignTokens = typeof WHITEWAKE_DESIGN_TOKENS;

