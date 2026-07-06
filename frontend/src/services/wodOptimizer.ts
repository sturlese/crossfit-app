import Constants from 'expo-constants';
import { Wod, WarmupStep } from '../types/wod';
import { supabase } from './supabase';
import { createLogger } from './logging';

const log = createLogger('WodOptimizer');

const REQUEST_TIMEOUT_MS = 20_000;
/** Shared secret for the edge function; only used with the in-app dev login. */
const DEV_AUTH_TOKEN = 'XXX';

interface OptimizedExercise {
  name: string;
  demoUrl: string;
  scales: Array<{ description: string; relative_intensity: number | string }>;
  reps?: number;
  metric?: string;
  value?: number;
}

interface OptimizedWod {
  wodType: string;
  timeCap: number;
  rounds: number;
  exercises: OptimizedExercise[];
}

interface ProxyResponse {
  wod: OptimizedWod;
  warmup?: WarmupStep[];
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isValidScale = (scale: unknown): boolean =>
  isRecord(scale) &&
  typeof scale.description === 'string' &&
  (typeof scale.relative_intensity === 'number' || typeof scale.relative_intensity === 'string');

const isValidExercise = (exercise: unknown): boolean => {
  if (!isRecord(exercise)) return false;
  if (typeof exercise.name !== 'string' || typeof exercise.demoUrl !== 'string') return false;
  if (!Array.isArray(exercise.scales) || !exercise.scales.every(isValidScale)) return false;

  // Monostructural exercises are measured by metric/value rather than reps.
  const isMonostructural = Boolean(exercise.metric) && exercise.value !== undefined;
  if (!isMonostructural && typeof exercise.reps !== 'number') return false;

  return true;
};

/** Type guard validating the shape returned by the optimizer edge function. */
export const isOptimizedWod = (wod: unknown): wod is OptimizedWod => {
  if (!isRecord(wod) || typeof wod.wodType !== 'string' || !Array.isArray(wod.exercises)) {
    return false;
  }

  const isTimedFormat = wod.wodType === 'AMRAP' || wod.wodType === 'EMOM';
  if (isTimedFormat && typeof wod.timeCap !== 'number') return false;
  if (wod.wodType === 'For Time' && typeof wod.rounds !== 'number') return false;

  return wod.exercises.every(isValidExercise);
};

const resolveAccessToken = async (useDevLogin: boolean): Promise<string | null> => {
  if (__DEV__ && useDevLogin) {
    return DEV_AUTH_TOKEN;
  }
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
};

const requestOptimization = async (
  wod: Wod,
  accessToken: string,
  userLanguage: string,
  signal: AbortSignal,
): Promise<ProxyResponse | OptimizedWod> => {
  const supabaseUrl = Constants.expoConfig?.extra?.SUPABASE_URL;
  if (!supabaseUrl) {
    throw new Error('Missing SUPABASE_URL in app config');
  }

  const response = await fetch(`${supabaseUrl}/functions/v1/proxyWODValidator`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ wod, version: 'v2', language: userLanguage.toUpperCase() }),
    signal,
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`Optimizer responded ${response.status} ${response.statusText} ${detail}`.trim());
  }

  return response.json();
};

const mergeOptimizedWod = (
  original: Wod,
  optimized: OptimizedWod,
  warmup?: WarmupStep[],
): Wod => ({
  ...original,
  timeCap: optimized.timeCap,
  rounds: original.wodType === 'For Time' ? optimized.rounds : original.rounds,
  exercises: original.exercises.map((exercise, index) => ({
    ...exercise,
    reps: optimized.exercises[index]?.reps ?? exercise.reps,
  })),
  warmup,
});

/**
 * Asks the optimizer edge function to tune reps/timing for a generated WOD and
 * to build a matching warmup. Any failure degrades gracefully to the original
 * WOD so the athlete is never blocked.
 */
export async function optimizeWod(
  wod: Wod,
  useDevLogin = false,
  userLanguage = 'en',
): Promise<Wod> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const accessToken = await resolveAccessToken(useDevLogin);
    if (!accessToken) {
      throw new Error('No authentication token available');
    }

    const payload = await requestOptimization(wod, accessToken, userLanguage || 'en', controller.signal);
    const optimizedWod = 'wod' in payload ? payload.wod : payload;
    const warmup = 'wod' in payload ? payload.warmup : undefined;

    if (!isOptimizedWod(optimizedWod)) {
      log.warn('Optimizer returned an invalid WOD; keeping the original');
      return wod;
    }

    return mergeOptimizedWod(wod, optimizedWod, warmup);
  } catch (error) {
    log.error('WOD optimization failed; keeping the original', error);
    return wod;
  } finally {
    clearTimeout(timeoutId);
  }
}
