describe('AuthConfig', () => {
  // Mock provider objects
  let mockAppleProvider: any;
  let mockGoogleProvider: any;
  let mockDevProvider: any;
  let AuthConfig: any;

  beforeEach(() => {
    jest.resetModules();

    // Create fresh mock providers for each test
    mockAppleProvider = {
      name: 'apple',
      displayName: 'Apple',
      isAvailable: false,
      checkAvailability: jest.fn(),
      signIn: jest.fn(),
      signOut: jest.fn(),
      getCredentials: jest.fn(),
    };

    mockGoogleProvider = {
      name: 'google',
      displayName: 'Google',
      isAvailable: false,
      checkAvailability: jest.fn(),
      signIn: jest.fn(),
      signOut: jest.fn(),
      getCredentials: jest.fn(),
    };

    mockDevProvider = {
      name: 'dev',
      displayName: 'Development',
      isAvailable: false,
      checkAvailability: jest.fn(),
      signIn: jest.fn(),
      signOut: jest.fn(),
      getCredentials: jest.fn(),
    };

    // Set up mocks before importing AuthConfig
    jest.doMock('../../../src/services/auth/providers/AppleAuthProvider', () => ({
      AppleAuthProvider: jest.fn().mockImplementation(() => mockAppleProvider),
    }));

    jest.doMock('../../../src/services/auth/providers/GoogleAuthProvider', () => ({
      GoogleAuthProvider: jest.fn().mockImplementation(() => mockGoogleProvider),
    }));

    jest.doMock('../../../src/services/auth/providers/DevAuthProvider', () => ({
      DevAuthProvider: jest.fn().mockImplementation(() => mockDevProvider),
    }));

    // Import AuthConfig after mocks are set
    AuthConfig = require('../../../src/services/auth/AuthConfig').AuthConfig;
  });

  describe('getProvider', () => {
    it('should return apple provider', () => {
      const provider = AuthConfig.getProvider('apple');
      expect(provider).toBeDefined();
      expect(provider?.name).toBe('apple');
    });

    it('should return google provider', () => {
      const provider = AuthConfig.getProvider('google');
      expect(provider).toBeDefined();
      expect(provider?.name).toBe('google');
    });

    it('should return dev provider', () => {
      const provider = AuthConfig.getProvider('dev');
      expect(provider).toBeDefined();
      expect(provider?.name).toBe('dev');
    });

    it('should return undefined for unknown provider', () => {
      const provider = AuthConfig.getProvider('unknown' as any);
      expect(provider).toBeUndefined();
    });
  });

  describe('getAllProviders', () => {
    it('should return all providers', () => {
      const providers = AuthConfig.getAllProviders();
      expect(providers).toHaveLength(3);
      expect(providers.map((p: any) => p.name)).toContain('apple');
      expect(providers.map((p: any) => p.name)).toContain('google');
      expect(providers.map((p: any) => p.name)).toContain('dev');
    });
  });

  describe('getAvailableProviders', () => {
    it('should return empty array when no providers available', () => {
      const providers = AuthConfig.getAvailableProviders();
      expect(providers).toHaveLength(0);
    });

    it('should return only available providers', () => {
      mockAppleProvider.isAvailable = true;
      mockDevProvider.isAvailable = true;

      const providers = AuthConfig.getAvailableProviders();

      expect(providers).toHaveLength(2);
      expect(providers.map((p: any) => p.name)).toContain('apple');
      expect(providers.map((p: any) => p.name)).toContain('dev');
      expect(providers.map((p: any) => p.name)).not.toContain('google');
    });

    it('should return all providers when all available', () => {
      mockAppleProvider.isAvailable = true;
      mockGoogleProvider.isAvailable = true;
      mockDevProvider.isAvailable = true;

      const providers = AuthConfig.getAvailableProviders();

      expect(providers).toHaveLength(3);
    });
  });

  describe('isProviderAvailable', () => {
    it('should return true when provider is available', () => {
      mockAppleProvider.isAvailable = true;

      const available = AuthConfig.isProviderAvailable('apple');

      expect(available).toBe(true);
    });

    it('should return false when provider is not available', () => {
      mockAppleProvider.isAvailable = false;

      const available = AuthConfig.isProviderAvailable('apple');

      expect(available).toBe(false);
    });

    it('should return false for unknown provider', () => {
      const available = AuthConfig.isProviderAvailable('unknown' as any);

      expect(available).toBe(false);
    });
  });

  describe('getDefaultProvider', () => {
    it('should return dev when dev is available', () => {
      mockDevProvider.isAvailable = true;
      mockAppleProvider.isAvailable = true;

      const defaultProvider = AuthConfig.getDefaultProvider();

      expect(defaultProvider).toBe('dev');
    });

    it('should return apple when only apple is available', () => {
      mockAppleProvider.isAvailable = true;

      const defaultProvider = AuthConfig.getDefaultProvider();

      expect(defaultProvider).toBe('apple');
    });

    it('should return google when only google is available', () => {
      mockGoogleProvider.isAvailable = true;

      const defaultProvider = AuthConfig.getDefaultProvider();

      expect(defaultProvider).toBe('google');
    });

    it('should prioritize apple over google', () => {
      mockAppleProvider.isAvailable = true;
      mockGoogleProvider.isAvailable = true;

      const defaultProvider = AuthConfig.getDefaultProvider();

      expect(defaultProvider).toBe('apple');
    });

    it('should return null when no providers available', () => {
      const defaultProvider = AuthConfig.getDefaultProvider();

      expect(defaultProvider).toBeNull();
    });

    it('should prioritize dev over all other providers', () => {
      mockDevProvider.isAvailable = true;
      mockAppleProvider.isAvailable = true;
      mockGoogleProvider.isAvailable = true;

      const defaultProvider = AuthConfig.getDefaultProvider();

      expect(defaultProvider).toBe('dev');
    });
  });
});
