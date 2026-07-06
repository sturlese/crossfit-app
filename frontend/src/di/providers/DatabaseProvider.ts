import { serviceContainer } from '../ServiceContainer';
import { RepositoryContainer } from '../../repositories';

export class DatabaseProvider {
  static register(): void {
    serviceContainer.register('userRepository', () => RepositoryContainer.getUser());
    serviceContainer.register('workoutRepository', () => RepositoryContainer.getWorkout());
    serviceContainer.register('exerciseRepository', () => RepositoryContainer.getExercise());
  }
}