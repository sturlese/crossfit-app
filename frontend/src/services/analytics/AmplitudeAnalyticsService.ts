import { init, track, identify, setUserId, reset, flush, Identify, Types } from '@amplitude/analytics-react-native';
import Constants from 'expo-constants';
import { ConfigProvider } from '../../di/providers/ConfigProvider';
import { IAnalyticsService, UserProperties, EventProperties } from './interfaces/IAnalyticsService';
import { createLogger } from '../logging';

const log = createLogger('Amplitude');

export class AmplitudeAnalyticsService implements IAnalyticsService {
  private currentUserId: string | null = null;
  private isInitialized = false;

  async initialize(): Promise<void> {
    try {
      const apiKey = Constants.expoConfig?.extra?.AMPLITUDE_API_KEY;

      if (!apiKey) {
        return;
      }

      const config = {
        logLevel: Types.LogLevel.None,

        batchEvents: !__DEV__,
        eventUploadThreshold: __DEV__ ? 1 : 30,
        eventUploadPeriodMillis: __DEV__ ? 1000 : 30000,

        flushQueueSize: __DEV__ ? 1 : 30,
        optOut: false,

        trackingSessionEvents: true,
        trackingOptions: {
          deviceManufacturer: true,
          deviceModel: true,
          ipAddress: false,
          language: true,
          osName: true,
          osVersion: true,
          platform: true,
        },
      };

      await init(apiKey, undefined, config);
      this.isInitialized = true;
    } catch (error) {
      log.error('Failed to initialize Amplitude:', error);
    }
  }

  identify(userId: string, properties: UserProperties): void {
    if (!this.isInitialized) return;

    try {
      this.currentUserId = userId;
      setUserId(userId);

      const identifyObj = new Identify();

      Object.entries(properties).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          identifyObj.set(key, value);
        }
      });

      identify(identifyObj);
    } catch (error) {
      log.error('Failed to identify user:', error);
    }
  }

  track(eventName: string, properties?: EventProperties): void {
    if (!this.isInitialized) return;

    try {
      const enrichedProperties = {
        ...properties,
        app_version: Constants.expoConfig?.version,
        platform: Constants.platform?.ios ? 'ios' : 'android',
        timestamp: new Date().toISOString(),
      };

      track(eventName, enrichedProperties);
    } catch (error) {
      log.error('Failed to track event:', error);
    }
  }

  setUserProperties(properties: Partial<UserProperties>): void {
    if (!this.isInitialized) return;

    try {
      const identifyObj = new Identify();

      Object.entries(properties).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          identifyObj.set(key, value);
        }
      });

      identify(identifyObj);
    } catch (error) {
      log.error('Failed to set user properties:', error);
    }
  }

  reset(): void {
    if (!this.isInitialized) {
      return;
    }

    try {
      reset();
      this.currentUserId = null;
    } catch (error) {
      log.error('Failed to reset user data:', error);
    }
  }

  async flush(): Promise<void> {
    if (!this.isInitialized) {
      return;
    }

    try {
      await flush();
    } catch (error) {
      log.error('Failed to flush events:', error);
    }
  }
}