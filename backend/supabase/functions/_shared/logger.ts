/**
 * Minimal structured logger for edge functions.
 *
 * Keeps server output readable and free of debug noise. The log level is read
 * once from the `LOG_LEVEL` environment variable (defaults to `info`).
 */

type Level = "debug" | "info" | "warn" | "error";

const ORDER: Record<Level, number> = { debug: 0, info: 1, warn: 2, error: 3 };

const envLevel = ((): Level => {
  const raw = (globalThis as { Deno?: { env: { get(k: string): string | undefined } } }).Deno
    ?.env.get("LOG_LEVEL")
    ?.toLowerCase();
  return raw && raw in ORDER ? (raw as Level) : "info";
})();

export interface Logger {
  debug(message: string, meta?: unknown): void;
  info(message: string, meta?: unknown): void;
  warn(message: string, meta?: unknown): void;
  error(message: string, meta?: unknown): void;
}

export const createLogger = (scope: string): Logger => {
  const emit = (level: Level, message: string, meta?: unknown): void => {
    if (ORDER[level] < ORDER[envLevel]) return;
    const line = `[${scope}] ${message}`;
    if (meta === undefined) console[level](line);
    else console[level](line, meta);
  };

  return {
    debug: (m, meta) => emit("debug", m, meta),
    info: (m, meta) => emit("info", m, meta),
    warn: (m, meta) => emit("warn", m, meta),
    error: (m, meta) => emit("error", m, meta),
  };
};
