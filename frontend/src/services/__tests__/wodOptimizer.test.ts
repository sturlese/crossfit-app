import { optimizeWod, isOptimizedWod } from '../wodOptimizer';
import { supabase } from '../supabase';
import { Wod } from '../../types/wod';

jest.mock('../supabase', () => ({
  supabase: { auth: { getSession: jest.fn() } },
}));

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: { expoConfig: { extra: { SUPABASE_URL: 'https://project.supabase.co' } } },
}));

const mockGetSession = supabase.auth.getSession as jest.Mock;

const baseWod = (over: Partial<Wod> = {}): Wod => ({
  wodType: 'AMRAP',
  timeCap: 12,
  rounds: 0,
  exercises: [
    { name: 'Clean', demoUrl: 'https://demo/clean', tag: 'weightlifting', reps: 10 },
    { name: 'Row', demoUrl: 'https://demo/row', tag: 'monostructural', metric: 'cal', value: 15 },
  ],
  ...over,
});

const optimizedExercise = (name: string, reps: number) => ({
  name,
  demoUrl: `https://demo/${name}`,
  scales: [{ description: 'scaled', relative_intensity: 0.8 }],
  reps,
});

const mockFetchOnce = (body: unknown, init: { ok?: boolean; status?: number } = {}) => {
  const response = {
    ok: init.ok ?? true,
    status: init.status ?? 200,
    statusText: 'OK',
    json: jest.fn().mockResolvedValue(body),
    text: jest.fn().mockResolvedValue('error detail'),
  };
  (global.fetch as jest.Mock).mockResolvedValueOnce(response);
  return response;
};

describe('optimizeWod', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
    mockGetSession.mockResolvedValue({ data: { session: { access_token: 'user-token' } } });
  });

  it('merges optimized timeCap, reps and warmup from a v2 response', async () => {
    const warmup = [{ name: 'Jumping jacks', duration: 60 }];
    mockFetchOnce({
      wod: {
        wodType: 'AMRAP',
        timeCap: 18,
        rounds: 0,
        exercises: [optimizedExercise('Clean', 8), optimizedExercise('Row', 12)],
      },
      warmup,
    });

    const result = await optimizeWod(baseWod());

    expect(result.timeCap).toBe(18);
    expect(result.exercises[0].reps).toBe(8);
    expect(result.warmup).toEqual(warmup);
    // Original identity fields are preserved.
    expect(result.exercises[0].name).toBe('Clean');
  });

  it('accepts the legacy v1 response shape (no wrapper)', async () => {
    mockFetchOnce({
      wodType: 'AMRAP',
      timeCap: 16,
      rounds: 0,
      exercises: [optimizedExercise('Clean', 9), optimizedExercise('Row', 11)],
    });

    const result = await optimizeWod(baseWod());

    expect(result.timeCap).toBe(16);
    expect(result.exercises[0].reps).toBe(9);
    expect(result.warmup).toBeUndefined();
  });

  it('updates rounds only for For Time workouts', async () => {
    mockFetchOnce({
      wod: {
        wodType: 'For Time',
        timeCap: 0,
        rounds: 5,
        exercises: [optimizedExercise('Clean', 8), optimizedExercise('Row', 12)],
      },
    });

    const result = await optimizeWod(baseWod({ wodType: 'For Time', rounds: 3 }));
    expect(result.rounds).toBe(5);
  });

  it('sends the language uppercased and the v2 version', async () => {
    mockFetchOnce({
      wod: {
        wodType: 'AMRAP',
        timeCap: 12,
        rounds: 0,
        exercises: [optimizedExercise('Clean', 8), optimizedExercise('Row', 12)],
      },
    });

    await optimizeWod(baseWod(), false, 'es');

    const [, requestInit] = (global.fetch as jest.Mock).mock.calls[0];
    const payload = JSON.parse(requestInit.body);
    expect(payload).toMatchObject({ version: 'v2', language: 'ES' });
    expect(requestInit.headers.Authorization).toBe('Bearer user-token');
  });

  describe('graceful degradation', () => {
    it('returns the original WOD when no access token is available', async () => {
      mockGetSession.mockResolvedValue({ data: { session: null } });
      const wod = baseWod();

      const result = await optimizeWod(wod);

      expect(result).toBe(wod);
      expect(global.fetch).not.toHaveBeenCalled();
    });

    it('returns the original WOD when the request fails', async () => {
      mockFetchOnce({}, { ok: false, status: 500 });
      const wod = baseWod();

      const result = await optimizeWod(wod);
      expect(result).toBe(wod);
    });

    it('returns the original WOD when the response is invalid', async () => {
      mockFetchOnce({ wod: { wodType: 'AMRAP', exercises: 'nope' } });
      const wod = baseWod();

      const result = await optimizeWod(wod);
      expect(result).toBe(wod);
    });

    it('returns the original WOD when fetch throws', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('network down'));
      const wod = baseWod();

      const result = await optimizeWod(wod);
      expect(result).toBe(wod);
    });
  });
});

describe('isOptimizedWod', () => {
  const validExercise = { name: 'Clean', demoUrl: 'u', scales: [], reps: 10 };

  it('accepts a valid AMRAP workout', () => {
    expect(
      isOptimizedWod({ wodType: 'AMRAP', timeCap: 12, exercises: [validExercise] }),
    ).toBe(true);
  });

  it('accepts monostructural exercises without reps', () => {
    expect(
      isOptimizedWod({
        wodType: 'EMOM',
        timeCap: 12,
        exercises: [{ name: 'Row', demoUrl: 'u', scales: [], metric: 'cal', value: 15 }],
      }),
    ).toBe(true);
  });

  it.each([
    ['not an object', null],
    ['missing exercises', { wodType: 'AMRAP', timeCap: 12 }],
    ['timed format without timeCap', { wodType: 'AMRAP', exercises: [validExercise] }],
    ['For Time without rounds', { wodType: 'For Time', exercises: [validExercise] }],
    ['exercise missing reps', { wodType: 'AMRAP', timeCap: 12, exercises: [{ name: 'x', demoUrl: 'u', scales: [] }] }],
    ['invalid scale', { wodType: 'AMRAP', timeCap: 12, exercises: [{ name: 'x', demoUrl: 'u', reps: 5, scales: [{ description: 1 }] }] }],
  ])('rejects %s', (_label, input) => {
    expect(isOptimizedWod(input)).toBe(false);
  });
});
