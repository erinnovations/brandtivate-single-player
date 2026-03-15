interface UploadOptions {
  /** Target directory path within the bucket (e.g. "org/123/projects/456") */
  directory?: string;
  /** Override the generated filename */
  filename?: string;
}

interface UploadResult {
  /** CDN URL for the uploaded file */
  cdnUrl: string;
  /** Full GCS path (bucket + object key) */
  gcsPath: string;
}

interface AssetConfig {
  /** GCS bucket name */
  bucketName: string;
  /** CDN base URL (e.g. "https://cdn.brandtivate.com") */
  cdnBaseUrl: string;
  /** Optional GCS key file path for authentication */
  keyFilePath?: string;
  /** Optional GCS project ID */
  projectId?: string;
}

type ImageMimeType =
  | "image/jpeg"
  | "image/png"
  | "image/svg+xml"
  | "image/webp";

type AudioMimeType = "audio/mpeg" | "audio/ogg" | "audio/wav";

type AllowedMimeType = AudioMimeType | ImageMimeType;

export type {
  AllowedMimeType,
  AssetConfig,
  AudioMimeType,
  ImageMimeType,
  UploadOptions,
  UploadResult,
};
