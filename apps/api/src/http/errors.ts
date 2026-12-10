import { DomainError } from '@template/core';
import type { Context } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { ZodError } from 'zod';

const STATUS: Record<string, number> = {
  validation_failed: 422,
  not_found: 404,
  conflict: 409,
  forbidden: 403,
};

/** Single translation point from domain/validation failures to HTTP. */
export function toErrorResponse(error: unknown, c: Context) {
  if (error instanceof ZodError) {
    return c.json(
      {
        error: { code: 'validation_failed', message: 'Request body failed validation', issues: error.issues },
      },
      422,
    );
  }
  if (error instanceof DomainError) {
    const status = STATUS[error.code] ?? 400;
    return c.json({ error: { code: error.code, message: error.message } }, status as 400);
  }
  if (error instanceof HTTPException) {
    return c.json({ error: { code: 'http_error', message: error.message } }, error.status);
  }
  console.error('[api] unhandled', error);
  return c.json({ error: { code: 'internal_error', message: 'Something went wrong' } }, 500);
}
