import Constants from 'expo-constants';

/**
 * Development-login identity.
 *
 * Nothing here is hardcoded: the whole dev identity (email included) is sourced
 * from the developer's local, git-ignored `.env` and surfaced through
 * `app.config.js` `extra`. This keeps dev credentials out of the public repo —
 * without them, the public Supabase anon key alone can't be used to obtain a
 * session for a real account.
 *
 * Dev login is only ever available inside Expo Go (see `PlatformUtils.isDevModeEnabled`).
 */
export interface DevLoginConfig {
  email: string;
  password: string;
  userId: string;
  name: string;
}

/**
 * Returns the configured dev-login identity, or `null` when it hasn't been set
 * up on this build (e.g. any production/EAS build, or a local env missing the
 * required variables). Callers must treat `null` as "dev login disabled".
 */
export function getDevLoginConfig(): DevLoginConfig | null {
  const extra = Constants.expoConfig?.extra;
  const email: string | undefined = extra?.DEV_LOGIN_EMAIL;
  const password: string | undefined = extra?.DEV_LOGIN_PASSWORD;

  // Email + password are the required secrets; without them dev login is off.
  if (!email || !password) {
    return null;
  }

  return {
    email,
    password,
    // Transient placeholder id (a valid UUID) used only until Supabase returns the
    // real user id after sign-in. Not sensitive; overridable via env if needed.
    userId: extra?.DEV_LOGIN_USER_ID || '00000000-0000-4000-8000-000000000001',
    name: extra?.DEV_LOGIN_NAME || 'Development User',
  };
}
