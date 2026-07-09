// Barrel export for all cross-app Zod schemas / DTOs.
// apps/api validates requests with these; apps/web + apps/admin infer types
// from the same schemas instead of hand-duplicating shapes.

export * from './dto/index.js';
