import {
  Colors,
  Spacing,
  Typography,
  BorderRadius,
  Shadows,
  ComponentTokens,
  withOpacity,
  createGradient,
} from '../../../src/styles/designSystem';

describe('designSystem', () => {
  describe('Colors', () => {
    it('should have primary colors (CrossFit Games Yellow)', () => {
      expect(Colors.primary.main).toBe('#D4E600');
      expect(Colors.primary.dark).toBe('#B8C900');
      expect(Colors.primary.light).toBe('#E0F020');
    });

    it('should have background colors', () => {
      expect(Colors.background.primary).toBe('#0A0A0F');
      expect(Colors.background.secondary).toBe('#12121A');
      expect(Colors.background.tertiary).toBe('#1A1A24');
    });

    it('should have text colors', () => {
      expect(Colors.text.primary).toBe('#FFFFFF');
      expect(Colors.text.secondary).toBe('#A0A0B0');
      expect(Colors.text.muted).toBe('#606070');
      expect(Colors.text.inverse).toBe('#0A0A0F');
    });

    it('should have state colors', () => {
      expect(Colors.state.active).toBe('#D4E600');
      expect(Colors.state.inactive).toBe('#12121A');
      expect(Colors.state.disabled).toBe('#606070');
      expect(Colors.state.border).toBe('#252530');
    });

    it('should have legacy colors for migration', () => {
      expect(Colors.legacy.orange).toBe('#D4E600');
      expect(Colors.legacy.gradient).toEqual(['#D4E600', '#9ACD32']);
    });

    it('should have exercise category colors', () => {
      expect(Colors.exercise.weightlifting).toBe('#5B9EFF');
      expect(Colors.exercise.gymnastics).toBe('#B06EFF');
      expect(Colors.exercise.monostructural).toBe('#50E878');
    });
  });

  describe('Spacing', () => {
    it('should have all spacing values', () => {
      expect(Spacing.xs).toBe(4);
      expect(Spacing.sm).toBe(8);
      expect(Spacing.md).toBe(12);
      expect(Spacing.lg).toBe(16);
      expect(Spacing.xl).toBe(20);
      expect(Spacing.xxl).toBe(24);
      expect(Spacing.xxxl).toBe(32);
      expect(Spacing.huge).toBe(40);
    });

    it('should have progressively larger values', () => {
      expect(Spacing.xs).toBeLessThan(Spacing.sm);
      expect(Spacing.sm).toBeLessThan(Spacing.md);
      expect(Spacing.md).toBeLessThan(Spacing.lg);
      expect(Spacing.lg).toBeLessThan(Spacing.xl);
      expect(Spacing.xl).toBeLessThan(Spacing.xxl);
      expect(Spacing.xxl).toBeLessThan(Spacing.xxxl);
      expect(Spacing.xxxl).toBeLessThan(Spacing.huge);
    });
  });

  describe('Typography', () => {
    it('should have font sizes', () => {
      expect(Typography.sizes.xs).toBe(12);
      expect(Typography.sizes.sm).toBe(14);
      expect(Typography.sizes.md).toBe(16);
      expect(Typography.sizes.lg).toBe(18);
      expect(Typography.sizes.xl).toBe(20);
      expect(Typography.sizes.xxl).toBe(24);
      expect(Typography.sizes.xxxl).toBe(28);
      expect(Typography.sizes.huge).toBe(32);
    });

    it('should have font weights', () => {
      expect(Typography.weights.regular).toBe('400');
      expect(Typography.weights.medium).toBe('500');
      expect(Typography.weights.semibold).toBe('600');
      expect(Typography.weights.bold).toBe('700');
    });

    it('should have line heights', () => {
      expect(Typography.lineHeights.tight).toBe(1.2);
      expect(Typography.lineHeights.normal).toBe(1.4);
      expect(Typography.lineHeights.loose).toBe(1.6);
    });
  });

  describe('BorderRadius', () => {
    it('should have border radius values', () => {
      expect(BorderRadius.none).toBe(0);
      expect(BorderRadius.sm).toBe(8);
      expect(BorderRadius.md).toBe(12);
      expect(BorderRadius.lg).toBe(16);
      expect(BorderRadius.xl).toBe(20);
      expect(BorderRadius.full).toBe(9999);
    });
  });

  describe('Shadows', () => {
    it('should have no shadow definition', () => {
      expect(Shadows.none.shadowOpacity).toBe(0);
      expect(Shadows.none.elevation).toBe(0);
    });

    it('should have small shadow', () => {
      expect(Shadows.sm.shadowOffset.height).toBe(2);
      expect(Shadows.sm.elevation).toBe(2);
    });

    it('should have medium shadow', () => {
      expect(Shadows.md.shadowOffset.height).toBe(4);
      expect(Shadows.md.elevation).toBe(4);
    });

    it('should have large shadow', () => {
      expect(Shadows.lg.shadowOffset.height).toBe(8);
      expect(Shadows.lg.elevation).toBe(8);
    });

    it('should have progressive shadow intensity', () => {
      expect(Shadows.sm.shadowOpacity).toBeLessThan(Shadows.md.shadowOpacity);
      expect(Shadows.md.shadowOpacity).toBeLessThan(Shadows.lg.shadowOpacity);
    });
  });

  describe('ComponentTokens', () => {
    describe('button', () => {
      it('should have primary button tokens', () => {
        expect(ComponentTokens.button.primary.gradient).toEqual(Colors.gradients.primary);
        expect(ComponentTokens.button.primary.textColor).toBe(Colors.text.inverse);
        expect(ComponentTokens.button.primary.borderRadius).toBe(BorderRadius.md);
      });

      it('should have secondary button tokens', () => {
        expect(ComponentTokens.button.secondary.backgroundColor).toBe('transparent');
        expect(ComponentTokens.button.secondary.borderWidth).toBe(1.5);
        expect(ComponentTokens.button.secondary.borderColor).toBe(Colors.primary.main);
      });
    });

    describe('card', () => {
      it('should have card tokens', () => {
        expect(ComponentTokens.card.backgroundColor).toBe(Colors.background.surface);
        expect(ComponentTokens.card.borderRadius).toBe(BorderRadius.lg);
        expect(ComponentTokens.card.padding).toBe(Spacing.xl);
      });
    });

    describe('chip', () => {
      it('should have inactive chip tokens', () => {
        expect(ComponentTokens.chip.inactive.backgroundColor).toBe(Colors.background.surface);
        expect(ComponentTokens.chip.inactive.textColor).toBe(Colors.text.secondary);
      });

      it('should have active chip tokens', () => {
        expect(ComponentTokens.chip.active.backgroundColor).toBe(`${Colors.primary.main}20`);
        expect(ComponentTokens.chip.active.textColor).toBe(Colors.text.primary);
      });
    });
  });

  describe('withOpacity', () => {
    it('should convert hex color to rgba', () => {
      const result = withOpacity('#3498db', 0.5);
      expect(result).toBe('rgba(52, 152, 219, 0.5)');
    });

    it('should handle white color', () => {
      const result = withOpacity('#ffffff', 0.8);
      expect(result).toBe('rgba(255, 255, 255, 0.8)');
    });

    it('should handle black color', () => {
      const result = withOpacity('#000000', 0.3);
      expect(result).toBe('rgba(0, 0, 0, 0.3)');
    });

    it('should handle 0 opacity', () => {
      const result = withOpacity('#3498db', 0);
      expect(result).toBe('rgba(52, 152, 219, 0)');
    });

    it('should handle 1 opacity', () => {
      const result = withOpacity('#3498db', 1);
      expect(result).toBe('rgba(52, 152, 219, 1)');
    });

    it('should handle existing rgba color', () => {
      const result = withOpacity('rgba(52, 152, 219, 1)', 0.5);
      expect(result).toBe('rgba(52, 152, 219, 0.5)');
    });

    it('should return original color for unknown formats', () => {
      const result = withOpacity('red', 0.5);
      expect(result).toBe('red');
    });

    it('should handle lowercase hex', () => {
      const result = withOpacity('#abcdef', 0.5);
      expect(result).toBe('rgba(171, 205, 239, 0.5)');
    });
  });

  describe('createGradient', () => {
    it('should create horizontal gradient by default', () => {
      const gradient = createGradient(['#ff0000', '#0000ff']);

      expect(gradient.colors).toEqual(['#ff0000', '#0000ff']);
      expect(gradient.start).toEqual({ x: 0, y: 0 });
      expect(gradient.end).toEqual({ x: 1, y: 0 });
    });

    it('should create horizontal gradient explicitly', () => {
      const gradient = createGradient(['#ff0000', '#0000ff'], 'horizontal');

      expect(gradient.start).toEqual({ x: 0, y: 0 });
      expect(gradient.end).toEqual({ x: 1, y: 0 });
    });

    it('should create vertical gradient', () => {
      const gradient = createGradient(['#ff0000', '#0000ff'], 'vertical');

      expect(gradient.start).toEqual({ x: 0, y: 0 });
      expect(gradient.end).toEqual({ x: 0, y: 1 });
    });

    it('should handle multiple colors', () => {
      const gradient = createGradient(['#ff0000', '#00ff00', '#0000ff']);

      expect(gradient.colors).toEqual(['#ff0000', '#00ff00', '#0000ff']);
    });

    it('should handle single color', () => {
      const gradient = createGradient(['#ff0000']);

      expect(gradient.colors).toEqual(['#ff0000']);
    });

    it('should preserve color order', () => {
      const gradient = createGradient(['#aaaaaa', '#bbbbbb', '#cccccc']);

      expect(gradient.colors[0]).toBe('#aaaaaa');
      expect(gradient.colors[1]).toBe('#bbbbbb');
      expect(gradient.colors[2]).toBe('#cccccc');
    });
  });
});
