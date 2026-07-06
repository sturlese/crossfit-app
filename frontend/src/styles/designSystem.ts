/**
 * Design System - Chalk App
 * "Incubus" Design System - Modern, Premium Fitness Aesthetic
 *
 * STATUS: Phase 1 Complete
 * Last Updated: 2026-01-07
 */

// ============================================================================
// COLORS - "CrossFit Games" Palette
// ============================================================================
export const Colors = {
  // Primary Gradient Colors (Energy)
  primary: {
    main: '#D4E600',        // CrossFit Games Yellow (lime-chartreuse)
    dark: '#B8C900',        // Darker yellow for pressed states
    light: '#E0F020',       // Lighter yellow
    end: '#9ACD32',         // Yellow-green (gradient end)
  },

  // Secondary Colors (Electric)
  secondary: {
    main: '#7209B7',        // Deep Purple
    light: '#B5179E',       // Magenta
    dark: '#560A86',        // Darker purple
  },

  // Background Colors (Depth)
  background: {
    void: '#0A0A0F',        // True black with blue tint (main bg)
    primary: '#0A0A0F',     // Alias for void (backwards compatibility)
    surface: '#12121A',     // Cards, elevated surfaces
    secondary: '#12121A',   // Alias for surface (backwards compatibility)
    elevated: '#1A1A24',    // Modals, sheets
    tertiary: '#1A1A24',    // Alias for elevated (backwards compatibility)
    subtle: '#252530',      // Borders, dividers
  },

  // Text Colors
  text: {
    primary: '#FFFFFF',     // Main text
    secondary: '#A0A0B0',   // Secondary text (cool gray)
    tertiary: '#707080',    // Tertiary text (descriptions, hints)
    muted: '#606070',       // Disabled/placeholder
    disabled: '#606070',    // Alias for muted (disabled text/placeholder)
    accent: '#D4E600',      // Emphasized text (CrossFit Games Yellow)
    inverse: '#0A0A0F',     // Text on light backgrounds
  },

  // Semantic Colors
  semantic: {
    success: '#00F5A0',     // Neon mint - completed workouts
    warning: '#FFB800',     // Amber - cautions
    error: '#FF3366',       // Hot red - errors, delete
    info: '#00D4FF',        // Cyan - tips, info
  },

  // State Colors
  state: {
    active: '#D4E600',      // Active state (primary)
    inactive: '#12121A',    // Inactive state
    disabled: '#606070',    // Disabled state
    success: '#00F5A0',     // Success state (neon mint)
    border: '#252530',      // Default borders
    borderFocus: '#D4E600', // Focused borders
  },

  // Exercise Category Colors (for icons/text by exercise type) - metallic/electric tones
  exercise: {
    weightlifting: '#5B9EFF',  // Electric blue - strength, control
    gymnastics: '#B06EFF',     // Electric violet - skill, technique
    monostructural: '#50E878', // Electric green - endurance (cardio)
  },

  // Metric Colors (for badges, stats, numbers) - unified neutral style
  metric: {
    default: '#A0A0B0',        // Neutral gray for all metrics
    reps: '#A0A0B0',           // Neutral gray
    weight: '#A0A0B0',         // Neutral gray
    distance: '#A0A0B0',       // Neutral gray
    calories: '#A0A0B0',       // Neutral gray
    time: '#A0A0B0',           // Neutral gray
  },

  // Gradients (as arrays for LinearGradient)
  gradients: {
    primary: ['#D4E600', '#9ACD32'],      // Main CTA (yellow to yellow-green)
    secondary: ['#7209B7', '#B5179E'],    // Secondary actions
    surface: ['#12121A', '#1A1A24'],      // Card backgrounds
    success: ['#00F5A0', '#00D4FF'],      // Completed states
    premium: ['#D4E600', '#FFD700'],      // Achievements (CrossFit yellow to gold)
  },

  // Legacy Colors (backwards compatibility - to be removed)
  legacy: {
    orange: '#D4E600',                    // Now yellow
    gradient: ['#D4E600', '#9ACD32'],
  },
} as const;

// ============================================================================
// SPACING - Consistent spacing scale
// ============================================================================
export const Spacing = {
  px: 1,
  0.5: 2,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,

  // Named aliases (backwards compatibility + readability)
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
} as const;

