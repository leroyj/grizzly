type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const isProduction = import.meta.env.PROD;

function emit(level: LogLevel, args: unknown[]): void {
  if (level === 'debug' && isProduction) {
    return;
  }
  console[level](...args);
}

/**
 * Thin logger so debug output is dropped from production builds and lint can
 * forbid direct console usage in application code.
 */
export const logger = {
  debug: (...args: unknown[]): void => emit('debug', args),
  info: (...args: unknown[]): void => emit('info', args),
  warn: (...args: unknown[]): void => emit('warn', args),
  error: (...args: unknown[]): void => emit('error', args),
};
