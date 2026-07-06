/**
 * Simplified unit tests for device language detection
 * These tests focus on the core logic without complex Expo dependencies
 */

// Mock expo-localization at the top level
const mockGetLocales = jest.fn();
jest.doMock('expo-localization', () => ({
  getLocales: mockGetLocales,
}));

// Mock supportedLanguages
jest.doMock('../../../src/locales', () => ({
  supportedLanguages: ['en', 'es', 'pt', 'it', 'fr'],
}));

describe('Device Language Detection Logic', () => {
  // Import the functions after mocking
  let getDeviceLanguage: any;
  let getDeviceLanguageWithMapping: any;

  beforeAll(() => {
    const module = require('../../../src/utils/deviceLanguageDetection');
    getDeviceLanguage = module.getDeviceLanguage;
    getDeviceLanguageWithMapping = module.getDeviceLanguageWithMapping;
  });

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'log').mockImplementation(() => {});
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
      ]);

      const result = getDeviceLanguage();

      expect(result).toBe('es');
    });

    it('should return base language when device locale is a variant', () => {
      mockGetLocales.mockReturnValue([
        { languageCode: 'pt-BR', regionCode: 'BR' },
        { languageCode: 'en-US', regionCode: 'US' },
      ]);

      const result = getDeviceLanguage();

      expect(result).toBe('pt');
    });

    it('should return English as fallback when no supported language found', () => {
      mockGetLocales.mockReturnValue([
        { languageCode: 'de', regionCode: 'DE' },
        { languageCode: 'zh', regionCode: 'CN' },
      ]);

      const result = getDeviceLanguage();

      expect(result).toBe('en');
    });

    it('should return English when getLocales returns empty array', () => {
      mockGetLocales.mockReturnValue([]);

      const result = getDeviceLanguage();

      expect(result).toBe('en');
    });

    it('should handle error gracefully and return English', () => {
      mockGetLocales.mockImplementation(() => {
        throw new Error('Localization error');
      });

      const result = getDeviceLanguage();

      expect(result).toBe('en');
    });
  });

  describe('getDeviceLanguageWithMapping', () => {
    it('should return mapped language for direct language code', () => {
      mockGetLocales.mockReturnValue([
        { languageCode: 'pt', regionCode: 'PT' },
      ]);

      const result = getDeviceLanguageWithMapping();

      expect(result).toBe('pt');
    });

    it('should map Catalan to Spanish', () => {
      mockGetLocales.mockReturnValue([
        { languageCode: 'ca', regionCode: 'ES' },
      ]);

      const result = getDeviceLanguageWithMapping();

      expect(result).toBe('es');
    });

    it('should map Galician to Spanish', () => {
      mockGetLocales.mockReturnValue([
        { languageCode: 'gl', regionCode: 'ES' },
      ]);

      const result = getDeviceLanguageWithMapping();

      expect(result).toBe('es');
    });

    it('should map Basque to Spanish', () => {
      mockGetLocales.mockReturnValue([
        { languageCode: 'eu', regionCode: 'ES' },
      ]);

      const result = getDeviceLanguageWithMapping();

      expect(result).toBe('es');
    });

    it('should map base language when full locale code not found', () => {
      mockGetLocales.mockReturnValue([
        { languageCode: 'pt-BR', regionCode: 'BR' },
      ]);

      const result = getDeviceLanguageWithMapping();

      expect(result).toBe('pt');
    });

    it('should return English as fallback when no mapping found', () => {
      mockGetLocales.mockReturnValue([
        { languageCode: 'de', regionCode: 'DE' },
        { languageCode: 'zh', regionCode: 'CN' },
      ]);

      const result = getDeviceLanguageWithMapping();

      expect(result).toBe('en');
    });

    it('should prioritize first mappable language in order', () => {
      mockGetLocales.mockReturnValue([
        { languageCode: 'de', regionCode: 'DE' },
        { languageCode: 'ca', regionCode: 'ES' }, // Should map to 'es'
        { languageCode: 'it', regionCode: 'IT' }, // Would map to 'it'
      ]);

      const result = getDeviceLanguageWithMapping();

      expect(result).toBe('es');
    });

    it('should handle complex locale codes correctly', () => {
      mockGetLocales.mockReturnValue([
        { languageCode: 'en-US', regionCode: 'US' },
      ]);

      const result = getDeviceLanguageWithMapping();

      expect(result).toBe('en');
    });

    it('should handle error gracefully', () => {
      mockGetLocales.mockImplementation(() => {
        throw new Error('Localization mapping error');
      });

      const result = getDeviceLanguageWithMapping();

      expect(result).toBe('en');
    });
  });

  describe('Language Mapping Edge Cases', () => {
    it('should handle null/undefined locales gracefully', () => {
      mockGetLocales.mockReturnValue(null);

      const result1 = getDeviceLanguage();
      const result2 = getDeviceLanguageWithMapping();

      expect(result1).toBe('en');
      expect(result2).toBe('en');
    });

    it('should skip locales with missing languageCode and process valid ones', () => {
      mockGetLocales.mockReturnValue([
        { regionCode: 'ES' }, // Missing languageCode, will be skipped
        { languageCode: undefined }, // Also invalid
        { languageCode: 'fr' }, // Valid
      ]);

      const result = getDeviceLanguageWithMapping();

      expect(result).toBe('fr');
    });

    it('should handle multiple supported languages and pick first', () => {
      mockGetLocales.mockReturnValue([
        { languageCode: 'fr', regionCode: 'FR' },
        { languageCode: 'es', regionCode: 'ES' },
        { languageCode: 'it', regionCode: 'IT' },
      ]);

      const result = getDeviceLanguage();

      expect(result).toBe('fr'); // First supported language
    });
  });
});