import type { Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import type { ApiError } from '@wizary/shared';

export class HttpError extends Error {
  constructor(
    public status: ContentfulStatusCode,
    public code: string,
    message?: string,
    public retryAfterSec?: number,
  ) {
    super(message ?? code);
  }
}

export function fail(status: ContentfulStatusCode, code: string, message?: string, retryAfterSec?: number): never {
  throw new HttpError(status, code, message, retryAfterSec);
}

export function errorResponse(c: Context, e: HttpError) {
  const body: ApiError = { error: e.message, code: e.code };
  if (e.retryAfterSec !== undefined) {
    body.retryAfterSec = e.retryAfterSec;
    c.header('Retry-After', String(e.retryAfterSec));
  }
  return c.json(body, e.status);
}

export const DAY_MS = 86_400_000;
export function dayStart(now: number): number {
  return now - (now % DAY_MS);
}
