import { ExerciseTemplate, ExerciseSelection, ExerciseCategory } from '../models/Exercise';
import { WorkoutPreferences } from '../models/Workout';
import { createLogger } from '../../services/logging';

const log = createLogger('ExerciseSelection');

export interface IExerciseSelectionService {
  selectExercises(
    availableExercises: ExerciseTemplate[],
    preferences: WorkoutPreferences,
    count: number
  ): ExerciseSelection[];
  
  ensureVariety(exercises: ExerciseTemplate[]): ExerciseTemplate[];
  calculateSelectionScore(exercise: ExerciseTemplate, preferences: WorkoutPreferences): number;
  applyConstraints(exercises: ExerciseTemplate[], constraints: SelectionConstraints): ExerciseTemplate[];
}

export interface SelectionConstraints {
  maxPerCategory?: Record<ExerciseCategory, number>;
  requiredCategories?: ExerciseCategory[];
  maxSameEquipment?: number;
  maxSameMovementPattern?: number;
}

export class ExerciseSelectionService implements IExerciseSelectionService {
  selectExercises(
    availableExercises: ExerciseTemplate[],
    preferences: WorkoutPreferences,
    count: number
  ): ExerciseSelection[] {
    const constraints: SelectionConstraints = {
      maxPerCategory: {
        weightlifting: Math.ceil(count * 0.6),
        gymnastics: Math.ceil(count * 0.6),
        monostructural: Math.max(1, Math.ceil(count * 0.4)),
      },
      requiredCategories: ['weightlifting'],
      maxSameEquipment: Math.max(1, Math.floor(count / 2)),
      maxSameMovementPattern: Math.max(1, Math.floor(count / 2)),
    };

    const constrainedExercises = this.applyConstraints(availableExercises, constraints);
    const variedExercises = this.ensureVariety(constrainedExercises);

    const scoredExercises = variedExercises
      .map(exercise => ({
        exercise,
        score: this.calculateSelectionScore(exercise, preferences),
      }))
      .sort((a, b) => b.score - a.score);

    const selected: ExerciseTemplate[] = [];
    const categoryCount: Record<string, number> = {};
    const equipmentCount: Record<string, number> = {};
    const movementCount: Record<string, number> = {};

    for (const { exercise } of scoredExercises) {
      if (selected.length >= count) break;

      const currentCategoryCount = categoryCount[exercise.category] || 0;
      const maxForCategory = constraints.maxPerCategory?.[exercise.category] || count;
      if (currentCategoryCount >= maxForCategory) continue;

      const currentEquipmentCount = equipmentCount[exercise.equipment] || 0;
      if (currentEquipmentCount >= (constraints.maxSameEquipment || count)) continue;

      const currentMovementCount = movementCount[exercise.movementPattern] || 0;
      if (currentMovementCount >= (constraints.maxSameMovementPattern || count)) continue;

      selected.push(exercise);
      categoryCount[exercise.category] = currentCategoryCount + 1;
      equipmentCount[exercise.equipment] = currentEquipmentCount + 1;
      movementCount[exercise.movementPattern] = currentMovementCount + 1;
    }

    return selected.map(exercise => ({
      template: exercise,
      prescription: this.generateBasicPrescription(exercise),
      scaling: {
        level: 1,
        description: 'RX',
      },
    }));
  }

  ensureVariety(exercises: ExerciseTemplate[]): ExerciseTemplate[] {
    const byCategory = exercises.reduce((acc, exercise) => {
      if (!acc[exercise.category]) {
        acc[exercise.category] = [];
      }
      acc[exercise.category].push(exercise);
      return acc;
    }, {} as Record<ExerciseCategory, ExerciseTemplate[]>);

    // Seed with one exercise from each available category, then fill the rest
    const varied: ExerciseTemplate[] = [];
    const categories = Object.keys(byCategory) as ExerciseCategory[];

    categories.forEach(category => {
      const categoryExercises = byCategory[category];
      if (categoryExercises.length > 0) {
        const randomIndex = Math.floor(Math.random() * categoryExercises.length);
        varied.push(categoryExercises[randomIndex]);
      }
    });

    const remaining = exercises.filter(ex => !varied.find(v => v.id === ex.id));
    varied.push(...remaining);

    return varied;
  }

  calculateSelectionScore(exercise: ExerciseTemplate, preferences: WorkoutPreferences): number {
    let score = 0.5; // Base score

    // Boost score for preferred categories based on workout type
    if (preferences.wodType === 'AMRAP') {
      if (exercise.category === 'weightlifting') score += 0.3;
      if (exercise.category === 'gymnastics') score += 0.2;
    } else if (preferences.wodType === 'EMOM') {
      if (exercise.category === 'weightlifting') score += 0.4;
      if (exercise.category === 'monostructural') score += 0.1;
    } else if (preferences.wodType === 'For Time') {
      if (exercise.category === 'gymnastics') score += 0.3;
      if (exercise.category === 'monostructural') score += 0.2;
    }

    // Penalize if affects sensitive zones
    if (preferences.softOn?.length && exercise.affectedZones) {
      const affectedSensitiveZones = exercise.affectedZones.filter(zone => 
        preferences.softOn?.includes(zone)
      );
      score -= affectedSensitiveZones.length * 0.3;
    }

    // Add variety bonus for uncommon equipment
    const commonEquipment = ['bodyweight', 'barbell', 'dumbbell'];
    if (!commonEquipment.includes(exercise.equipment.toLowerCase())) {
      score += 0.1;
    }

    // Add randomness to prevent same selections
    score += (Math.random() - 0.5) * 0.2;

    return Math.max(0, Math.min(1, score));
  }

  applyConstraints(exercises: ExerciseTemplate[], constraints: SelectionConstraints): ExerciseTemplate[] {
    let filtered = [...exercises];

    // Filter by required categories
    if (constraints.requiredCategories?.length) {
      const hasRequired = constraints.requiredCategories.every(category =>
        filtered.some(ex => ex.category === category)
      );

      if (!hasRequired) {
        log.warn('Cannot satisfy required categories constraint');
      }
    }

    return filtered;
  }

  private generateBasicPrescription(exercise: ExerciseTemplate): any {
    const prescription: any = {};

    if (exercise.category === 'weightlifting' || exercise.category === 'gymnastics') {
      prescription.reps = this.randomBetween(6, 15);
    }

    if (exercise.defaultMetric) {
      switch (exercise.defaultMetric.type) {
        case 'distance':
          prescription.distance = {
            value: exercise.defaultMetric.value,
            unit: exercise.defaultMetric.unit,
          };
          break;
        case 'calories':
          prescription.calories = exercise.defaultMetric.value;
          break;
        case 'time':
          prescription.time = exercise.defaultMetric.value;
          break;
      }
    }

    if (exercise.rxWeights) {
      const weights = exercise.rxWeights.male || exercise.rxWeights.female;
      if (weights) {
        prescription.weight = {
          value: weights.kg,
          unit: 'kg',
        };
      }
    }

    return prescription;
  }

  private randomBetween(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
}