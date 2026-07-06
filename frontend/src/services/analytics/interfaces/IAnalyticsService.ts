export interface UserProperties {
  email?: string;
  provider: 'apple' | 'google' | 'dev';
  units_weight: 'kg' | 'lbs';
  units_distance: 'km' | 'miles';
  sex?: 'M' | 'F';
  language: 'en' | 'es' | 'pt' | 'it' | 'fr';
  is_internal_user: boolean;
  created_at: string;
  app_version: string;
  total_workouts?: number;
  current_streak?: number;
  favorite_wod_type?: 'AMRAP' | 'EMOM' | 'For Time';
}

export interface EventProperties {
  [key: string]: string | number | boolean | string[] | undefined;
}

export interface IAnalyticsService {
  initialize(): Promise<void>;
  identify(userId: string, properties: UserProperties): void;
  track(eventName: string, properties?: EventProperties): void;
  setUserProperties(properties: Partial<UserProperties>): void;
  reset(): void;
  flush(): Promise<void>;
}