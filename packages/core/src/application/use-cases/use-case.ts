/** Who is asking. Resolved once at the HTTP edge from the session. */
export interface Caller {
  userId: string;
}

/** Every use case is a one-method object: one reason to change (SRP), and new
 * behaviour arrives as a new class rather than a new branch (OCP). */
export interface UseCase<Input, Output> {
  execute(input: Input, caller: Caller): Promise<Output>;
}
