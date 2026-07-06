import { AmplitudeAnalyticsService } from '../../../src/services/analytics/AmplitudeAnalyticsService';
import { UserProperties } from '../../../src/services/analytics/interfaces/IAnalyticsService';

// Mock Amplitude SDK
const mockIdentifyInstance = {
  set: jest.fn().mockReturnThis(),
};

jest.mock('@amplitude/analytics-react-native', () => ({
  init: jest.fn().mockResolvedValue(undefined),
  track: jest.fn(),
  identify: jest.fn(),
  setUserId: jest.fn(),
  reset: jest.fn(),
  flush: jest.fn().mockResolvedValue(undefined),
  Identify: jest.fn().mockImplementation(() => mockIdentifyInstance),
  Types: {
    LogLevel: {
      None: 0,
      Error: 1,
      Warn: 2,
      Verbose: 3,
      Debug: 4,
    },
  },
}));

// Mock expo-constants
jest.mock('expo-constants', () => ({
  expoConfig: {
    extra: {
      AMPLITUDE_API_KEY: 'test-api-key',
    },
    version: '1.0.0',
  },
  platform: {
    ios: true,
  },
}));

// Mock __DEV__
(global as any).__DEV__ = false;

import { init, track, identify, setUserId, reset, flush, Identify } from '@amplitude/analytics-react-native';

