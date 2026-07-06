import { serviceContainer } from '../ServiceContainer';
import { authService } from '../../services/auth';

export class AuthServiceProvider {
  static register(): void {
    serviceContainer.register('auth', () => authService);
  }
}