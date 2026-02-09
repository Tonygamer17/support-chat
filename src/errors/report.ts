import { APP_ERROR_CATALOG, type AppErrorCode } from './catalog';

function normalizeError(error: unknown) {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };
  }

  return {
    name: 'UnknownError',
    message: String(error),
  };
}

export function reportAppError(code: AppErrorCode, error: unknown, extra?: Record<string, unknown>): string {
  const meta = APP_ERROR_CATALOG[code];
  const normalized = normalizeError(error);

  console.error(`[${meta.code}] ${meta.userMessage}`, {
    location: `${meta.file} > ${meta.scope}`,
    probableCause: meta.probableCause,
    error: normalized,
    extra,
  });

  return meta.userMessage;
}
