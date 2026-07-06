/**
 * Lightweight, dependency-free logging facade.
 *
 * Application code logs through a {@link Logger} instead of calling `console`
 * directly. This keeps log output structured (level + optional scope), lets us
 * silence noisy levels in production, and provides a single seam where a remote
 * sink (Sentry, Bugsnag, …) can be attached later without touching call sites.
 */

export enum LogLevel {
  Debug = 0,
  Info = 1,
  Warn = 2,
  Error = 3,
  Silent = 4,
}

export interface LogRecord {
  level: LogLevel;
  scope?: string;
  message: string;
  meta: unknown[];
}

/**
 * Sink that receives fully-resolved log records. Swap the default
 * console transport in tests, or add a remote transport in production.
 */
export interface LogTransport {
  write(record: LogRecord): void;
}

const CONSOLE_METHOD: Record<Exclude<LogLevel, LogLevel.Silent>, 'debug' | 'info' | 'warn' | 'error'> = {
  [LogLevel.Debug]: 'debug',
  [LogLevel.Info]: 'info',
  [LogLevel.Warn]: 'warn',
  [LogLevel.Error]: 'error',
};

export const consoleTransport: LogTransport = {
  write({ level, scope, message, meta }) {
    if (level === LogLevel.Silent) return;
    const method = CONSOLE_METHOD[level];
    const prefix = scope ? `[${scope}]` : undefined;
    const args = prefix ? [prefix, message, ...meta] : [message, ...meta];
    // eslint-disable-next-line no-console
    console[method](...args);
  },
};

export class Logger {
  constructor(
    private level: LogLevel,
    private readonly transport: LogTransport,
    private readonly scope?: string,
  ) {}

  /** Adjust the minimum level emitted by this logger at runtime. */
  setLevel(level: LogLevel): void {
    this.level = level;
  }

  getLevel(): LogLevel {
    return this.level;
  }

  /** Derive a child logger that tags every record with `scope`. */
  child(scope: string): Logger {
    const namespaced = this.scope ? `${this.scope}:${scope}` : scope;
    return new Logger(this.level, this.transport, namespaced);
  }

  debug(message: string, ...meta: unknown[]): void {
    this.emit(LogLevel.Debug, message, meta);
  }

  info(message: string, ...meta: unknown[]): void {
    this.emit(LogLevel.Info, message, meta);
  }

  warn(message: string, ...meta: unknown[]): void {
    this.emit(LogLevel.Warn, message, meta);
  }

  error(message: string, ...meta: unknown[]): void {
    this.emit(LogLevel.Error, message, meta);
  }

  private emit(level: LogLevel, message: string, meta: unknown[]): void {
    if (level < this.level) return;
    this.transport.write({ level, scope: this.scope, message, meta });
  }
}

const defaultLevel = (): LogLevel => {
  const isDev = typeof __DEV__ !== 'undefined' && __DEV__;
  return isDev ? LogLevel.Debug : LogLevel.Warn;
};

/** Shared root logger for the app. */
export const logger = new Logger(defaultLevel(), consoleTransport);

/** Convenience for feature-scoped loggers: `const log = createLogger('Auth')`. */
export const createLogger = (scope: string): Logger => logger.child(scope);
