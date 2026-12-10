import {
  CreateBucketCommand,
  DeleteObjectCommand,
  HeadBucketCommand,
  PutBucketPolicyCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type { FileStorage, StoredObject } from '@template/core';

export interface S3StorageConfig {
  endpoint: string;
  /** Host the browser can reach; differs from `endpoint` inside Docker. */
  publicEndpoint?: string;
  region?: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
}

/** S3-compatible object storage. MinIO in development, AWS/R2 in production —
 * the core only ever sees the FileStorage port. */
export class S3FileStorage implements FileStorage {
  private readonly client: S3Client;
  private readonly publicBase: string;

  constructor(private readonly config: S3StorageConfig) {
    this.client = new S3Client({
      region: config.region ?? 'us-east-1',
      endpoint: config.endpoint,
      forcePathStyle: true,
      credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey },
    });
    this.publicBase = (config.publicEndpoint ?? config.endpoint).replace(/\/$/, '');
  }

  async createUploadUrl(input: { key: string; contentType: string; expiresInSeconds?: number }): Promise<StoredObject> {
    const signed = await getSignedUrl(
      this.client,
      new PutObjectCommand({ Bucket: this.config.bucket, Key: input.key, ContentType: input.contentType }),
      { expiresIn: input.expiresInSeconds ?? 900 },
    );
    // Signing happens against the in-cluster endpoint; the browser needs the public host.
    const url = signed.replace(this.config.endpoint.replace(/\/$/, ''), this.publicBase);
    return { key: input.key, url };
  }

  publicUrl(key: string): string {
    return `${this.publicBase}/${this.config.bucket}/${key}`;
  }

  async delete(key: string): Promise<void> {
    await this.client.send(new DeleteObjectCommand({ Bucket: this.config.bucket, Key: key }));
  }

  /** Dev convenience: create the bucket and make objects publicly readable. */
  async ensureBucket(): Promise<void> {
    try {
      await this.client.send(new HeadBucketCommand({ Bucket: this.config.bucket }));
    } catch {
      await this.client.send(new CreateBucketCommand({ Bucket: this.config.bucket }));
    }
    await this.client.send(
      new PutBucketPolicyCommand({
        Bucket: this.config.bucket,
        Policy: JSON.stringify({
          Version: '2012-10-17',
          Statement: [
            {
              Effect: 'Allow',
              Principal: '*',
              Action: ['s3:GetObject'],
              Resource: [`arn:aws:s3:::${this.config.bucket}/*`],
            },
          ],
        }),
      }),
    );
  }
}
