import { useService } from './useService';
import { IUserRepository, IWorkoutRepository, IExerciseRepository } from '../../repositories';

function useRepository(type: 'user'): IUserRepository;
function useRepository(type: 'workout'): IWorkoutRepository;
function useRepository(type: 'exercise'): IExerciseRepository;
function useRepository(type: 'user' | 'workout' | 'exercise') {
  switch (type) {
    case 'user':
      return useService<IUserRepository>('userRepository');
    case 'workout':
      return useService<IWorkoutRepository>('workoutRepository');
    case 'exercise':
      return useService<IExerciseRepository>('exerciseRepository');
    default:
      throw new Error(`Unknown repository type: ${type}`);
  }
}

export { useRepository };