import { UserPreferencesValidator } from '../../../../src/domain/validators/UserPreferencesValidator';
import { UserPreferences } from '../../../../src/domain/models/User';

describe('UserPreferencesValidator', () => {
  let validator: UserPreferencesValidator;

  beforeEach(() => {
    validator = new UserPreferencesValidator();
  });

  const createValidPreferences = (overrides: any = {}): UserPreferences => ({
    units: { weight: 'kg', distance: 'km' },
    profile: {
      experienceLevel: 'intermediate',
      goals: ['strength', 'endurance'],
    },
    restrictions: {
      excludedExercises: [],
      excludedEquipment: [],
      sensitiveZones: [],
    },
    notifications: {
      workoutReminders: true,
      achievements: true,
      weeklyProgress: true,
    },
    ...overrides,
  });

  describe('validatePreferences', () => {
    it('should validate correct preferences', () => {
      const result = validator.validatePreferences(createValidPreferences());
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should error on invalid weight unit', () => {
      const prefs = createValidPreferences({ units: { weight: 'invalid', distance: 'km' } });
      const result = validator.validatePreferences(prefs);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid weight unit. Must be "kg" or "lbs"');
    });

    it('should error on invalid distance unit', () => {
      const prefs = createValidPreferences({ units: { weight: 'kg', distance: 'invalid' } });
      const result = validator.validatePreferences(prefs);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid distance unit. Must be "km" or "miles"');
    });

    it('should error on invalid sex value', () => {
      const prefs = createValidPreferences({ profile: { sex: 'X' } });
      const result = validator.validatePreferences(prefs);
      expect(result.errors).toContain('Invalid sex value. Must be "M" or "F"');
    });

    it('should error on invalid experience level', () => {
      const prefs = createValidPreferences({ profile: { experienceLevel: 'expert' } });
      const result = validator.validatePreferences(prefs);
      expect(result.errors).toContain('Invalid experience level. Must be "beginner", "intermediate", or "advanced"');
    });

    it('should suggest setting experience level when not set', () => {
      const prefs = createValidPreferences({ profile: { experienceLevel: undefined } });
      const result = validator.validatePreferences(prefs);
      expect(result.suggestions).toContain('Setting an experience level will help personalize your workouts');
    });

    it('should warn when no goals are specified', () => {
      const prefs = createValidPreferences({ profile: { experienceLevel: 'intermediate', goals: [] } });
      const result = validator.validatePreferences(prefs);
      expect(result.warnings).toContain('No fitness goals specified');
    });

    it('should warn when too many goals are specified', () => {
      const prefs = createValidPreferences({ profile: { experienceLevel: 'intermediate', goals: ['a', 'b', 'c', 'd', 'e', 'f'] } });
      const result = validator.validatePreferences(prefs);
      expect(result.warnings).toContain('Too many goals may dilute focus. Consider prioritizing 2-3 main goals');
    });

    it('should suggest when goals is undefined', () => {
      const prefs = createValidPreferences({ profile: { experienceLevel: 'intermediate', goals: undefined } });
      const result = validator.validatePreferences(prefs);
      expect(result.suggestions).toContain('Adding fitness goals will help customize your workout recommendations');
    });

    it('should suggest for conflicting goals', () => {
      const prefs = createValidPreferences({ profile: { experienceLevel: 'intermediate', goals: ['build muscle', 'improve cardio'] } });
      const result = validator.validatePreferences(prefs);
      expect(result.suggestions.join(' ')).toContain('periodization');
    });

    it('should warn when too many exercises excluded', () => {
      const prefs = createValidPreferences({ restrictions: { excludedExercises: Array(20).fill('ex'), excludedEquipment: [], sensitiveZones: [] } });
      const result = validator.validatePreferences(prefs);
      expect(result.warnings.join(' ')).toContain('excluded exercises');
    });

    it('should warn when very many exercises excluded', () => {
      const prefs = createValidPreferences({ restrictions: { excludedExercises: Array(35).fill('ex'), excludedEquipment: [], sensitiveZones: [] } });
      const result = validator.validatePreferences(prefs);
      expect(result.warnings.join(' ')).toContain('Very high');
    });

    it('should warn when common equipment excluded', () => {
      const prefs = createValidPreferences({ restrictions: { excludedExercises: [], excludedEquipment: ['barbell', 'dumbbell', 'kettlebell'], sensitiveZones: [] } });
      const result = validator.validatePreferences(prefs);
      expect(result.warnings.join(' ')).toContain('common equipment');
    });

    it('should warn when bodyweight excluded', () => {
      const prefs = createValidPreferences({ restrictions: { excludedExercises: [], excludedEquipment: ['bodyweight'], sensitiveZones: [] } });
      const result = validator.validatePreferences(prefs);
      expect(result.warnings.join(' ')).toContain('gymnastics');
    });

    it('should warn for multiple sensitive zones', () => {
      const prefs = createValidPreferences({ restrictions: { excludedExercises: [], excludedEquipment: [], sensitiveZones: ['knee', 'back', 'shoulder', 'wrist'] } });
      const result = validator.validatePreferences(prefs);
      expect(result.warnings.join(' ')).toContain('Multiple sensitive');
    });

    it('should suggest for injuries', () => {
      const prefs = createValidPreferences({ restrictions: { excludedExercises: [], excludedEquipment: [], sensitiveZones: [], injuries: ['back pain'] } });
      const result = validator.validatePreferences(prefs);
      expect(result.suggestions.join(' ')).toContain('physical therapist');
    });

    it('should suggest for back injuries', () => {
      const prefs = createValidPreferences({ restrictions: { excludedExercises: [], excludedEquipment: [], sensitiveZones: [], injuries: ['lower back pain'] } });
      const result = validator.validatePreferences(prefs);
      expect(result.suggestions.join(' ')).toContain('back injuries');
    });

    it('should suggest for knee injuries', () => {
      const prefs = createValidPreferences({ restrictions: { excludedExercises: [], excludedEquipment: [], sensitiveZones: [], injuries: ['knee sprain'] } });
      const result = validator.validatePreferences(prefs);
      expect(result.suggestions.join(' ')).toContain('knee injuries');
    });

    it('should suggest for shoulder injuries', () => {
      const prefs = createValidPreferences({ restrictions: { excludedExercises: [], excludedEquipment: [], sensitiveZones: [], injuries: ['shoulder impingement'] } });
      const result = validator.validatePreferences(prefs);
      expect(result.suggestions.join(' ')).toContain('shoulder injuries');
    });

    it('should suggest marking sensitive zones', () => {
      const prefs = createValidPreferences({ restrictions: { excludedExercises: [], excludedEquipment: [], sensitiveZones: [], injuries: ['wrist pain'] } });
      const result = validator.validatePreferences(prefs);
      expect(result.suggestions.join(' ')).toContain('marking');
    });

    it('should error on invalid notification type', () => {
      const prefs = createValidPreferences({ notifications: { workoutReminders: 'yes' as any, achievements: true, weeklyProgress: true } });
      const result = validator.validatePreferences(prefs);
      expect(result.errors.join(' ')).toContain('workoutReminders');
    });

    it('should warn when reminders disabled', () => {
      const prefs = createValidPreferences({ notifications: { workoutReminders: false, achievements: true, weeklyProgress: true } });
      const result = validator.validatePreferences(prefs);
      expect(result.warnings.join(' ')).toContain('reminders');
    });

    it('should warn when all progress notifications disabled', () => {
      const prefs = createValidPreferences({ notifications: { workoutReminders: true, achievements: false, weeklyProgress: false } });
      const result = validator.validatePreferences(prefs);
      expect(result.warnings.join(' ')).toContain('progress notifications');
    });
  });

  describe('validateRestrictionUpdate', () => {
    it('should validate restriction update', () => {
      const result = validator.validateRestrictionUpdate({ excludedExercises: ['a'], excludedEquipment: [], sensitiveZones: [] }, { excludedExercises: ['a', 'b'] });
      expect(result.isValid).toBe(true);
    });

    it('should suggest when reducing exercises', () => {
      const result = validator.validateRestrictionUpdate({ excludedExercises: ['a', 'b'], excludedEquipment: [], sensitiveZones: [] }, { excludedExercises: ['a'] });
      expect(result.suggestions.join(' ')).toContain('Reducing');
    });

    it('should suggest when reducing equipment', () => {
      const result = validator.validateRestrictionUpdate({ excludedExercises: [], excludedEquipment: ['a', 'b'], sensitiveZones: [] }, { excludedEquipment: ['a'] });
      expect(result.suggestions.join(' ')).toContain('equipment');
    });

    it('should suggest when reducing sensitive zones', () => {
      const result = validator.validateRestrictionUpdate({ excludedExercises: [], excludedEquipment: [], sensitiveZones: ['a', 'b'] }, { sensitiveZones: ['a'] });
      expect(result.suggestions.join(' ')).toContain('sensitive');
    });
  });

  describe('getRecommendations', () => {
    it('should provide beginner recommendations', () => {
      const prefs = createValidPreferences({ profile: { experienceLevel: 'beginner' } });
      const recs = validator.getRecommendations(prefs);
      expect(recs.join(' ')).toContain('bodyweight');
    });

    it('should provide advanced recommendations', () => {
      const prefs = createValidPreferences({ profile: { experienceLevel: 'advanced' } });
      const recs = validator.getRecommendations(prefs);
      expect(recs.join(' ')).toContain('complex movements');
    });

    it('should provide weight loss recommendations', () => {
      const prefs = createValidPreferences({ profile: { goals: ['weight loss'] } });
      const recs = validator.getRecommendations(prefs);
      expect(recs.join(' ')).toContain('AMRAP');
    });

    it('should provide strength recommendations', () => {
      const prefs = createValidPreferences({ profile: { goals: ['strength'] } });
      const recs = validator.getRecommendations(prefs);
      expect(recs.join(' ')).toContain('weightlifting');
    });

    it('should provide barbell exclusion recommendations', () => {
      const prefs = createValidPreferences({ restrictions: { excludedExercises: [], excludedEquipment: ['barbell'], sensitiveZones: [] } });
      const recs = validator.getRecommendations(prefs);
      expect(recs.join(' ')).toContain('Dumbbell');
    });

    it('should provide knee sensitivity recommendations', () => {
      const prefs = createValidPreferences({ restrictions: { excludedExercises: [], excludedEquipment: [], sensitiveZones: ['knee'] } });
      const recs = validator.getRecommendations(prefs);
      expect(recs.join(' ')).toContain('Upper body');
    });
  });
});
