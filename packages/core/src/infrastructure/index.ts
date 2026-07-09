// Infrastructure clients: Drizzle client re-exported from @template/db, plus
// whatever external services your domain needs (search index, payment
// provider, auth provider, etc.). Only useCases and route handlers (via
// useCases) should import from here — repositories take a Database
// instance as a parameter instead of importing a client directly, so they
// stay swappable/testable.
//
// Empty by default — add clients here as you wire real integrations.
export {}
