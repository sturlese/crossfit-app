import { Logger, LogLevel, LogRecord, LogTransport, createLogger, logger, consoleTransport } from '../Logger';

const createMemoryTransport = () => {
  const records: LogRecord[] = [];
  const transport: LogTransport = { write: (record) => records.push(record) };
  return { records, transport };
};

describe('Logger', () => {
  it('emits records at or above the configured level', () => {
    const { records, transport } = createMemoryTransport();
    const log = new Logger(LogLevel.Warn, transport);

    log.debug('debug');
    log.info('info');
    log.warn('warn');
    log.error('error');

    expect(records.map((r) => r.level)).toEqual([LogLevel.Warn, LogLevel.Error]);
  });

  it('forwards the message and structured meta', () => {
    const { records, transport } = createMemoryTransport();
    const log = new Logger(LogLevel.Debug, transport);

    log.info('user signed in', { userId: 7 }, 'extra');

    expect(records[0]).toMatchObject({
      level: LogLevel.Info,
      message: 'user signed in',
      meta: [{ userId: 7 }, 'extra'],
    });
  });

  it('suppresses everything at Silent level', () => {
    const { records, transport } = createMemoryTransport();
    const log = new Logger(LogLevel.Silent, transport);

    log.error('should not appear');

    expect(records).toHaveLength(0);
  });

  it('honours a level changed at runtime', () => {
    const { records, transport } = createMemoryTransport();
    const log = new Logger(LogLevel.Error, transport);

    log.warn('ignored');
    log.setLevel(LogLevel.Debug);
    log.debug('captured');

    expect(records).toHaveLength(1);
    expect(records[0].message).toBe('captured');
    expect(log.getLevel()).toBe(LogLevel.Debug);
  });

  it('tags records with the child scope and nests scopes', () => {
    const { records, transport } = createMemoryTransport();
    const root = new Logger(LogLevel.Debug, transport, 'App');

    root.info('root message');
    const auth = root.child('Auth');
    auth.info('scoped message');
    auth.child('Google').info('nested message');

    expect(records.map((r) => r.scope)).toEqual(['App', 'App:Auth', 'App:Auth:Google']);
  });

  it('createLogger derives a scoped logger from the shared root', () => {
    const log = createLogger('Feature');
    expect(log).toBeInstanceOf(Logger);
    expect(log).not.toBe(logger);
  });
});

describe('consoleTransport', () => {
  let spies: Record<'debug' | 'info' | 'warn' | 'error', jest.SpyInstance>;

  beforeEach(() => {
    spies = {
      debug: jest.spyOn(console, 'debug').mockImplementation(() => {}),
      info: jest.spyOn(console, 'info').mockImplementation(() => {}),
      warn: jest.spyOn(console, 'warn').mockImplementation(() => {}),
      error: jest.spyOn(console, 'error').mockImplementation(() => {}),
    };
  });

  it('routes each level to the matching console method with a scope prefix', () => {
    const log = new Logger(LogLevel.Debug, consoleTransport, 'Net');

    log.debug('d');
    log.info('i');
    log.warn('w');
    log.error('e', 1);

    expect(spies.debug).toHaveBeenCalledWith('[Net]', 'd');
    expect(spies.info).toHaveBeenCalledWith('[Net]', 'i');
    expect(spies.warn).toHaveBeenCalledWith('[Net]', 'w');
    expect(spies.error).toHaveBeenCalledWith('[Net]', 'e', 1);
  });

  it('omits the prefix when no scope is set', () => {
    const log = new Logger(LogLevel.Info, consoleTransport);

    log.info('no scope');

    expect(spies.info).toHaveBeenLastCalledWith('no scope');
  });

  it('does not emit at Silent level', () => {
    const log = new Logger(LogLevel.Debug, consoleTransport);
    consoleTransport.write({ level: LogLevel.Silent, message: 'x', meta: [] });
    log.setLevel(LogLevel.Silent);
    expect(spies.debug).not.toHaveBeenCalled();
  });
});
