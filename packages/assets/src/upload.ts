import { Storage } from "@google-cloud/storage";
import type { AssetConfig, UploadOptions, UploadResult } from "./types";
import { validateFile } from "./validation";

const UNSAFE_CHARS = /[^a-zA-Z0-9._-]/g;
const LEADING_TRAILING_SLASHES = /^\/+|\/+$/g;
const TRAILING_SLASHES = /\/+$/;

function createStorageClient(config: AssetConfig): Storage {
  const options: ConstructorParameters<typeof Storage>[0] = {};
  if (config.projectId) {
    options.projectId = config.projectId;
  }
  if (config.keyFilePath) {
    options.keyFilename = config.keyFilePath;
  }
  return new Storage(options);
}

function generateObjectKey(filename: string, directory?: string): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).slice(2, 10);
  const safeName = filename.replace(UNSAFE_CHARS, "_");
  const key = `${timestamp}-${random}-${safeName}`;
  if (directory) {
    const safeDir = directory.replace(LEADING_TRAILING_SLASHES, "");
    return `${safeDir}/${key}`;
  }
  return key;
}

function buildCdnUrl(cdnBaseUrl: string, objectKey: string): string {
  const base = cdnBaseUrl.replace(TRAILING_SLASHES, "");
  return `${base}/${objectKey}`;
}

async function uploadAsset(
  config: AssetConfig,
  file: Buffer,
  mimeType: string,
  originalFilename: string,
  options?: UploadOptions
): Promise<UploadResult> {
  const validation = validateFile(mimeType, file.length);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const storage = createStorageClient(config);
  const bucket = storage.bucket(config.bucketName);

  const filename = options?.filename ?? originalFilename;
  const objectKey = generateObjectKey(filename, options?.directory);

  const blob = bucket.file(objectKey);
  await blob.save(file, {
    contentType: mimeType,
    metadata: {
      cacheControl: "public, max-age=31536000, immutable",
    },
  });

  const cdnUrl = buildCdnUrl(config.cdnBaseUrl, objectKey);

  return {
    cdnUrl,
    gcsPath: `gs://${config.bucketName}/${objectKey}`,
  };
}

export { buildCdnUrl, createStorageClient, generateObjectKey, uploadAsset };
