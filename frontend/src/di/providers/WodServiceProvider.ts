import { serviceContainer } from '../ServiceContainer';
import { generateWOD } from '../../services/generateWOD';
import { optimizeWod } from '../../services/wodOptimizer';

export class WodServiceProvider {
  static register(): void {
    serviceContainer.register('wodGenerator', () => generateWOD);
    serviceContainer.register('wodOptimizer', () => optimizeWod);
  }
}