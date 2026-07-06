import { AuthCredentials, AuthResult, PlatformInfo } from './types';

export interface IAuthProvider {
  readonly name: string;
  readonly displayName: string;
  readonly isAvailable: boolean;
  
  isSupported(platform: PlatformInfo): boolean;
  signIn(): Promise<AuthResult>;
  signOut(): Promise<void>;
  getCredentials(): Promise<AuthCredentials | null>;
}