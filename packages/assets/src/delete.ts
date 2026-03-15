import { Storage } from "@google-cloud/storage";
import type { AssetConfig } from "./types";

const TRAILING_SLASHES = /\/+$/;

function extractObjectKey(cdnUrl: string, cdnBaseUrl: string): string | null {
  const base = cdnBaseUrl.replace(TRAILING_SLASHES, "");
  if (!cdnUrl.startsWith(base)) {
    return null;
  }
  const key = cdnUrl.slice(base.length + 1);
  if (key.length === 0) {
    return null;
  }
  return key;
}

async function deleteAsset(config: AssetConfig, cdnUrl: string): Promise<void> {
  const objectKey = extractObjectKey(cdnUrl, config.cdnBaseUrl);
  if (!objectKey) {
    throw new Error(
      `Invalid CDN URL: ${cdnUrl} does not match base ${config.cdnBaseUrl}`
    );
  }

  const options: ConstructorParameters<typeof Storage>[0] = {};
  if (config.projectId) {
    options.projectId = config.projectId;
  }
  if (config.keyFilePath) {
    options.keyFilename = config.keyFilePath;
  }

  const storage = new Storage(options);
  const bucket = storage.bucket(config.bucketName);
  await bucket.file(objectKey).delete();
}

export { deleteAsset, extractObjectKey };
