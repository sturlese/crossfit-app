import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { PlatformInfo } from '../interfaces/types';

export class PlatformUtils {
  static getPlatformInfo(): PlatformInfo {
    return {
      isIOS: Platform.OS === 'ios',
      isAndroid: Platform.OS === 'android',
      isDevice: Constants.isDevice ?? true, // Default to true in bare builds
    };
  }

  static async isAppleSignInSupported(): Promise<boolean> {
    if (Platform.OS !== 'ios') return false;
    
    try {
      const AppleAuthentication = require('expo-apple-authentication');
      return await AppleAuthentication.isAvailableAsync();
    } catch {
      return false;
    }
  }

  static isGoogleSignInSupported(): boolean {
    const platform = this.getPlatformInfo();
    return platform.isAndroid || platform.isIOS;
  }

  static isDevModeEnabled(): boolean {
    // Only show dev login in Expo Go, not in EAS builds (even development builds)
    return Constants.executionEnvironment === 'storeClient';
  }

  static shouldShowPlatformSpecificAuth(): boolean {
    // Show platform-specific auth (Apple/Google) only in EAS builds, not in Expo Go
    return Constants.executionEnvironment !== 'storeClient';
  }

  static getPreferredAuthProvider(): 'apple' | 'google' | null {
    if (!this.shouldShowPlatformSpecificAuth()) {
      return null;
    }
    
    const platform = this.getPlatformInfo();
    
    if (platform.isIOS) {
      return 'apple';
    } else if (platform.isAndroid) {
      return 'google';
    }
    
    return null;
  }
}