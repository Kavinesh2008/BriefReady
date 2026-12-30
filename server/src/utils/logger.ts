export type LogMeta = Record<string, unknown>;

function formatMessage(level: 'INFO' | 'WARN' | 'ERROR', message: string, meta?: LogMeta): string {
  const timestamp = new Date().toISOString();
  const base = `[${timestamp}] [${level}] ${message}`;
  return meta && Object.keys(meta).length > 0 ? `${base} ${JSON.stringify(meta)}` : base;
}

export const logger = {
  info(message: string, meta?: LogMeta): void {
    console.log(formatMessage('INFO', message, meta));
  },
  warn(message: string, meta?: LogMeta): void {
    console.warn(formatMessage('WARN', message, meta));
  },
  error(message: string, meta?: LogMeta): void {
    console.error(formatMessage('ERROR', message, meta));
  },
};