// ============================================================================
// LAYOUT - Screen and component layout
// ============================================================================
export const Layout = {
  screenPadding: 20,
  cardPadding: 20,
  sectionGap: 24,
  itemGap: 12,
  inlineGap: 8,
} as const;

// ============================================================================
// TYPOGRAPHY - Modern type scale
// ============================================================================
export const Typography = {
  // Font families
  fonts: {
    display: 'SpaceGrotesk_700Bold',       // Headlines
    displayBold: 'SpaceGrotesk_700Bold',   // Alias for display
    displaySemibold: 'SpaceGrotesk_600SemiBold', // Alias for heading
    heading: 'SpaceGrotesk_600SemiBold',   // Subheadings
    body: 'Inter_400Regular',              // Body text
    bodyRegular: 'Inter_400Regular',       // Alias for body
    bodyMedium: 'Inter_500Medium',         // Body medium
    bodySemibold: 'Inter_600SemiBold',     // Body semibold
    mono: 'JetBrainsMono_700Bold',         // Numbers, timers
  },

  // Size scale
  sizes: {
    // Display sizes (headlines)
    display1: 48,
    display2: 36,
    display3: 28,

    // Headings
    h1: 24,
    h2: 20,
    h3: 18,

    // Body
    bodyLarge: 16,
    body: 14,
    bodySmall: 12,
    small: 12,

    // Labels
    label: 12,
    labelSmall: 10,
    caption: 12,

    // Timer
    timerLarge: 72,
    timerMedium: 48,
    stat: 32,

    // Legacy aliases
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 28,
    huge: 32,
  },

  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },

  lineHeights: {
    tight: 1.2,
    normal: 1.4,
    relaxed: 1.5,
    loose: 1.6,
  },

  letterSpacing: {
    tighter: -1.5,
    tight: -0.5,
    normal: 0,
    wide: 0.5,
    wider: 1,
    widest: 2,
  },

  // Text style presets (spread into StyleSheet definitions)
  h3: { fontFamily: 'SpaceGrotesk_600SemiBold', fontSize: 18 },
  body: { fontFamily: 'Inter_400Regular', fontSize: 14 },
  caption: { fontFamily: 'Inter_400Regular', fontSize: 12 },
} as const;

// ============================================================================
// BORDER RADIUS - Soft power aesthetic
// ============================================================================
export const BorderRadius = {
  none: 0,
  xs: 6,        // Extra small elements, badges
  sm: 8,        // Small elements, chips
  md: 12,       // Buttons, inputs
  lg: 16,       // Cards
  xl: 20,       // Large cards, modals
  '2xl': 24,    // Bottom sheets
  full: 9999,   // Pills, avatars

  // Legacy aliases (backwards compatibility)
  round: 9999,
} as const;

// ============================================================================
// SHADOWS - Ambient glow system
// ============================================================================
export const Shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },

  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 2,
  },

  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 4,
  },

  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 8,
  },

  // Colored glows
  glow: {
    primary: {
      shadowColor: '#D4E600',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.4,
      shadowRadius: 16,
      elevation: 8,
    },
    secondary: {
      shadowColor: '#7209B7',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.35,
      shadowRadius: 16,
      elevation: 8,
    },
    success: {
      shadowColor: '#00F5A0',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 12,
      elevation: 6,
    },
    error: {
      shadowColor: '#FF3366',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.35,
      shadowRadius: 12,
      elevation: 6,
    },
  },
} as const;

// ============================================================================
// ANIMATION - Timing and spring configs
// ============================================================================
export const Animation = {
  // Durations
  duration: {
    instant: 100,
    fast: 200,
    normal: 300,
    slow: 500,
  },

  // Spring configs for react-native-reanimated
  spring: {
    bouncy: { damping: 10, stiffness: 150 },
    smooth: { damping: 20, stiffness: 200 },
    stiff: { damping: 25, stiffness: 300 },
    gentle: { damping: 15, stiffness: 120 },
  },

  // Easing (for non-spring animations)
  easing: {
    easeOut: 'ease-out',
    easeIn: 'ease-in',
    easeInOut: 'ease-in-out',
  },
} as const;

