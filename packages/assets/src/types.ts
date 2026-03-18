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

const IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/svg+xml",
  "image/webp",
] as const;

const AUDIO_MIME_TYPES = ["audio/mpeg", "audio/ogg", "audio/wav"] as const;

type ImageMimeType = (typeof IMAGE_MIME_TYPES)[number];
type AudioMimeType = (typeof AUDIO_MIME_TYPES)[number];
type AllowedMimeType = AudioMimeType | ImageMimeType;

export type {
  AllowedMimeType,
  AssetConfig,
  AudioMimeType,
  ImageMimeType,
  UploadOptions,
  UploadResult,
};
export { AUDIO_MIME_TYPES, IMAGE_MIME_TYPES };
