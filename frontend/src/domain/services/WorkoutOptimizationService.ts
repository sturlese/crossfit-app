import { Workout, WorkoutResult } from '../models/Workout';

export interface IWorkoutOptimizationService {
  optimizeWorkout(workout: Workout): Promise<OptimizationResult>;
  validateOptimization(original: Workout, optimized: Workout): ValidationResult;
  calculateOptimizationScore(original: Workout, optimized: Workout): number;
}

export interface OptimizationResult {
  success: boolean;
  optimizedWorkout?: Workout;
  changes?: OptimizationChange[];
  score?: number;
  error?: string;
}

export interface OptimizationChange {
  type: 'reps' | 'weight' | 'timeCap' | 'rounds' | 'exercise';
  exercise?: string;
  field: string;
  oldValue: any;
  newValue: any;
  reason: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export class WorkoutOptimizationService implements IWorkoutOptimizationService {
  private readonly optimizationEndpoint: string;
  private readonly timeout: number;

  constructor(config: { endpoint: string; timeout?: number }) {
    this.optimizationEndpoint = config.endpoint;
    this.timeout = config.timeout || 15000;
  }

  async optimizeWorkout(workout: Workout): Promise<OptimizationResult> {
    try {
      // Prepare workout data for optimization
      const optimizationRequest = this.prepareOptimizationRequest(workout);
      
      // Call external optimization service
      const optimizedData = await this.callOptimizationService(optimizationRequest);
      
      // Parse and validate the optimized workout
      const optimizedWorkout = this.parseOptimizedWorkout(optimizedData, workout);
      
      // Validate the optimization
      const validation = this.validateOptimization(workout, optimizedWorkout);
      
      if (!validation.isValid) {
        return {
          success: false,
          error: `Optimization validation failed: ${validation.errors.join(', ')}`,
        };
      }

      // Calculate optimization changes
      const changes = this.calculateChanges(workout, optimizedWorkout);
      const score = this.calculateOptimizationScore(workout, optimizedWorkout);

      return {
        success: true,
        optimizedWorkout,
        changes,
        score,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Optimization failed',
      };
    }
  }

  validateOptimization(original: Workout, optimized: Workout): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Basic structure validation
    if (original.type !== optimized.type) {
      errors.push('Workout type cannot be changed during optimization');
    }

    if (original.exercises.length !== optimized.exercises.length) {
      errors.push('Number of exercises cannot be changed during optimization');
    }

    // Exercise validation
    for (let i = 0; i < original.exercises.length; i++) {
      const originalEx = original.exercises[i];
      const optimizedEx = optimized.exercises[i];

      if (originalEx.id !== optimizedEx.id) {
        errors.push(`Exercise ${i + 1}: Exercise cannot be replaced during optimization`);
      }

      // Validate rep ranges
      if (optimizedEx.reps && (optimizedEx.reps < 1 || optimizedEx.reps > 100)) {
        errors.push(`Exercise ${i + 1}: Reps must be between 1 and 100`);
      }

      // Validate weight changes (shouldn't exceed 200% of original)
      if (originalEx.weight && optimizedEx.weight) {
        const weightRatio = optimizedEx.weight / originalEx.weight;
        if (weightRatio > 2.0 || weightRatio < 0.3) {
          warnings.push(`Exercise ${i + 1}: Weight change is significant (${Math.round(weightRatio * 100)}%)`);
        }
      }
    }

    // Time cap validation
    if (optimized.timeCap) {
      if (optimized.timeCap < 5 || optimized.timeCap > 60) {
        errors.push('Time cap must be between 5 and 60 minutes');
      }
      
      if (original.timeCap && optimized.timeCap > original.timeCap * 1.5) {
        warnings.push('Time cap increased significantly');
      }
    }

    // Rounds validation
    if (optimized.rounds) {
      if (optimized.rounds < 1 || optimized.rounds > 10) {
        errors.push('Rounds must be between 1 and 10');
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }

  calculateOptimizationScore(original: Workout, optimized: Workout): number {
    let score = 0.5; // Base score

    // Calculate change magnitude
    let totalChanges = 0;
    let beneficialChanges = 0;

    // Compare exercises
    for (let i = 0; i < original.exercises.length; i++) {
      const originalEx = original.exercises[i];
      const optimizedEx = optimized.exercises[i];

      // Rep changes
      if (originalEx.reps !== optimizedEx.reps) {
        totalChanges++;
        // Moderate rep adjustments are generally good
        const repDiff = Math.abs((optimizedEx.reps || 0) - (originalEx.reps || 0));
        if (repDiff <= 3) beneficialChanges++;
      }

      // Weight changes
      if (originalEx.weight !== optimizedEx.weight) {
        totalChanges++;
        // Slight weight adjustments are good
        const weightRatio = (optimizedEx.weight || 0) / (originalEx.weight || 1);
        if (weightRatio >= 0.8 && weightRatio <= 1.2) beneficialChanges++;
      }
    }

    // Time cap changes
    if (original.timeCap !== optimized.timeCap) {
      totalChanges++;
      if (original.timeCap && optimized.timeCap) {
        const timeRatio = optimized.timeCap / original.timeCap;
        if (timeRatio >= 0.9 && timeRatio <= 1.1) beneficialChanges++;
      }
    }

    // Rounds changes
    if (original.rounds !== optimized.rounds) {
      totalChanges++;
      const roundsDiff = Math.abs((optimized.rounds || 0) - (original.rounds || 0));
      if (roundsDiff <= 1) beneficialChanges++;
    }

    // Calculate score based on beneficial vs total changes
    if (totalChanges > 0) {
      const beneficialRatio = beneficialChanges / totalChanges;
      score = 0.3 + (beneficialRatio * 0.7); // Score between 0.3 and 1.0
    }

    // Bonus for having some optimization
    if (totalChanges > 0) {
      score += 0.1;
    }

    return Math.max(0, Math.min(1, score));
  }

  private prepareOptimizationRequest(workout: Workout): any {
    return {
      workout: {
        id: workout.id,
        type: workout.type,
        exercises: workout.exercises.map(ex => ({
          id: ex.id,
          name: ex.name,
          reps: ex.reps,
          weight: ex.weight,
          weightUnit: ex.weightUnit,
          distance: ex.distance,
          distanceUnit: ex.distanceUnit,
          calories: ex.calories,
          time: ex.time,
        })),
        timeCap: workout.timeCap,
        rounds: workout.rounds,
      },
      preferences: {
        targetDuration: this.estimateTargetDuration(workout),
        difficulty: 'intermediate',
        focus: 'balanced',
      },
    };
  }

  private async callOptimizationService(request: any): Promise<any> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(this.optimizationEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.getAuthToken()}`,
        },
        body: JSON.stringify(request),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Optimization service error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error: any) {
      clearTimeout(timeoutId);
      
      if (error.name === 'AbortError') {
        throw new Error('Optimization timeout');
      }
      
      throw error;
    }
  }

  private parseOptimizedWorkout(data: any, original: Workout): Workout {
    const optimized = { ...original };

    // Update exercises
    if (data.exercises) {
      optimized.exercises = original.exercises.map((ex, index) => {
        const optimizedEx = data.exercises[index];
        if (!optimizedEx) return ex;

        return {
          ...ex,
          reps: optimizedEx.reps ?? ex.reps,
          weight: optimizedEx.weight ?? ex.weight,
          distance: optimizedEx.distance ?? ex.distance,
          calories: optimizedEx.calories ?? ex.calories,
          time: optimizedEx.time ?? ex.time,
        };
      });
    }

    // Update time cap and rounds
    if (data.timeCap !== undefined) {
      optimized.timeCap = data.timeCap;
    }
    
    if (data.rounds !== undefined) {
      optimized.rounds = data.rounds;
    }

    return optimized;
  }

  private calculateChanges(original: Workout, optimized: Workout): OptimizationChange[] {
    const changes: OptimizationChange[] = [];

    // Exercise changes
    for (let i = 0; i < original.exercises.length; i++) {
      const originalEx = original.exercises[i];
      const optimizedEx = optimized.exercises[i];

      if (originalEx.reps !== optimizedEx.reps) {
        changes.push({
          type: 'reps',
          exercise: originalEx.name,
          field: 'reps',
          oldValue: originalEx.reps,
          newValue: optimizedEx.reps,
          reason: 'Optimized for better workout flow',
        });
      }

      if (originalEx.weight !== optimizedEx.weight) {
        changes.push({
          type: 'weight',
          exercise: originalEx.name,
          field: 'weight',
          oldValue: originalEx.weight,
          newValue: optimizedEx.weight,
          reason: 'Adjusted for target difficulty',
        });
      }
    }

    // Time cap changes
    if (original.timeCap !== optimized.timeCap) {
      changes.push({
        type: 'timeCap',
        field: 'timeCap',
        oldValue: original.timeCap,
        newValue: optimized.timeCap,
        reason: 'Optimized workout duration',
      });
    }

    // Rounds changes
    if (original.rounds !== optimized.rounds) {
      changes.push({
        type: 'rounds',
        field: 'rounds',
        oldValue: original.rounds,
        newValue: optimized.rounds,
        reason: 'Balanced workout volume',
      });
    }

    return changes;
  }

  private estimateTargetDuration(workout: Workout): number {
    // Estimate based on workout type and structure
    const baseTime = workout.timeCap || 15;
    const setupTime = workout.exercises.length * 1.5;
    return baseTime + setupTime;
  }

  private getAuthToken(): string {
    // This would typically come from the auth service
    // For now, return a placeholder
    return 'optimization-service-token';
  }
}