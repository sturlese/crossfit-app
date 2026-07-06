// Main exports for auth module
export { authService } from './AuthService';
export { AuthConfig } from './AuthConfig';

// Interfaces
export type { IAuthService } from './interfaces/IAuthService';
export type { IAuthProvider } from './interfaces/IAuthProvider';
export type {
  AuthProvider,
  AuthCredentials,
  AuthResult,
  AuthUser,
  AuthError,
  AuthState,
  PlatformInfo,
} from './interfaces/types';

// Providers
export { AppleAuthProvider } from './providers/AppleAuthProvider';
export { GoogleAuthProvider } from './providers/GoogleAuthProvider';
export { DevAuthProvider } from './providers/DevAuthProvider';

// Utils
export { PlatformUtils } from './utils/PlatformUtils';