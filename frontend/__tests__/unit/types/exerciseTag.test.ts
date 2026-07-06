/**
 * Tests for Exercise Tag Refactor
 *
 * Verifies that:
 * 1. ExerciseTag type is properly defined and exported
 * 2. WodExercise includes optional tag field
 * 3. Exercise tag flows correctly through the data model
 */

import { ExerciseTag } from '../../../src/types/customWorkout';
import { WodExercise, Wod } from '../../../src/types/wod';
import { ExerciseCatalogEntry } from '../../../src/repositories/interfaces/IExerciseRepository';

describe('ExerciseTag type system', () => {
  describe('ExerciseTag type', () => {
    it('should accept valid exercise tag values', () => {
      const weightlifting: ExerciseTag = 'weightlifting';
      const gymnastics: ExerciseTag = 'gymnastics';
      const monostructural: ExerciseTag = 'monostructural';

      expect(weightlifting).toBe('weightlifting');
      expect(gymnastics).toBe('gymnastics');
      expect(monostructural).toBe('monostructural');
    });

    it('should include all three CrossFit modalities', () => {
      const allTags: ExerciseTag[] = ['weightlifting', 'gymnastics', 'monostructural'];
      expect(allTags).toHaveLength(3);
    });
  });

  describe('WodExercise interface', () => {
    it('should allow exercises with tag', () => {
      const exerciseWithTag: WodExercise = {
        name: 'Back Squat',
        demoUrl: 'https://example.com/squat',
        weight: 100,
        unit: 'kg',
        reps: 5,
        scales: [{ description: 'RX', relative_intensity: 1 }],
        tag: 'weightlifting',
      };

      expect(exerciseWithTag.tag).toBe('weightlifting');
      expect(exerciseWithTag.name).toBe('Back Squat');
    });

    it('should allow exercises without tag (backwards compatibility)', () => {
      const exerciseWithoutTag: WodExercise = {
        name: 'Legacy Exercise',
        demoUrl: 'https://example.com',
        scales: [],
      };

      expect(exerciseWithoutTag.tag).toBeUndefined();
    });

    it('should accept all three tag types', () => {
      const exercises: WodExercise[] = [
        {
          name: 'Deadlift',
          demoUrl: 'https://example.com/deadlift',
          scales: [],
          tag: 'weightlifting',
        },
        {
          name: 'Pull-ups',
          demoUrl: 'https://example.com/pullups',
          scales: [],
          tag: 'gymnastics',
        },
        {
          name: 'Run',
          demoUrl: 'https://example.com/run',
          scales: [],
          tag: 'monostructural',
        },
      ];

      expect(exercises[0].tag).toBe('weightlifting');
      expect(exercises[1].tag).toBe('gymnastics');
      expect(exercises[2].tag).toBe('monostructural');
    });
  });

  describe('ExerciseCatalogEntry interface', () => {
    it('should have typed tag field', () => {
      const catalogEntry: ExerciseCatalogEntry = {
        exercise_id: 1,
        name: 'Clean and Jerk',
        equipment: 'barbell',
        demo_url: 'https://example.com/cnj',
        tag: 'weightlifting',
        kg: 60,
        lbs: 135,
      };

      expect(catalogEntry.tag).toBe('weightlifting');
    });

    it('should accept all valid tag values', () => {
      const entries: ExerciseCatalogEntry[] = [
        {
          exercise_id: 1,
          name: 'Snatch',
          equipment: 'barbell',
          demo_url: 'https://example.com',
          tag: 'weightlifting',
        },
        {
          exercise_id: 2,
          name: 'Muscle-ups',
          equipment: 'rings',
          demo_url: 'https://example.com',
          tag: 'gymnastics',
        },
        {
          exercise_id: 3,
          name: 'Row',
          equipment: 'rower',
          demo_url: 'https://example.com',
          tag: 'monostructural',
        },
      ];

      expect(entries.every((e) => ['weightlifting', 'gymnastics', 'monostructural'].includes(e.tag))).toBe(true);
    });
  });

  describe('Wod interface with exercises', () => {
    it('should accept Wod with tagged exercises', () => {
      const wod: Wod = {
        wodType: 'AMRAP',
        timeCap: 15,
        exercises: [
          {
            name: 'Thrusters',
            demoUrl: 'https://example.com/thrusters',
            weight: 43,
            unit: 'kg',
            reps: 21,
            scales: [],
            tag: 'weightlifting',
          },
          {
            name: 'Pull-ups',
            demoUrl: 'https://example.com/pullups',
            reps: 21,
            scales: [],
            tag: 'gymnastics',
          },
        ],
      };

      expect(wod.exercises).toHaveLength(2);
      expect(wod.exercises[0].tag).toBe('weightlifting');
      expect(wod.exercises[1].tag).toBe('gymnastics');
    });

    it('should accept Wod with mixed tagged and untagged exercises (backwards compat)', () => {
      const wodMixed: Wod = {
        wodType: 'For Time',
        rounds: 5,
        exercises: [
          {
            name: 'New Exercise',
            demoUrl: 'https://example.com',
            scales: [],
            tag: 'gymnastics',
          },
          {
            name: 'Legacy Exercise',
            demoUrl: 'https://example.com',
            scales: [],
            // No tag - simulates old data
          },
        ],
      };

      expect(wodMixed.exercises[0].tag).toBe('gymnastics');
      expect(wodMixed.exercises[1].tag).toBeUndefined();
    });
  });
});

