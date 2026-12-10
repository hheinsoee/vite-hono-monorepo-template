/** Domain-level failures. Transport layers map these to status codes; the
 * domain never knows about HTTP. */
export class DomainError extends Error {
  constructor(
    message: string,
    readonly code: string,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

/** Input violated an invariant of an entity or value object. */
export class ValidationError extends DomainError {
  constructor(
    message: string,
    readonly field?: string,
  ) {
    super(message, 'validation_failed');
  }
}

/** An aggregate referenced by id does not exist (or is not visible to the caller). */
export class NotFoundError extends DomainError {
  constructor(entity: string, id: string) {
    super(`${entity} "${id}" was not found`, 'not_found');
  }
}

/** The action is legal but not allowed in the aggregate's current state. */
export class ConflictError extends DomainError {
  constructor(message: string) {
    super(message, 'conflict');
  }
}

/** Caller is authenticated but lacks the right over this resource. */
export class ForbiddenError extends DomainError {
  constructor(message = 'You do not have access to this resource') {
    super(message, 'forbidden');
  }
}
