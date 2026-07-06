export type AuthProvider = 'apple' | 'google' | 'dev';

export interface AuthCredentials {
  identityToken?: string;
  authorizationCode?: string;
  nonce?: string;
  user?: {
    email?: string;
    name?: {
      firstName?: string;
      lastName?: string;
    };
  };
}

export interface AuthResult {
  success: boolean;
  user?: AuthUser;
  error?: AuthError;
  credentials?: AuthCredentials;
}

export interface AuthUser {
  id: string;
  email?: string;
  name?: string;
  provider: AuthProvider;
}

export interface AuthError {
  code: string;
  message: string;
  details?: any;
}

export interface AuthState {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: AuthError | null;
}

export interface PlatformInfo {
  isIOS: boolean;
  isAndroid: boolean;
  isDevice: boolean;
}