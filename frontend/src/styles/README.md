# Design System - Chalk App

## Summary

This design system is based on the **Garmin** interface and provides a solid, scalable foundation for the complete redesign of the Chalk app. The goal is to gradually replace the current styles (orange colors and very rounded borders) with a more professional and consistent scheme.

## 🎨 Color Palette

### Primary Colors
```typescript
Colors.primary.main = '#3498db'    // Garmin primary blue
Colors.primary.dark = '#2980b9'    // Dark blue for pressed states
Colors.primary.light = '#5dade2'   // Light blue for variations
```

### Backgrounds
```typescript
Colors.background.primary = '#181f2a'    // Main background (keep consistent)
Colors.background.secondary = '#232b39'  // Card/section background
Colors.background.tertiary = '#2c3e50'   // Alternate background
```

### Text
```typescript
Colors.text.primary = '#ffffff'     // Primary text
Colors.text.secondary = '#b0b8c9'   // Secondary text
Colors.text.muted = '#7f8c8d'       // Disabled text
```

## 🧩 Base Components

### Button
Reusable button with three main variants:

```typescript
<Button
  title="Search groups"
  onPress={handlePress}
  variant="primary"      // primary | secondary | ghost
  size="medium"          // small | medium | large
  loading={false}
  disabled={false}
  fullWidth={false}
/>
```

**Variants:**
- `primary`: Blue button with gradient
- `secondary`: Button with secondary background and border
- `ghost`: Transparent button with blue text

### Selector
Versatile component for multiple or single selections:

```typescript
<Selector
  options={[
    { value: 'AMRAP', label: 'AMRAP' },
    { value: 'EMOM', label: 'EMOM' },
    { value: 'For Time', label: 'For Time' }
  ]}
  selectedValue="AMRAP"
  onValueChange={handleChange}
  type="single"          // single | multi
  variant="toggle"       // chip | button | toggle
  numColumns={3}
/>
```

**Variants:**
- `toggle`: For horizontal single selection (like WOD type selectors)
- `chip`: For multiple selection in chip format (equipment, body zones)
- `button`: For vertical list-style options

## 📐 Spacing System

```typescript
Spacing.xs = 4     // Minimum spacing
Spacing.sm = 8     // Small spacing
Spacing.md = 12    // Medium spacing
Spacing.lg = 16    // Large spacing
Spacing.xl = 20    // Extra large spacing
Spacing.xxl = 24   // Extra extra large spacing
Spacing.xxxl = 32  // Maximum spacing
Spacing.huge = 40  // Huge spacing
```

## 🔤 Typography

```typescript
Typography.sizes.xs = 12    // Very small text
Typography.sizes.sm = 14    // Small text
Typography.sizes.md = 16    // Medium text (base)
Typography.sizes.lg = 18    // Large text
Typography.sizes.xl = 20    // Extra large text
Typography.sizes.xxl = 24   // Extra extra large text
Typography.sizes.xxxl = 28  // Maximum text
Typography.sizes.huge = 32  // Huge text

Typography.weights.regular = '400'
Typography.weights.medium = '500'
Typography.weights.semibold = '600'
Typography.weights.bold = '700'
```

## 🔲 Borders and Shapes

### Border Radius (More angular like Garmin)
```typescript
BorderRadius.none = 0   // No borders
BorderRadius.sm = 4     // Angular borders (for main buttons)
BorderRadius.md = 6     // Moderate borders
BorderRadius.lg = 8     // Standard borders (for chips)
BorderRadius.xl = 12    // Large borders (for cards)
BorderRadius.round = 999 // Fully rounded
```

## 🏗️ Gradual Migration

### Phase 1: WodGeneratorScreen screen ✅
- [x] Implement token system
- [x] Create Button and Selector components
- [x] Redesign the three main selectors
- [x] Change orange icons to Garmin blue
- [x] Apply more angular borders

### Phase 2: Extension to other screens
```typescript
// Other screens that need migration:
- HistoryScreen
- SettingsScreen  
- ActiveWorkoutScreen
- WodResultScreen
- LoginScreen
```

### Phase 3: Global components
```typescript
// Components that need updating:
- AppButton (replace with the design system's Button)
- Navigation components
- Modals and overlays
- Error boundaries UI
```

## 📋 Component Tokens

### ComponentTokens.button
```typescript
ComponentTokens.button.primary = {
  backgroundColor: Colors.primary.main,
  borderRadius: BorderRadius.sm,  // More angular
  paddingVertical: Spacing.md,
  paddingHorizontal: Spacing.xl,
}

ComponentTokens.button.secondary = {
  backgroundColor: Colors.background.secondary,
  borderRadius: BorderRadius.sm,
  borderWidth: 1,
  borderColor: Colors.state.border,
}
```

### ComponentTokens.card
```typescript
ComponentTokens.card = {
  backgroundColor: Colors.background.secondary,
  borderRadius: BorderRadius.xl,
  padding: Spacing.xl,
  shadow: Shadows.md,
}
```

## 🚀 How to Use the System

### 1. Import tokens
```typescript
import { Colors, Spacing, Typography, ComponentTokens } from '../components/design-system';
```

### 2. Use components
```typescript
import { Button, Selector } from '../components/design-system';
```

### 3. Apply consistent styles
```typescript
const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.background.primary,
    padding: Spacing.xl,
  },
  title: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.xxl,
    fontWeight: Typography.weights.bold,
  },
  card: {
    ...ComponentTokens.card,
    marginBottom: Spacing.lg,
  }
});
```

## 🔧 Utility Functions

### withOpacity
```typescript
// Apply opacity to any color
const transparentBlue = withOpacity(Colors.primary.main, 0.5);
```

### createGradient
```typescript
// Create consistent gradients
const gradient = createGradient([Colors.primary.main, Colors.primary.dark], 'horizontal');
```

## ✅ Migration Checklist

To migrate any screen to the new system:

1. **Import the design system**
   ```typescript
   import { Colors, Spacing, Typography, Button, Selector } from '../components/design-system';
   ```

2. **Replace hardcoded colors**
   - Change `#ff7e29` (orange) → `Colors.primary.main` (Garmin blue)
   - Change `#fff` → `Colors.text.primary`
   - Change `#b0b8c9` → `Colors.text.secondary`

3. **Update border radius**
   - Change `borderRadius: 12+` → `BorderRadius.sm` (4px) for buttons
   - Keep `BorderRadius.lg` (8px) for chips
   - Use `BorderRadius.xl` (12px) for cards

4. **Replace custom components**
   - `TouchableOpacity + button styles` → `<Button>`
   - Custom selectors → `<Selector>`

5. **Apply consistent spacing**
   - Use `Spacing` tokens instead of hardcoded values

6. **Validate accessibility**
   - Add appropriate `testID`s
   - Verify color contrast
   - Test with screen readers

## 🎯 Design Goals

1. **Visual Consistency**: All elements follow the same color and shape scheme
2. **Scalability**: Easy to extend to new screens and components
3. **Maintainability**: Centralized changes in design tokens
4. **Professionalism**: Modern, clean look inspired by Garmin
5. **Accessibility**: Compliance with usability standards

## 📝 Implementation Notes

- **Compatibility**: Maintains compatibility with existing components during migration
- **Performance**: Uses `React.memo` and rendering optimizations
- **TypeScript**: Full typing for error prevention
- **Testing**: Includes `testID` for automated tests

---

**Last updated**: June 2024  
**Status**: Base system implemented, WodGeneratorScreen migrated  
**Next steps**: Migrate HistoryScreen and SettingsScreen
