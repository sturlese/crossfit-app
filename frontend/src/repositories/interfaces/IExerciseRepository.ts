import { ExerciseTag } from '../../types/wod';

export interface ExerciseCatalogEntry {
  exercise_id: number;
  name: string;
  equipment: string;
  demo_url: string;
  tag: ExerciseTag;
  kg?: number;
  lbs?: number;
  sex?: 'M' | 'F';
  default_metric?: string;
  default_value?: number;
  affected_zones?: string[];
  movement_pattern?: string;
  primary_muscle?: string[];
  scales?: Array<{
    description: string;
    relative_intensity: number;
  }>;
  active?: boolean;
}

export interface ExerciseFilters {
  tag?: ExerciseTag;
  equipment?: string[];
  excludeZones?: string[];
  sex?: 'M' | 'F';
  active?: boolean;
}

export interface IExerciseRepository {
  getExerciseCatalog(filters?: ExerciseFilters): Promise<ExerciseCatalogEntry[]>;
  getExerciseById(id: number): Promise<ExerciseCatalogEntry | null>;
  getExercisesByTag(tag: ExerciseTag): Promise<ExerciseCatalogEntry[]>;
  getAvailableEquipment(): Promise<string[]>;
  getAvailableTags(): Promise<ExerciseTag[]>;
}
