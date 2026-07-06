export interface UserSettings {
  id?: string;
  user_id: string;
  units_weight: 'kg' | 'lbs';
  units_distance: 'km' | 'miles';
  sex?: 'M' | 'F';
  language?: 'en' | 'es' | 'pt' | 'it' | 'fr';
  onboarding_completed?: boolean;
  excluded_equipment?: string[];
  sensitive_zones?: string[];
  experience_level?: 'beginner' | 'intermediate' | 'advanced';
  fitness_goal?: 'endurance' | 'strength' | 'fat_loss' | 'maintenance';
  created_at?: string;
  updated_at?: string;
}

export interface IUserRepository {
  getSettings(userId: string): Promise<UserSettings | null>;
  saveSettings(userId: string, settings: Partial<UserSettings>): Promise<UserSettings>;
  updateSettings(userId: string, settings: Partial<UserSettings>): Promise<UserSettings>;
  deleteSettings(userId: string): Promise<void>;
}