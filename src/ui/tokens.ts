/**
 * Design tokens. Single source for colors, type, spacing, radii, shadows and motion.
 * Values mirror docs/design/README.md (§2–4, §12); change them there first.
 */
export const colors = {
  // §2.1 Base
  background: '#FBF6EF',
  surface: '#FFFFFF',
  surfaceMuted: '#F4ECE3',
  border: '#E8DCD0',
  text: '#2E2523',
  textSecondary: '#6B5E59',
  /** Only large (≥ 18 pt) or decorative text and placeholders. */
  textMuted: '#8C7F79',
  onPrimary: '#FFFFFF',
  /** `text` at 40%: popup/sheet backdrop. */
  scrim: 'rgba(46, 37, 35, 0.4)',

  // §2.2 Brand
  primary: '#C48B8F',
  primaryStrong: '#9A5A61',
  peach: '#F4B393',
  sky: '#DCE9F5',
  skyDeep: '#B9D3EC',
  lavender: '#CDB8E3',
} as const;

/** §2.3 Budget state: pastel for fills, strong for text. */
export type BudgetState = 'ok' | 'alert' | 'danger' | 'neutral';

export const stateColors: Record<BudgetState, { pastel: string; text: string }> = {
  ok: { pastel: '#9CC5A1', text: '#3D7348' },
  alert: { pastel: '#F2C35B', text: '#85570A' },
  danger: { pastel: '#EE8B84', text: '#A93A3A' },
  neutral: { pastel: '#B9C4CC', text: '#6B5E59' },
};

/** Font family names as registered by `useAppFonts` (src/ui/fonts.ts). */
export const fontFamilies = {
  nunitoBold: 'Nunito_700Bold',
  nunitoExtraBold: 'Nunito_800ExtraBold',
  inter: 'Inter_400Regular',
  interSemiBold: 'Inter_600SemiBold',
  interBold: 'Inter_700Bold',
} as const;

type TypeStyle = {
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  fontVariant?: 'tabular-nums'[];
};

/**
 * §3 Typography. Weight is encoded in the font family (Android picks the
 * file by family name, not by `fontWeight`).
 */
export const typography = {
  display: { fontFamily: fontFamilies.nunitoExtraBold, fontSize: 28, lineHeight: 34 },
  title: { fontFamily: fontFamilies.nunitoBold, fontSize: 20, lineHeight: 26 },
  subtitle: { fontFamily: fontFamilies.nunitoBold, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: fontFamilies.inter, fontSize: 16, lineHeight: 22 },
  bodyStrong: { fontFamily: fontFamilies.interSemiBold, fontSize: 16, lineHeight: 22 },
  caption: { fontFamily: fontFamilies.inter, fontSize: 13, lineHeight: 18 },
  amount: {
    fontFamily: fontFamilies.interBold,
    fontSize: 22,
    lineHeight: 28,
    fontVariant: ['tabular-nums'],
  },
  label: { fontFamily: fontFamilies.interSemiBold, fontSize: 12, lineHeight: 16 },
} as const satisfies Record<string, TypeStyle>;

export type TypographyVariant = keyof typeof typography;

/** System font scale is honoured up to this factor (§3, §13). */
export const MAX_FONT_SCALE = 1.3;

/** §4 Spacing (multiples of 4). */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
} as const;

export const radii = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

/** §4 Shadows. `elevation` is the Android approximation of the blur radius. */
export const shadows = {
  soft: {
    shadowColor: colors.text,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 3,
  },
  raised: {
    shadowColor: colors.text,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 28,
    elevation: 8,
  },
} as const;

/** Minimum touch target (RNF09). */
export const TOUCH_MIN = 48;

/** §13 Layout. */
export const layout = {
  screenPadding: spacing.lg,
  maxContentWidth: 600,
  topBarHeight: 56,
  tabBarHeight: 64,
  inputHeight: 48,
  buttonHeight: 48,
  iconSize: 24,
  iconSizeInField: 20,
  iconSizeInline: 18,
  iconStrokeWidth: 2,
} as const;

/** Cubic-bezier control points (x1, y1, x2, y2). */
export type Bezier = readonly [number, number, number, number];

/** §12 Motion. `ease-out` is the CSS curve (0, 0, 0.58, 1). Build easings with `toEasing`. */
export const motion = {
  instant: { durationMs: 100, bezier: [0, 0, 0.58, 1] },
  quick: { durationMs: 200, bezier: [0, 0, 0.58, 1] },
  enter: { durationMs: 280, bezier: [0.2, 0, 0, 1] },
  exit: { durationMs: 200, bezier: [0.3, 0, 1, 1] },
  list: { durationMs: 200, bezier: [0, 0, 0.58, 1] },
} as const satisfies Record<string, { durationMs: number; bezier: Bezier }>;

export type MotionToken = keyof typeof motion;

/** §12 dwell times. */
export const SNACKBAR_DURATION_MS = 5000;
export const BANNER_DURATION_MS = 4000;
