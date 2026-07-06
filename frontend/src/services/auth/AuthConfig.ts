import { AuthProvider } from './interfaces/types';
import { AppleAuthProvider } from './providers/AppleAuthProvider';
import { GoogleAuthProvider } from './providers/GoogleAuthProvider';
import { DevAuthProvider } from './providers/DevAuthProvider';
import { IAuthProvider } from './interfaces/IAuthProvider';

export class AuthConfig {
  private static providers: Map<AuthProvider, IAuthProvider> = new Map<AuthProvider, IAuthProvider>([
    ['apple', new AppleAuthProvider()],
    ['google', new GoogleAuthProvider()],
    ['dev', new DevAuthProvider()],
  ]);

  static getProvider(name: AuthProvider): IAuthProvider | undefined {
    return this.providers.get(name);
  }

  static getAllProviders(): IAuthProvider[] {
    return Array.from(this.providers.values());
  }

  static getAvailableProviders(): IAuthProvider[] {
    return this.getAllProviders().filter(provider => provider.isAvailable);
  }

  static isProviderAvailable(name: AuthProvider): boolean {
    const provider = this.getProvider(name);
    return provider?.isAvailable ?? false;
  }

  static getDefaultProvider(): AuthProvider | null {
    const availableProviders = this.getAvailableProviders();
    
    // If dev login is enabled (Expo Go), prioritize dev
    if (availableProviders.find(p => p.name === 'dev')) {
      return 'dev';
    }
    
    // For EAS builds, use platform-specific providers
    // Priority order: Apple (iOS) > Google (Android)
    if (availableProviders.find(p => p.name === 'apple')) {
      return 'apple';
    }
    
    if (availableProviders.find(p => p.name === 'google')) {
      return 'google';
    }
    
    return null;
  }
}