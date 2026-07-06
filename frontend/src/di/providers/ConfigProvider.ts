import Constants from 'expo-constants';

export interface AppConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  youtubeApiKey?: string;
  amplitudeApiKey?: string;
  environment: 'development' | 'production';
  showDevLogin: boolean;
}

export class ConfigProvider {
  private static config: AppConfig | null = null;

  static getConfig(): AppConfig {
    if (!this.config) {
      this.config = {
        supabaseUrl: Constants.expoConfig?.extra?.SUPABASE_URL || '',
        supabaseAnonKey: Constants.expoConfig?.extra?.SUPABASE_ANON_KEY || '',
        youtubeApiKey: process.env.YOUTUBE_API_KEY,
        amplitudeApiKey: Constants.expoConfig?.extra?.AMPLITUDE_API_KEY,
        environment: process.env.APP_ENV === 'production' ? 'production' : 'development',
        showDevLogin: process.env.SHOW_DEV_LOGIN === 'true' || __DEV__,
      };
    }
    return this.config;
  }

  static isProduction(): boolean {
    return this.getConfig().environment === 'production';
  }

  static isDevelopment(): boolean {
    return this.getConfig().environment === 'development';
  }

  static shouldShowDevLogin(): boolean {
    return this.getConfig().showDevLogin;
  }
}