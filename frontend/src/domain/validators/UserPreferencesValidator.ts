import { UserPreferences } from '../models/User';

export interface PreferencesValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  suggestions: string[];
}

export class UserPreferencesValidator {
  validatePreferences(preferences: UserPreferences): PreferencesValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    const suggestions: string[] = [];

    // Validate units
    this.validateUnits(preferences.units, errors, warnings);
    
    // Validate profile
    this.validateProfile(preferences.profile, errors, warnings, suggestions);
    
    // Validate restrictions
    this.validateRestrictions(preferences.restrictions, errors, warnings, suggestions);
    
    // Validate notifications
    this.validateNotifications(preferences.notifications, errors, warnings);

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      suggestions,
    };
  }

  private validateUnits(
    units: UserPreferences['units'],
    errors: string[],
    warnings: string[]
  ): void {
    if (!['kg', 'lbs'].includes(units.weight)) {
      errors.push('Invalid weight unit. Must be "kg" or "lbs"');
    }

    if (!['km', 'miles'].includes(units.distance)) {
      errors.push('Invalid distance unit. Must be "km" or "miles"');
    }
  }

  private validateProfile(
    profile: UserPreferences['profile'],
    errors: string[],
    warnings: string[],
    suggestions: string[]
  ): void {
    // Validate sex
    if (profile.sex && !['M', 'F'].includes(profile.sex)) {
      errors.push('Invalid sex value. Must be "M" or "F"');
    }

    // Validate experience level
    if (profile.experienceLevel) {
      const validLevels = ['beginner', 'intermediate', 'advanced'];
      if (!validLevels.includes(profile.experienceLevel)) {
        errors.push('Invalid experience level. Must be "beginner", "intermediate", or "advanced"');
      }
    } else {
      suggestions.push('Setting an experience level will help personalize your workouts');
    }

    // Validate goals
    if (profile.goals) {
      if (profile.goals.length === 0) {
        warnings.push('No fitness goals specified');
      } else if (profile.goals.length > 5) {
        warnings.push('Too many goals may dilute focus. Consider prioritizing 2-3 main goals');
      }

      // Check for conflicting goals
      const hasStrengthGoal = profile.goals.some(goal => 
        goal.toLowerCase().includes('strength') || goal.toLowerCase().includes('muscle')
      );
      const hasEnduranceGoal = profile.goals.some(goal => 
        goal.toLowerCase().includes('endurance') || goal.toLowerCase().includes('cardio')
      );
      
      if (hasStrengthGoal && hasEnduranceGoal) {
        suggestions.push('Balancing strength and endurance goals. Consider periodization in your training');
      }
    } else {
      suggestions.push('Adding fitness goals will help customize your workout recommendations');
    }
  }

  private validateRestrictions(
    restrictions: UserPreferences['restrictions'],
    errors: string[],
    warnings: string[],
    suggestions: string[]
  ): void {
    // Validate excluded exercises
    if (restrictions.excludedExercises.length > 30) {
      warnings.push('Very high number of excluded exercises may significantly limit workout variety');
    } else if (restrictions.excludedExercises.length > 15) {
      warnings.push('High number of excluded exercises may limit workout variety');
    }

    // Validate excluded equipment
    const commonEquipment = ['barbell', 'dumbbell', 'kettlebell', 'bodyweight'];
    const excludedCommonEquipment = restrictions.excludedEquipment.filter(eq => 
      commonEquipment.includes(eq.toLowerCase())
    );
    
    if (excludedCommonEquipment.length >= 3) {
      warnings.push('Excluding multiple common equipment types will significantly limit exercise options');
    }

    if (restrictions.excludedEquipment.includes('bodyweight')) {
      warnings.push('Excluding bodyweight exercises will eliminate many gymnastics movements');
    }

    // Validate sensitive body zones
    if (restrictions.sensitiveZones.length > 3) {
      warnings.push('Multiple sensitive body zones may significantly limit exercise selection');
      suggestions.push('Consider consulting with a healthcare provider about your restrictions');
    }

    // Validate injuries
    if (restrictions.injuries && restrictions.injuries.length > 0) {
      suggestions.push('For injury-specific modifications, consider consulting with a physical therapist');
      
      // Check for common injury patterns
      const hasBackInjury = restrictions.injuries.some(injury => 
        injury.toLowerCase().includes('back') || injury.toLowerCase().includes('spine')
      );
      const hasKneeInjury = restrictions.injuries.some(injury => 
        injury.toLowerCase().includes('knee')
      );
      const hasShoulderInjury = restrictions.injuries.some(injury => 
        injury.toLowerCase().includes('shoulder')
      );

      if (hasBackInjury) {
        suggestions.push('For back injuries, focus on proper warm-up and avoid heavy overhead movements initially');
      }
      if (hasKneeInjury) {
        suggestions.push('For knee injuries, consider low-impact alternatives and proper warm-up');
      }
      if (hasShoulderInjury) {
        suggestions.push('For shoulder injuries, avoid overhead movements until cleared by a healthcare provider');
      }
    }

    // Check for consistency between injuries and sensitive zones
    if (restrictions.injuries && restrictions.sensitiveZones.length === 0) {
      suggestions.push('Consider marking relevant body zones as sensitive based on your injury history');
    }
  }

  private validateNotifications(
    notifications: UserPreferences['notifications'],
    errors: string[],
    warnings: string[]
  ): void {
    // Validate notification types
    const notificationKeys = ['workoutReminders', 'achievements', 'weeklyProgress'];
    
    for (const key of notificationKeys) {
      if (typeof notifications[key as keyof typeof notifications] !== 'boolean') {
        errors.push(`Invalid notification preference for ${key}. Must be boolean`);
      }
    }

    // Provide suggestions based on notification preferences
    if (!notifications.workoutReminders) {
      warnings.push('Workout reminders are disabled. This may affect consistency');
    }

    if (!notifications.achievements && !notifications.weeklyProgress) {
      warnings.push('All progress notifications are disabled. You may miss motivation opportunities');
    }
  }

  validateRestrictionUpdate(
    currentRestrictions: UserPreferences['restrictions'],
    newRestrictions: Partial<UserPreferences['restrictions']>
  ): PreferencesValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    const suggestions: string[] = [];

    // Merge current and new restrictions
    const mergedRestrictions = { ...currentRestrictions, ...newRestrictions };

    // Check if removing restrictions
    if (newRestrictions.excludedExercises && 
        newRestrictions.excludedExercises.length < currentRestrictions.excludedExercises.length) {
      suggestions.push('Great! Reducing restrictions will increase workout variety');
    }

    if (newRestrictions.excludedEquipment && 
        newRestrictions.excludedEquipment.length < currentRestrictions.excludedEquipment.length) {
      suggestions.push('Adding equipment options will enhance your workout possibilities');
    }

    if (newRestrictions.sensitiveZones && 
        newRestrictions.sensitiveZones.length < currentRestrictions.sensitiveZones.length) {
      suggestions.push('Reducing sensitive areas will allow for more exercise variety');
    }

    // Validate the merged restrictions
    this.validateRestrictions(mergedRestrictions, errors, warnings, suggestions);

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      suggestions,
    };
  }

  getRecommendations(preferences: UserPreferences): string[] {
    const recommendations: string[] = [];

    // Experience-based recommendations
    if (preferences.profile.experienceLevel === 'beginner') {
      recommendations.push('Start with bodyweight exercises and gradually add equipment');
      recommendations.push('Focus on proper form over intensity initially');
    } else if (preferences.profile.experienceLevel === 'advanced') {
      recommendations.push('Consider adding complex movements and higher intensity workouts');
      recommendations.push('Experiment with different workout types to prevent plateaus');
    }

    // Goal-based recommendations
    if (preferences.profile.goals?.includes('weight loss')) {
      recommendations.push('AMRAP and EMOM workouts are excellent for burning calories');
    }
    
    if (preferences.profile.goals?.includes('strength')) {
      recommendations.push('Focus on weightlifting movements with progressive overload');
    }

    // Restriction-based recommendations
    if (preferences.restrictions.excludedEquipment.includes('barbell')) {
      recommendations.push('Dumbbell and kettlebell exercises can provide similar benefits');
    }

    if (preferences.restrictions.sensitiveZones.includes('knee')) {
      recommendations.push('Upper body and core-focused workouts may be ideal');
    }

    return recommendations;
  }
}