describe('Exercise tag color mapping', () => {
  // Helper function that mirrors the actual implementation
  const getExerciseNameColor = (tag?: string): string => {
    const Colors = {
      exercise: {
        weightlifting: '#5B9EFF',
        gymnastics: '#B06EFF',
        monostructural: '#50E878',
      },
      text: {
        secondary: '#A0A0B0',
      },
    };

    switch (tag) {
      case 'weightlifting':
        return Colors.exercise.weightlifting;
      case 'gymnastics':
        return Colors.exercise.gymnastics;
      case 'monostructural':
        return Colors.exercise.monostructural;
      default:
        return Colors.text.secondary;
    }
  };

  it('should return blue for weightlifting', () => {
    expect(getExerciseNameColor('weightlifting')).toBe('#5B9EFF');
  });

  it('should return violet for gymnastics', () => {
    expect(getExerciseNameColor('gymnastics')).toBe('#B06EFF');
  });

  it('should return green for monostructural', () => {
    expect(getExerciseNameColor('monostructural')).toBe('#50E878');
  });

  it('should return secondary text color for undefined tag', () => {
    expect(getExerciseNameColor(undefined)).toBe('#A0A0B0');
  });

  it('should return secondary text color for unknown tag', () => {
    expect(getExerciseNameColor('unknown')).toBe('#A0A0B0');
  });
});

describe('Exercise tag priority logic', () => {
  // Simulates the priority logic in HistoryScreen ExerciseItem
  const getTagWithFallback = (
    exerciseTag: string | undefined,
    lookupFn: (name: string) => string | undefined,
    exerciseName: string
  ): string | undefined => {
    return exerciseTag || lookupFn(exerciseName.toLowerCase());
  };

  it('should prefer stored tag over lookup', () => {
    const lookup = (_name: string) => 'gymnastics';
    const result = getTagWithFallback('weightlifting', lookup, 'Deadlift');
    expect(result).toBe('weightlifting'); // Uses stored tag, ignores lookup
  });

  it('should fallback to lookup when tag is undefined', () => {
    const lookup = (name: string) => (name === 'deadlift' ? 'weightlifting' : undefined);
    const result = getTagWithFallback(undefined, lookup, 'Deadlift');
    expect(result).toBe('weightlifting'); // Falls back to lookup
  });

  it('should return undefined when both tag and lookup are undefined', () => {
    const lookup = (_name: string) => undefined;
    const result = getTagWithFallback(undefined, lookup, 'Unknown Exercise');
    expect(result).toBeUndefined();
  });

  it('should handle empty string tag as falsy (fallback to lookup)', () => {
    const lookup = (_name: string) => 'gymnastics';
    const result = getTagWithFallback('', lookup, 'Pull-ups');
    expect(result).toBe('gymnastics'); // Empty string is falsy, falls back
  });
});
