import { IAnalyticsService } from './interfaces/IAnalyticsService';
import { serviceContainer } from '../../di/ServiceContainer';
import { AppState, Platform } from 'react-native';
import Constants from 'expo-constants';
import { createLogger } from '../logging';

const log = createLogger('Analytics');

export class AnalyticsInitializer {
  private static analyticsService: IAnalyticsService;
  private static appStateListener: any;
  private static sessionStartTime: number;

  static async initialize(): Promise<void> {
    try {
      this.analyticsService = serviceContainer.get<IAnalyticsService>('analytics');

      await this.analyticsService.initialize();

      this.sessionStartTime = Date.now();
      this.analyticsService.track('App Opened');

      this.setupAppStateListener();
    } catch (error) {
      log.error('Failed to initialize:', error);
    }
  }

  private static setupAppStateListener(): void {
    this.appStateListener = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'background') {
        const sessionDuration = Date.now() - this.sessionStartTime;
        
        this.analyticsService.track('App Backgrounded', {
          session_duration: Math.round(sessionDuration / 1000), // in seconds
        });

        // Flush events before going to background
        this.analyticsService.flush();
      } else if (nextAppState === 'active') {
        this.sessionStartTime = Date.now();

        this.analyticsService.track('App Foregrounded');
      }
    });
  }

  static cleanup(): void {
    if (this.appStateListener) {
      this.appStateListener.remove();
    }
  }
}