describe('AmplitudeAnalyticsService', () => {
  let service: AmplitudeAnalyticsService;

  beforeEach(() => {
    jest.clearAllMocks();
    mockIdentifyInstance.set.mockClear();
    mockIdentifyInstance.set.mockReturnThis();
    service = new AmplitudeAnalyticsService();
  });

  describe('initialize', () => {
    it('should initialize Amplitude with API key', async () => {
      await service.initialize();

      expect(init).toHaveBeenCalledWith(
        'test-api-key',
        undefined,
        expect.objectContaining({
          logLevel: 0, // LogLevel.None
          optOut: false,
          trackingSessionEvents: true,
        })
      );
    });

    it('should set isInitialized to true after successful init', async () => {
      await service.initialize();

      // Service should be initialized, so track should work
      service.track('Test Event');
      expect(track).toHaveBeenCalled();
    });

    it('should handle missing API key gracefully', async () => {
      // Temporarily mock missing API key
      jest.resetModules();
      jest.doMock('expo-constants', () => ({
        expoConfig: { extra: {} },
      }));
      jest.doMock('@amplitude/analytics-react-native', () => ({
        init: jest.fn(),
        Types: { LogLevel: { None: 0 } },
      }));

      const { AmplitudeAnalyticsService: ServiceWithoutKey } = require('../../../src/services/analytics/AmplitudeAnalyticsService');
      const serviceWithoutKey = new ServiceWithoutKey();

      // Should not throw when API key is missing
      await expect(serviceWithoutKey.initialize()).resolves.not.toThrow();
    });

    it('should handle initialization errors', async () => {
      (init as jest.Mock).mockRejectedValueOnce(new Error('Init failed'));
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      await service.initialize();

      expect(consoleSpy).toHaveBeenCalledWith(
        '[Amplitude]',
        expect.stringContaining('Failed to initialize'),
        expect.any(Error)
      );
      consoleSpy.mockRestore();
    });
  });

  describe('identify', () => {
    it('should identify user with properties', async () => {
      await service.initialize();

      service.identify('user-123', {
        email: 'test@example.com',
        provider: 'google',
        language: 'en',
      } as unknown as UserProperties);

      expect(setUserId).toHaveBeenCalledWith('user-123');
      // Verify Identify class was instantiated and used
      expect(Identify).toHaveBeenCalled();
    });

    it('should not identify if not initialized', () => {
      service.identify('user-123', {} as unknown as UserProperties);

      expect(setUserId).not.toHaveBeenCalled();
    });

    it('should handle identify errors', async () => {
      await service.initialize();
      (setUserId as jest.Mock).mockImplementationOnce(() => {
        throw new Error('Identify failed');
      });
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      service.identify('user-123', {} as unknown as UserProperties);

      expect(consoleSpy).toHaveBeenCalledWith(
        '[Amplitude]',
        expect.stringContaining('Failed to identify'),
        expect.any(Error)
      );
      consoleSpy.mockRestore();
    });

    it('should skip null and undefined properties', async () => {
      await service.initialize();

      service.identify('user-123', {
        email: 'test@example.com',
        provider: null as any,
        language: undefined as any,
      } as unknown as UserProperties);

      // Verify Identify was called (for valid property 'email')
      expect(Identify).toHaveBeenCalled();
      expect(setUserId).toHaveBeenCalledWith('user-123');
    });
  });

  describe('track', () => {
    it('should track event with properties', async () => {
      await service.initialize();

      service.track('Workout Completed', { duration: 600 });

      expect(track).toHaveBeenCalledWith(
        'Workout Completed',
        expect.objectContaining({
          duration: 600,
          app_version: '1.0.0',
          platform: 'ios',
          timestamp: expect.any(String),
        })
      );
    });

    it('should track event without properties', async () => {
      await service.initialize();

      service.track('App Opened');

      expect(track).toHaveBeenCalledWith(
        'App Opened',
        expect.objectContaining({
          app_version: '1.0.0',
        })
      );
    });

    it('should not track if not initialized', () => {
      service.track('Test Event');

      expect(track).not.toHaveBeenCalled();
    });

    it('should handle track errors', async () => {
      await service.initialize();
      (track as jest.Mock).mockImplementationOnce(() => {
        throw new Error('Track failed');
      });
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      service.track('Test Event');

      expect(consoleSpy).toHaveBeenCalledWith(
        '[Amplitude]',
        expect.stringContaining('Failed to track'),
        expect.any(Error)
      );
      consoleSpy.mockRestore();
    });
  });

  describe('setUserProperties', () => {
    it('should set user properties', async () => {
      await service.initialize();

      service.setUserProperties({ language: 'es', units_weight: 'lbs' });

      // Verify Identify class was used
      expect(Identify).toHaveBeenCalled();
    });

    it('should not set properties if not initialized', () => {
      service.setUserProperties({ language: 'en' });

      expect(identify).not.toHaveBeenCalled();
    });

    it('should handle setUserProperties errors', async () => {
      await service.initialize();
      (Identify as jest.Mock).mockImplementationOnce(() => {
        throw new Error('Set failed');
      });
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      service.setUserProperties({ language: 'en' });

      expect(consoleSpy).toHaveBeenCalledWith(
        '[Amplitude]',
        expect.stringContaining('Failed to set user properties'),
        expect.any(Error)
      );
      consoleSpy.mockRestore();
    });
  });

  describe('reset', () => {
    it('should reset user data', async () => {
      await service.initialize();
      service.identify('user-123', {} as unknown as UserProperties);

      service.reset();

      expect(reset).toHaveBeenCalled();
    });

    it('should not reset if not initialized', () => {
      service.reset();
      expect(reset).not.toHaveBeenCalled();
    });

    it('should handle reset errors', async () => {
      await service.initialize();
      (reset as jest.Mock).mockImplementationOnce(() => {
        throw new Error('Reset failed');
      });
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      service.reset();

      expect(consoleSpy).toHaveBeenCalledWith(
        '[Amplitude]',
        expect.stringContaining('Failed to reset'),
        expect.any(Error)
      );
      consoleSpy.mockRestore();
    });
  });

  describe('flush', () => {
    it('should flush events', async () => {
      await service.initialize();

      await service.flush();

      expect(flush).toHaveBeenCalled();
    });

    it('should not flush if not initialized', async () => {
      await service.flush();
      expect(flush).not.toHaveBeenCalled();
    });

    it('should handle flush errors', async () => {
      await service.initialize();
      (flush as jest.Mock).mockRejectedValueOnce(new Error('Flush failed'));
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      await service.flush();

      expect(consoleSpy).toHaveBeenCalledWith(
        '[Amplitude]',
        expect.stringContaining('Failed to flush'),
        expect.any(Error)
      );
      consoleSpy.mockRestore();
    });
  });
});
