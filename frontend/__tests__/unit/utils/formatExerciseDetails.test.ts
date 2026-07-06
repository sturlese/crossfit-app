import { formatExerciseDetails } from '../../../src/utils/formatExerciseDetails';

describe('formatExerciseDetails', () => {
  it('should return empty string for empty exercise', () => {
    expect(formatExerciseDetails({})).toBe('');
  });

  it('should format reps only', () => {
    expect(formatExerciseDetails({ reps: 10 })).toBe('10 reps');
  });

  it('should format weight with unit', () => {
    expect(formatExerciseDetails({ weight: 50, unit: 'kg' })).toBe('50 kg');
  });

  it('should not format weight without unit', () => {
    expect(formatExerciseDetails({ weight: 50 })).toBe('');
  });

  it('should format metric with value', () => {
    expect(formatExerciseDetails({ metric: 'meters', value: 400 })).toBe('400 meters');
  });

  it('should not format metric without value', () => {
    expect(formatExerciseDetails({ metric: 'meters' })).toBe('');
  });

  it('should combine reps and weight', () => {
    expect(formatExerciseDetails({ reps: 10, weight: 50, unit: 'kg' })).toBe('10 reps    50 kg');
  });

  it('should combine reps, weight, and metric', () => {
    const result = formatExerciseDetails({
      reps: 10,
      weight: 50,
      unit: 'kg',
      metric: 'meters',
      value: 400,
    });
    expect(result).toBe('10 reps    50 kg    400 meters');
  });

  it('should handle string weight values', () => {
    expect(formatExerciseDetails({ weight: '60', unit: 'lbs' })).toBe('60 lbs');
  });

  it('should handle string metric values', () => {
    expect(formatExerciseDetails({ metric: 'calories', value: '20' })).toBe('20 calories');
  });
});
