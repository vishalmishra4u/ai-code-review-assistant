import type { ErrorRequestHandler } from 'express';

export const errorHandler: ErrorRequestHandler = (err: unknown, _req, res, _next) => {
  const message = err instanceof Error ? err.message : 'Unexpected error';
  const status = (err as { status?: number })?.status;
  const isClientError = typeof status === 'number' && status >= 400 && status < 500;
  const isMissingKey = message.includes('OPENAI_API_KEY is not configured');
  const isPayloadTooLarge = message.includes('request entity too large');
  const httpStatus = isMissingKey ? 503 : isPayloadTooLarge ? 413 : isClientError ? status! : 500;

  if (httpStatus >= 500) console.error('[error]', err);
  res.status(httpStatus).json({
    error: httpStatus === 500 ? 'Internal server error' : message,
    ...(process.env.NODE_ENV !== 'production' && httpStatus === 500 ? { details: message } : {})
  });
};
