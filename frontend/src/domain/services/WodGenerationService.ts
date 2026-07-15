import { Workout, WorkoutPreferences, WorkoutGenerationParams, WorkoutResult, WodType } from '../models/Workout';
import { Exercise, ExerciseTemplate, ExerciseSelection } from '../models/Exercise';

export interface IWodGenerationService {
  generateWorkout(params: WorkoutGenerationParams): Promise<WorkoutResult>;
  validatePreferences(preferences: WorkoutPreferences): ValidationResult;
  estimateWorkoutDuration(workout: Workout): number;
  adjustDifficulty(workout: Workout, targetDifficulty: number): Workout;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export class WodGenerationService implements IWodGenerationService {
  async generateWorkout(params: WorkoutGenerationParams): Promise<WorkoutResult> {
    const startTime = Date.now();
    
    try {
      // Validate preferences
      const validation = this.validatePreferences(params.preferences);
      if (!validation.isValid) {
        throw new Error(`Invalid preferences: ${validation.errors.join(', ')}`);
      }

      // Filter exercises based on preferences
      const availableExercises = this.filterExercises(params.exerciseCatalog, params.preferences);
      
      if (availableExercises.length < 3) {
        throw new Error('Not enough exercises available with current filters');
      }

      // Generate workout structure
      const workout = this.createWorkoutStructure(
        params.preferences.wodType,
        availableExercises,
        params.userSettings
      );

      const generationTime = Date.now() - startTime;

      return {
        workout,
        metadata: {
          generatedAt: new Date(),
          generationTime,
          optimized: false,
          seed: this.generateSeed(),
        },
      };
    } catch (error: any) {
      throw new Error(`Workout generation failed: ${error.message}`);
    }
  }

  validatePreferences(preferences: WorkoutPreferences): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validate workout type
    if (!['AMRAP', 'EMOM', 'For Time'].includes(preferences.wodType)) {
      errors.push('Invalid workout type');
    }

    // Validate excluded exercises
    if (preferences.excludedExercises && preferences.excludedExercises.length > 50) {
      warnings.push('Too many excluded exercises may limit workout variety');
    }

    // Validate body zones
    if (preferences.softOn && preferences.softOn.length > 3) {
      warnings.push('Multiple sensitive areas may significantly limit exercise selection');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }

  estimateWorkoutDuration(workout: Workout): number {
    const baseTime = workout.timeCap || 15; // minutes
    const setupTime = workout.exercises.length * 2; // 2 minutes setup per exercise
    const cooldownTime = 5; // minutes
    
    return baseTime + setupTime + cooldownTime;
  }

  adjustDifficulty(workout: Workout, targetDifficulty: number): Workout {
    // targetDifficulty: 0-1 scale where 0.5 is baseline RX
    const adjustedWorkout = { ...workout };
    
    adjustedWorkout.exercises = workout.exercises.map(exercise => {
      const adjustedExercise = { ...exercise };
      
      if (exercise.reps) {
        adjustedExercise.reps = Math.round(exercise.reps * (0.5 + targetDifficulty));
      }
      
      if (exercise.weight) {
        adjustedExercise.weight = Math.round(exercise.weight * (0.7 + (targetDifficulty * 0.6)));
      }
      
      if (exercise.distance) {
        adjustedExercise.distance = Math.round(exercise.distance * (0.5 + targetDifficulty));
      }
      
      return adjustedExercise;
    });

    // Adjust time cap for AMRAP/EMOM
    if (workout.type !== 'For Time' && workout.timeCap) {
      adjustedWorkout.timeCap = Math.round(workout.timeCap * (0.8 + (targetDifficulty * 0.4)));
    }

    // Adjust rounds for 'For Time'
    if (workout.type === 'For Time' && workout.rounds) {
      adjustedWorkout.rounds = Math.max(1, Math.round(workout.rounds * (0.7 + (targetDifficulty * 0.6))));
    }
    
    return adjustedWorkout;
  }

  private filterExercises(catalog: any[], preferences: WorkoutPreferences): ExerciseTemplate[] {
    // Convert catalog to ExerciseTemplate format and apply filters
    return catalog.filter(exercise => {
      // Exclude specific exercises
      if (preferences.excludedExercises?.includes(exercise.exercise_id) || 
          preferences.excludedExercises?.includes(exercise.name)) {
        return false;
      }

      // Exclude equipment
      if (preferences.excludedMaterials?.includes(exercise.equipment)) {
        return false;
      }

      // Exclude exercises affecting sensitive zones
      if (preferences.softOn?.length && exercise.affected_zones) {
        const hasNoteZone = exercise.affected_zones.some((zone: string) => 
          preferences.softOn?.includes(zone)
        );
        if (hasNoteZone) {
          return false;
        }
      }

      return true;
    }).map((entry) => this.catalogToTemplate(entry));
  }

  private catalogToTemplate(catalogEntry: any): ExerciseTemplate {
    return {
      id: catalogEntry.exercise_id,
      name: catalogEntry.name,
      category: catalogEntry.tag,
      equipment: catalogEntry.equipment,
      movementPattern: catalogEntry.movement_pattern || 'press',
      demoUrl: catalogEntry.demo_url,
      affectedZones: catalogEntry.affected_zones,
      primaryMuscles: catalogEntry.primary_muscle,
      rxWeights: catalogEntry.kg && catalogEntry.lbs ? {
        [catalogEntry.sex === 'M' ? 'male' : 'female']: {
          kg: catalogEntry.kg,
          lbs: catalogEntry.lbs,
        }
      } : undefined,
      defaultMetric: catalogEntry.default_metric ? {
        type: this.mapMetricType(catalogEntry.default_metric),
        value: catalogEntry.default_value,
        unit: catalogEntry.default_metric,
      } : undefined,
      scalingOptions: catalogEntry.scales,
    };
  }

  private mapMetricType(metric: string): 'reps' | 'distance' | 'calories' | 'time' {
    if (metric.includes('m') || metric.includes('km')) return 'distance';
    if (metric.includes('cal')) return 'calories';
    if (metric.includes('s') || metric.includes('min')) return 'time';
    return 'reps';
  }

  private createWorkoutStructure(
    type: WodType,
    exercises: ExerciseTemplate[],
    userSettings: any
  ): Workout {
    // Categorize exercises
    const categories = this.categorizeExercises(exercises);
    
    // Select exercises ensuring variety
    const selectedExercises = this.selectExercises(categories, type);
    
    // Create workout structure based on type
    const workout: Workout = {
      id: this.generateWorkoutId(),
      type,
      exercises: selectedExercises.map(selection => this.selectionToExercise(selection, userSettings)),
      createdAt: new Date(),
    };

    // Set time cap or rounds based on type
    switch (type) {
      case 'AMRAP':
        workout.timeCap = this.randomBetween(12, 20);
        break;
      case 'EMOM':
        const exerciseCount = selectedExercises.length;
        workout.timeCap = Math.ceil(this.randomBetween(10, 20) / exerciseCount) * exerciseCount;
        break;
      case 'For Time':
        workout.rounds = this.randomBetween(3, 5);
        break;
    }

    return workout;
  }

  private categorizeExercises(exercises: ExerciseTemplate[]): Record<string, ExerciseTemplate[]> {
    return exercises.reduce((acc, exercise) => {
      if (!acc[exercise.category]) {
        acc[exercise.category] = [];
      }
      acc[exercise.category].push(exercise);
      return acc;
    }, {} as Record<string, ExerciseTemplate[]>);
  }

  private selectExercises(categories: Record<string, ExerciseTemplate[]>, type: WodType): ExerciseSelection[] {
    const selections: ExerciseSelection[] = [];
    const targetCount = type === 'EMOM' ? 3 : 4;

    // Ensure variety across categories
    const categoryKeys = Object.keys(categories);
    const selectedTemplates = new Set<number>();

    for (let i = 0; i < targetCount && categoryKeys.length > 0; i++) {
      const categoryIndex = i % categoryKeys.length;
      const category = categoryKeys[categoryIndex];
      const availableInCategory = categories[category].filter(ex => !selectedTemplates.has(ex.id));
      
      if (availableInCategory.length > 0) {
        const template = availableInCategory[Math.floor(Math.random() * availableInCategory.length)];
        selectedTemplates.add(template.id);
        
        selections.push({
          template,
          prescription: this.generatePrescription(template, type),
          scaling: {
            level: 1, // RX level
            description: 'RX',
          },
        });
      }
    }

    return selections;
  }

  private generatePrescription(template: ExerciseTemplate, type: WodType): any {
    const prescription: any = {};

    // Generate reps for weightlifting/gymnastics
    if (template.category === 'weightlifting' || template.category === 'gymnastics') {
      prescription.reps = this.randomBetween(6, 15);
      
      // Add weight for weightlifting
      if (template.category === 'weightlifting' && template.rxWeights) {
        const weights = template.rxWeights.male || template.rxWeights.female;
        if (weights) {
          prescription.weight = {
            value: weights.kg,
            unit: 'kg' as const,
          };
        }
      }
    }

    // Generate metrics for monostructural
    if (template.category === 'monostructural' && template.defaultMetric) {
      switch (template.defaultMetric.type) {
        case 'distance':
          prescription.distance = {
            value: template.defaultMetric.value,
            unit: template.defaultMetric.unit || 'meters',
          };
          break;
        case 'calories':
          prescription.calories = template.defaultMetric.value;
          break;
        case 'time':
          prescription.time = template.defaultMetric.value;
          break;
        default:
          prescription.reps = template.defaultMetric.value;
      }
    }

    return prescription;
  }

  private selectionToExercise(selection: ExerciseSelection, userSettings: any): Exercise {
    const { template, prescription } = selection;
    
    return {
      id: template.id,
      name: template.name,
      category: template.category,
      equipment: template.equipment,
      movementPattern: template.movementPattern,
      demoUrl: template.demoUrl,
      reps: prescription.reps,
      weight: prescription.weight?.value,
      weightUnit: prescription.weight?.unit,
      distance: prescription.distance?.value,
      distanceUnit: prescription.distance?.unit,
      calories: prescription.calories,
      time: prescription.time,
      affectedZones: template.affectedZones,
      primaryMuscles: template.primaryMuscles,
    };
  }

  private randomBetween(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  private generateWorkoutId(): string {
    return `wod_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateSeed(): string {
    return Math.random().toString(36).substr(2, 12);
  }
}