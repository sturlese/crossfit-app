import { AuthState, AuthResult, AuthProvider } from '../../src/services/auth/interfaces/types';
import { IUserRepository, UserSettings } from '../../src/repositories/interfaces/IUserRepository';
import { IWorkoutRepository, WorkoutHistoryEntry, SaveWorkoutParams } from '../../src/repositories/interfaces/IWorkoutRepository';
import { IExerciseRepository, ExerciseCatalogEntry, ExerciseFilters } from '../../src/repositories/interfaces/IExerciseRepository';
import { ExerciseTag } from '../../src/types/wod';

// Define IAuthService interface inline since it's not exported from the types file
interface IAuthService {
  currentState: AuthState;
  initialize(): Promise<void>;
  signIn(provider: AuthProvider): Promise<AuthResult>;
  signOut(): Promise<void>;
  getCurrentUser(): Promise<AuthState['user']>;
  refreshSession(): Promise<AuthResult>;
  onAuthStateChanged(callback: (state: AuthState) => void): () => void;
  getAvailableProviders(): AuthProvider[];
  isProviderAvailable(provider: AuthProvider): boolean;
}

// Mock Auth Service
export class MockAuthService implements IAuthService {
  private _currentState: AuthState = {
    user: null,
    isLoading: false,
    isAuthenticated: false,
    error: null,
  };

  private _listeners: Set<(state: AuthState) => void> = new Set();

  get currentState(): AuthState {
    return { ...this._currentState };
  }

  async initialize(): Promise<void> {
    this._updateState({ isLoading: false });
  }

  async signIn(provider: AuthProvider): Promise<AuthResult> {
    const user = {
      id: 'test-user-123',
      email: 'test@example.com',
      name: 'Test User',
      provider,
    };

    this._updateState({
      user,
      isAuthenticated: true,
      isLoading: false,
      error: null,
    });

    return { success: true, user };
  }

  async signOut(): Promise<void> {
    this._updateState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
  }

  async getCurrentUser() {
    return this._currentState.user;
  }

  async refreshSession(): Promise<AuthResult> {
    if (this._currentState.user) {
      return { success: true, user: this._currentState.user };
    }
    return { success: false, error: { code: 'NO_USER', message: 'No user to refresh' } };
  }

  onAuthStateChanged(callback: (state: AuthState) => void): () => void {
    this._listeners.add(callback);
    callback(this.currentState);
    return () => {
      this._listeners.delete(callback);
    };
  }

  getAvailableProviders(): AuthProvider[] {
    return ['apple', 'google', 'dev'];
  }

  isProviderAvailable(provider: AuthProvider): boolean {
    return ['apple', 'google', 'dev'].includes(provider);
  }

  // Test utilities
  mockAuthState(state: Partial<AuthState>): void {
    this._updateState(state);
  }

  private _updateState(updates: Partial<AuthState>): void {
    this._currentState = { ...this._currentState, ...updates };
    this._listeners.forEach(listener => listener(this.currentState));
  }
}

// Mock User Repository
export class MockUserRepository implements IUserRepository {
  private users: Map<string, UserSettings> = new Map();

  async getSettings(userId: string): Promise<UserSettings | null> {
    return this.users.get(userId) || null;
  }

  async saveSettings(userId: string, settings: Partial<UserSettings>): Promise<UserSettings> {
    const fullSettings: UserSettings = {
      id: `settings-${userId}`,
      user_id: userId,
      units_weight: settings.units_weight || 'kg',
      units_distance: settings.units_distance || 'km',
      sex: settings.sex,
      language: settings.language,
      onboarding_completed: settings.onboarding_completed,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    this.users.set(userId, fullSettings);
    return fullSettings;
  }

  async updateSettings(userId: string, settings: Partial<UserSettings>): Promise<UserSettings> {
    const existing = this.users.get(userId);
    if (!existing) {
      throw new Error('Settings not found');
    }

    const updated = {
      ...existing,
      ...settings,
      updated_at: new Date().toISOString(),
    };

    this.users.set(userId, updated);
    return updated;
  }

  async deleteSettings(userId: string): Promise<void> {
    this.users.delete(userId);
  }

  // Test utilities
  mockUserSettings(userId: string, settings: UserSettings): void {
    this.users.set(userId, settings);
  }

  clearMockData(): void {
    this.users.clear();
  }
}

// Mock Workout Repository
export class MockWorkoutRepository implements IWorkoutRepository {
  private workouts: Map<string, WorkoutHistoryEntry> = new Map();

