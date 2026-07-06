import { AuthResult, AuthUser, AuthProvider, AuthState } from './types';

export interface IAuthService {
  readonly currentState: AuthState;
  
  initialize(): Promise<void>;
  signIn(provider: AuthProvider): Promise<AuthResult>;
  signOut(): Promise<void>;
  getCurrentUser(): Promise<AuthUser | null>;
  refreshSession(): Promise<AuthResult>;
  
  onAuthStateChanged(callback: (state: AuthState) => void): () => void;
  
  getAvailableProviders(): AuthProvider[];
  isProviderAvailable(provider: AuthProvider): boolean;
}