export interface User {
  id: string;
  email?: string;
  name?: string;
  provider: 'apple' | 'google' | 'dev';
  createdAt: Date;
  lastLoginAt: Date;
}

export interface UserPreferences {
  units: {
    weight: 'kg' | 'lbs';
    distance: 'km' | 'miles';
  };
  profile: {
    sex?: 'M' | 'F';
    experienceLevel?: 'beginner' | 'intermediate' | 'advanced';
    goals?: string[];
  };
  restrictions: {
    excludedExercises: (string | number)[];
    excludedEquipment: string[];
    sensitiveZones: string[];
    injuries?: string[];
  };
  notifications: {
    workoutReminders: boolean;
    achievements: boolean;
    weeklyProgress: boolean;
  };
}

export interface UserStats {
  totalWorkouts: number;
  totalTimeMinutes: number;
  averageWorkoutTime: number;
  favoriteWorkoutType: string;
  currentStreak: number;
  longestStreak: number;
  workoutsThisWeek: number;
  workoutsThisMonth: number;
}

export interface UserProgress {
  level: number;
  experiencePoints: number;
  achievements: Achievement[];
  personalRecords: PersonalRecord[];
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt: Date;
  category: 'consistency' | 'strength' | 'endurance' | 'milestone';
}

export interface PersonalRecord {
  id: string;
  exerciseName: string;
  metric: 'weight' | 'time' | 'reps' | 'distance';
  value: number;
  unit: string;
  achievedAt: Date;
  workoutId: string;
}