  async getHistory(userId: string, limit = 20, offset = 0): Promise<WorkoutHistoryEntry[]> {
    const userWorkouts = Array.from(this.workouts.values())
      .filter(w => w.user_id === userId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(offset, offset + limit);
    
    return userWorkouts;
  }

  async saveWorkout(params: SaveWorkoutParams): Promise<WorkoutHistoryEntry> {
    const workout: WorkoutHistoryEntry = {
      id: `workout-${Date.now()}`,
      user_id: params.userId,
      wod_id: params.wod.id || '',
      wod_type: params.wod.wodType,
      exercises: params.wod.exercises,
      time_cap: params.wod.timeCap,
      rounds: params.wod.rounds,
      created_at: new Date().toISOString(),
      completed_at: params.completedAt,
      completed_time: params.completedTime,
    };

    this.workouts.set(workout.id, workout);
    return workout;
  }

  async getWorkout(workoutId: string): Promise<WorkoutHistoryEntry | null> {
    return this.workouts.get(workoutId) || null;
  }

  async updateWorkout(workoutId: string, updates: Partial<WorkoutHistoryEntry>): Promise<WorkoutHistoryEntry> {
    const existing = this.workouts.get(workoutId);
    if (!existing) {
      throw new Error('Workout not found');
    }

    const updated = { ...existing, ...updates };
    this.workouts.set(workoutId, updated);
    return updated;
  }

  async deleteWorkout(workoutId: string): Promise<void> {
    this.workouts.delete(workoutId);
  }

  async getWorkoutStats(userId: string): Promise<{ totalWorkouts: number; averageTime: number; favoriteType: string }> {
    const userWorkouts = Array.from(this.workouts.values()).filter(w => w.user_id === userId);
    const completedWorkouts = userWorkouts.filter(w => w.completed_time);

    return {
      totalWorkouts: userWorkouts.length,
      averageTime: completedWorkouts.length > 0 
        ? completedWorkouts.reduce((sum, w) => sum + (w.completed_time || 0), 0) / completedWorkouts.length 
        : 0,
      favoriteType: 'AMRAP',
    };
  }

  // Test utilities
  mockWorkout(workout: WorkoutHistoryEntry): void {
    this.workouts.set(workout.id, workout);
  }

  clearMockData(): void {
    this.workouts.clear();
  }
}

// Mock Exercise Repository
export class MockExerciseRepository implements IExerciseRepository {
  private exercises: ExerciseCatalogEntry[] = [
    {
      exercise_id: 1,
      name: 'Push-ups',
      equipment: 'bodyweight',
      demo_url: 'https://youtube.com/watch?v=test1',
      tag: 'gymnastics',
      affected_zones: ['shoulder'],
      movement_pattern: 'press',
      primary_muscle: ['chest', 'triceps'],
      active: true,
    },
    {
      exercise_id: 2,
      name: 'Back Squat',
      equipment: 'barbell',
      demo_url: 'https://youtube.com/watch?v=test2',
      tag: 'weightlifting',
      kg: 100,
      lbs: 220,
      sex: 'M',
      affected_zones: ['knee'],
      movement_pattern: 'squat',
      primary_muscle: ['quadriceps', 'glutes'],
      active: true,
    },
    {
      exercise_id: 3,
      name: 'Running',
      equipment: 'none',
      demo_url: 'https://youtube.com/watch?v=test3',
      tag: 'monostructural',
      default_metric: 'meters',
      default_value: 400,
      movement_pattern: 'run',
      primary_muscle: ['legs'],
      active: true,
    },
  ];

  async getExerciseCatalog(filters?: ExerciseFilters): Promise<ExerciseCatalogEntry[]> {
    let filtered = [...this.exercises];

    if (filters?.tag) {
      filtered = filtered.filter(ex => ex.tag === filters.tag);
    }

    if (filters?.equipment?.length) {
      filtered = filtered.filter(ex => !filters.equipment?.includes(ex.equipment));
    }

    if (filters?.excludeZones?.length) {
      filtered = filtered.filter(ex => {
        if (!ex.affected_zones) return true;
        return !ex.affected_zones.some(zone => filters.excludeZones?.includes(zone));
      });
    }

    if (filters?.sex) {
      filtered = filtered.filter(ex => !ex.sex || ex.sex === filters.sex);
    }

    if (filters?.active !== undefined) {
      filtered = filtered.filter(ex => ex.active === filters.active);
    }

    return filtered;
  }

  async getExerciseById(id: number): Promise<ExerciseCatalogEntry | null> {
    return this.exercises.find(ex => ex.exercise_id === id) || null;
  }

  async getExercisesByTag(tag: ExerciseTag): Promise<ExerciseCatalogEntry[]> {
    return this.exercises.filter(ex => ex.tag === tag);
  }

  async getAvailableEquipment(): Promise<string[]> {
    const equipment = new Set(this.exercises.map(ex => ex.equipment));
    return Array.from(equipment).sort();
  }

  async getAvailableTags(): Promise<ExerciseTag[]> {
    const tags = new Set(this.exercises.map(ex => ex.tag));
    return Array.from(tags).sort() as ExerciseTag[];
  }

  // Test utilities
  mockExercise(exercise: ExerciseCatalogEntry): void {
    this.exercises.push(exercise);
  }

  clearMockData(): void {
    this.exercises = [];
  }
}

// Export mock instances
export const mockAuthService = new MockAuthService();
export const mockUserRepository = new MockUserRepository();
export const mockWorkoutRepository = new MockWorkoutRepository();
export const mockExerciseRepository = new MockExerciseRepository();