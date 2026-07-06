export function formatExerciseDetails(exercise: {
  reps?: number;
  weight?: number | string;
  unit?: string;
  metric?: string;
  value?: number | string;
}): string {
  const parts: string[] = [];
  if (exercise.reps) parts.push(`${exercise.reps} reps`);
  if (exercise.weight && exercise.unit) parts.push(`${exercise.weight} ${exercise.unit}`);
  if (exercise.metric && exercise.value) parts.push(`${exercise.value} ${exercise.metric}`);
  return parts.join('    ');
} 