// Domain error taxonomy — zero dependencies, never imports from other layers.
// Repositories/useCases throw these; apps/api route handlers translate them to
// HTTP status codes (never the other way around — domain never imports HTTP concepts).

export class DomainError extends Error {
  constructor(message: string) {
    super(message)
    this.name = new.target.name
  }
}

export class NotFoundError extends DomainError {
  constructor(entity: string, id?: string) {
    super(id ? `${entity} not found: ${id}` : `${entity} not found`)
  }
}

export class ConflictError extends DomainError {}

export class ValidationError extends DomainError {}

/**
 * Thrown by use cases that require a permission/tier the caller doesn't
 * have. Callers must surface this as an authorization error, never
 * partial/zeroed data.
 */
export class AuthorizationError extends DomainError {}

/**
 * Thrown when a caller has exhausted some quota (e.g. a rate limit or
 * plan-tier cap). Example error, not wired to any real quota logic here.
 */
export class QuotaExceededError extends DomainError {}
