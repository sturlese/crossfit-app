// Mock expo-localization before importing anything
jest.mock('expo-localization', () => ({
  getLocales: jest.fn(),
}));

// Mock the supportedLanguages from locales
jest.mock('../../../src/locales', () => ({
  supportedLanguages: ['en', 'es', 'pt', 'it', 'fr'],
}));

import { getDeviceLanguage, getDeviceLanguageWithMapping } from '../../../src/utils/deviceLanguageDetection';
import * as Localization from 'expo-localization';

const mockGetLocales = Localization.getLocales as jest.MockedFunction<typeof Localization.getLocales>;

describe('deviceLanguageDetection', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Clear console.debug/error mocks (Logger writes debug via console.debug)
    jest.spyOn(console, 'debug').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('getDeviceLanguage', () => {
    it('should return supported language when device locale matches exactly', () => {
      mockGetLocales.mockReturnValue([
        { languageCode: 'es', regionCode: 'ES' },
        { languageCode: 'en', regionCode: 'US' },
      ] as any);

      const result = getDeviceLanguage();

      expect(result).toBe('es');
      expect(console.debug).toHaveBeenCalledWith('[DeviceLanguage]', 'Device language detected: es');
    });

    it('should return base language when device locale is a variant', () => {
      mockGetLocales.mockReturnValue([
        { languageCode: 'pt-BR', regionCode: 'BR' },
        { languageCode: 'en-US', regionCode: 'US' },
      ] as any);

      const result = getDeviceLanguage();

      expect(result).toBe('pt');
      expect(console.debug).toHaveBeenCalledWith('[DeviceLanguage]', 'Device language detected (base): pt from pt-BR');
    });

    it('should return English as fallback when no supported language found', () => {
      mockGetLocales.mockReturnValue([
        { languageCode: 'de', regionCode: 'DE' },
        { languageCode: 'zh', regionCode: 'CN' },
      ] as any);

      const result = getDeviceLanguage();

      expect(result).toBe('en');
      expect(console.debug).toHaveBeenCalledWith('[DeviceLanguage]', 'No supported device language found, defaulting to English');
    });

    it('should return English when getLocales returns empty array', () => {
      mockGetLocales.mockReturnValue([]);

      const result = getDeviceLanguage();

      expect(result).toBe('en');
      expect(console.debug).toHaveBeenCalledWith('[DeviceLanguage]', 'No supported device language found, defaulting to English');
    });

    it('should return English when getLocales returns null', () => {
      mockGetLocales.mockReturnValue(null as any);

      const result = getDeviceLanguage();

      expect(result).toBe('en');
      expect(console.debug).toHaveBeenCalledWith('[DeviceLanguage]', 'No supported device language found, defaulting to English');
    });

    it('should handle error gracefully and return English', () => {
      mockGetLocales.mockImplementation(() => {
        throw new Error('Localization error');
      });

      const result = getDeviceLanguage();

      expect(result).toBe('en');
      expect(console.error).toHaveBeenCalledWith('[DeviceLanguage]', 'Error detecting device language:', expect.any(Error));
    });

    it('should prioritize first supported language in order', () => {
      mockGetLocales.mockReturnValue([
        { languageCode: 'de', regionCode: 'DE' },
        { languageCode: 'fr', regionCode: 'FR' },
        { languageCode: 'it', regionCode: 'IT' },
      ] as any);

      const result = getDeviceLanguage();

      expect(result).toBe('fr');
      expect(console.debug).toHaveBeenCalledWith('[DeviceLanguage]', 'Device language detected: fr');
    });
  });

  describe('getDeviceLanguageWithMapping', () => {
    it('should return mapped language for direct language code', () => {
      mockGetLocales.mockReturnValue([
        { languageCode: 'pt', regionCode: 'PT' },
      ] as any);

      const result = getDeviceLanguageWithMapping();

      expect(result).toBe('pt');
      expect(console.debug).toHaveBeenCalledWith('[DeviceLanguage]', 'Device language mapped: pt -> pt');
    });

    it('should map Catalan to Spanish', () => {
      mockGetLocales.mockReturnValue([
        { languageCode: 'ca', regionCode: 'ES' },
      ] as any);

      const result = getDeviceLanguageWithMapping();

      expect(result).toBe('es');
      expect(console.debug).toHaveBeenCalledWith('[DeviceLanguage]', 'Device language mapped: ca -> es');
    });

    it('should map Galician to Spanish', () => {
      mockGetLocales.mockReturnValue([
        { languageCode: 'gl', regionCode: 'ES' },
      ] as any);

      const result = getDeviceLanguageWithMapping();

      expect(result).toBe('es');
      expect(console.debug).toHaveBeenCalledWith('[DeviceLanguage]', 'Device language mapped: gl -> es');
    });

    it('should map Basque to Spanish', () => {
      mockGetLocales.mockReturnValue([
        { languageCode: 'eu', regionCode: 'ES' },
      ] as any);

      const result = getDeviceLanguageWithMapping();

      expect(result).toBe('es');
      expect(console.debug).toHaveBeenCalledWith('[DeviceLanguage]', 'Device language mapped: eu -> es');
    });

    it('should map base language when full locale code not found', () => {
      mockGetLocales.mockReturnValue([
        { languageCode: 'pt-BR', regionCode: 'BR' },
      ] as any);

      const result = getDeviceLanguageWithMapping();

      expect(result).toBe('pt');
      expect(console.debug).toHaveBeenCalledWith('[DeviceLanguage]', 'Device language mapped (base): pt -> pt');
    });

    it('should return English as fallback when no mapping found', () => {
      mockGetLocales.mockReturnValue([
        { languageCode: 'de', regionCode: 'DE' },
        { languageCode: 'zh', regionCode: 'CN' },
      ] as any);

      const result = getDeviceLanguageWithMapping();

      expect(result).toBe('en');
    });

    it('should handle error gracefully and return English', () => {
      mockGetLocales.mockImplementation(() => {
        throw new Error('Localization mapping error');
      });

      const result = getDeviceLanguageWithMapping();

      expect(result).toBe('en');
      expect(console.error).toHaveBeenCalledWith('[DeviceLanguage]', 'Error in device language mapping:', expect.any(Error));
    });

    it('should prioritize first mappable language in order', () => {
      mockGetLocales.mockReturnValue([
        { languageCode: 'de', regionCode: 'DE' },
        { languageCode: 'ca', regionCode: 'ES' }, // Should map to 'es'
        { languageCode: 'it', regionCode: 'IT' }, // Would map to 'it'
      ] as any);

      const result = getDeviceLanguageWithMapping();

      expect(result).toBe('es');
      expect(console.debug).toHaveBeenCalledWith('[DeviceLanguage]', 'Device language mapped: ca -> es');
    });

    it('should handle complex locale codes correctly', () => {
      mockGetLocales.mockReturnValue([
        { languageCode: 'en-US', regionCode: 'US' },
      ] as any);

      const result = getDeviceLanguageWithMapping();

      expect(result).toBe('en');
      expect(console.debug).toHaveBeenCalledWith('[DeviceLanguage]', 'Device language mapped (base): en -> en');
    });
  });
});