// ============================================================================
// COMPONENT TOKENS - Specific component styling
// ============================================================================
export const ComponentTokens = {
  button: {
    primary: {
      gradient: Colors.gradients.primary,
      textColor: Colors.text.inverse,  // Dark text on yellow background
      borderRadius: BorderRadius.md,
      paddingVertical: Spacing.lg,
      paddingHorizontal: Spacing.xl,
      height: 56,
      shadow: Shadows.glow.primary,
    },
    secondary: {
      backgroundColor: 'transparent',
      textColor: Colors.text.primary,
      borderRadius: BorderRadius.md,
      paddingVertical: Spacing.lg,
      paddingHorizontal: Spacing.xl,
      height: 52,
      borderWidth: 1.5,
      borderColor: Colors.primary.main,
    },
    ghost: {
      backgroundColor: 'transparent',
      textColor: Colors.primary.main,
      borderRadius: BorderRadius.md,
      paddingVertical: Spacing.md,
      paddingHorizontal: Spacing.lg,
    },
    danger: {
      gradient: ['#FF3366', '#FF1744'],
      textColor: Colors.text.primary,
      borderRadius: BorderRadius.md,
      paddingVertical: Spacing.lg,
      paddingHorizontal: Spacing.xl,
      height: 56,
      shadow: Shadows.glow.error,
    },
  },

  card: {
    backgroundColor: Colors.background.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.state.border,
    shadow: Shadows.sm,
  },

  chip: {
    inactive: {
      backgroundColor: Colors.background.surface,
      textColor: Colors.text.secondary,
      borderRadius: BorderRadius.sm,
      borderWidth: 1,
      borderColor: Colors.state.border,
      paddingVertical: Spacing.sm,
      paddingHorizontal: Spacing.lg,
    },
    active: {
      backgroundColor: `${Colors.primary.main}20`, // 20% opacity
      textColor: Colors.text.primary,
      borderRadius: BorderRadius.sm,
      borderWidth: 1.5,
      borderColor: Colors.primary.main,
      paddingVertical: Spacing.sm,
      paddingHorizontal: Spacing.lg,
    },
  },

  input: {
    backgroundColor: Colors.background.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.state.border,
    borderColorFocus: Colors.primary.main,
    height: 56,
    paddingHorizontal: Spacing.lg,
    textColor: Colors.text.primary,
    placeholderColor: Colors.text.muted,
  },

  modal: {
    backgroundColor: Colors.background.elevated,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    overlayColor: 'rgba(0, 0, 0, 0.8)',
  },

  bottomSheet: {
    backgroundColor: Colors.background.elevated,
    borderRadius: BorderRadius['2xl'],
    handleColor: Colors.text.muted,
  },

  tabBar: {
    backgroundColor: Colors.background.void,
    height: 80,
    activeColor: Colors.primary.main,
    inactiveColor: Colors.text.secondary,
    indicatorColor: Colors.primary.main,
  },
} as const;

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get color with opacity
 */
export const withOpacity = (color: string, opacity: number): string => {
  if (color.startsWith('rgba')) {
    const rgbMatch = color.match(/rgba?\(([^)]+)\)/);
    if (rgbMatch) {
      const rgb = rgbMatch[1].split(',').slice(0, 3).join(',');
      return `rgba(${rgb}, ${opacity})`;
    }
  }

  if (color.startsWith('#')) {
    const hex = color.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  }

  return color;
};

/**
 * Create gradient config for LinearGradient
 */
export const createGradient = (
  colors: readonly string[] | string[],
  direction: 'horizontal' | 'vertical' | 'diagonal' = 'horizontal'
) => {
  const directions = {
    horizontal: { start: { x: 0, y: 0 }, end: { x: 1, y: 0 } },
    vertical: { start: { x: 0, y: 0 }, end: { x: 0, y: 1 } },
    diagonal: { start: { x: 0, y: 0 }, end: { x: 1, y: 1 } },
  };

  return {
    colors: [...colors],
    ...directions[direction],
  };
};

/**
 * Get exercise category color by type
 */
export const getExerciseColor = (category: 'weightlifting' | 'gymnastics' | 'monostructural'): string => {
  return Colors.exercise[category];
};

/**
 * Get metric color by type
 */
export const getMetricColor = (metric: 'reps' | 'weight' | 'distance' | 'calories' | 'time'): string => {
  return Colors.metric[metric];
};

// ============================================================================
// TYPE EXPORTS
// ============================================================================
export type ColorToken = typeof Colors;
export type SpacingToken = typeof Spacing;
export type TypographyToken = typeof Typography;
export type ComponentToken = typeof ComponentTokens;
export type ShadowToken = typeof Shadows;
export type AnimationToken = typeof Animation;
