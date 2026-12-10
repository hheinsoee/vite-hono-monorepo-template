/** Every environment value is read once, here, and never again. */
const required = (key: string): string => {
  const value = process.env[key];
  if (!value) throw new Error(`Missing required environment variable ${key}`);
  return value;
};

export interface ApiConfig {
  port: number;
  databaseUrl: string;
  auth: { secret: string; baseUrl: string; trustedOrigins: string[] };
  storage: {
    endpoint: string;
    publicEndpoint: string;
    bucket: string;
    accessKeyId: string;
    secretAccessKey: string;
    region: string;
  };
}

export function loadConfig(): ApiConfig {
  return {
    port: Number(process.env.PORT ?? 8787),
    databaseUrl: required('DATABASE_URL'),
    auth: {
      secret: required('BETTER_AUTH_SECRET'),
      baseUrl: process.env.BETTER_AUTH_URL ?? 'http://localhost:8787',
      trustedOrigins: (process.env.TRUSTED_ORIGINS ?? 'http://localhost:5173')
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
    },
    storage: {
      endpoint: process.env.S3_ENDPOINT ?? 'http://minio:9000',
      publicEndpoint: process.env.S3_PUBLIC_ENDPOINT ?? 'http://localhost:9000',
      bucket: process.env.S3_BUCKET ?? 'template-media',
      accessKeyId: process.env.S3_ACCESS_KEY ?? 'minioadmin',
      secretAccessKey: process.env.S3_SECRET_KEY ?? 'minioadmin',
      region: process.env.S3_REGION ?? 'us-east-1',
    },
  };
}
