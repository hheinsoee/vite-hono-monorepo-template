/** Wall clock as a dependency: use cases stay deterministic under test. */
export interface Clock {
  now(): Date;
}

export interface IdGenerator {
  next(): string;
}

export interface StoredObject {
  key: string;
  url: string;
}

/** Object storage (MinIO in development, any S3 in production). */
export interface FileStorage {
  /** Pre-signed PUT so browsers upload straight to the bucket, never through the API. */
  createUploadUrl(input: { key: string; contentType: string; expiresInSeconds?: number }): Promise<StoredObject>;
  publicUrl(key: string): string;
  delete(key: string): Promise<void>;
}

export interface Logger {
  info(message: string, meta?: Record<string, unknown>): void;
  warn(message: string, meta?: Record<string, unknown>): void;
  error(message: string, meta?: Record<string, unknown>): void;
}
