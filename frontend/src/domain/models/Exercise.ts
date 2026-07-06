export type ExerciseCategory = 'weightlifting' | 'gymnastics' | 'monostructural';
export type MovementPattern = 'squat' | 'hinge' | 'press' | 'pull' | 'run' | 'cycle' | 'row';
export type BodyZone = 'knee' | 'shoulder' | 'lumbar' | 'wrist' | 'ankle';

export interface Exercise {
  id: number;
  name: string;
  category: ExerciseCategory;
  equipment: string;
  movementPattern: MovementPattern;
  demoUrl: string;
  
  // For workout execution
  reps?: number;
  weight?: number;
  weightUnit?: 'kg' | 'lbs';
  distance?: number;
  distanceUnit?: 'meters' | 'km' | 'miles';
  calories?: number;
  time?: number; // in seconds
  
  // Metadata
  affectedZones?: BodyZone[];
  primaryMuscles?: string[];
  difficulty?: number; // 1-10 scale
  intensity?: number; // 0-1 scale
}

export interface ExerciseTemplate {
  id: number;
  name: string;
  category: ExerciseCategory;
  equipment: string;
  movementPattern: MovementPattern;
  demoUrl: string;
  affectedZones?: BodyZone[];
  primaryMuscles?: string[];
  
  // Prescription data
  rxWeights?: {
    male?: { kg: number; lbs: number };
    female?: { kg: number; lbs: number };
  };
  defaultMetric?: {
    type: 'reps' | 'distance' | 'calories' | 'time';
    value: number;
    unit?: string;
  };
  scalingOptions?: Array<{
    description: string;
    intensity: number; // 0-1 scale
    modifications: string[];
  }>;
}

export interface ExerciseSelection {
  template: ExerciseTemplate;
  prescription: {
    reps?: number;
    weight?: { value: number; unit: 'kg' | 'lbs' };
    distance?: { value: number; unit: 'meters' | 'km' | 'miles' };
    calories?: number;
    time?: number;
  };
  scaling?: {
    level: number; // 0-1 where 1 is RX
    description: string;
  };
}