import type { AllowedMimeType } from "./types";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/svg+xml",
  "image/webp",
]);

const ALLOWED_AUDIO_TYPES = new Set(["audio/mpeg", "audio/ogg", "audio/wav"]);

const ALLOWED_MIME_TYPES: Set<string> = new Set([
  ...ALLOWED_IMAGE_TYPES,
  ...ALLOWED_AUDIO_TYPES,
]);

/** Max file size: 10 MB for images, 20 MB for audio */
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const MAX_AUDIO_SIZE = 20 * 1024 * 1024;

const EXTENSION_MAP: Record<string, AllowedMimeType> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".wav": "audio/wav",
  ".webp": "image/webp",
};

interface ValidationResult {
  error?: string;
  valid: boolean;
}

function isAllowedMimeType(mimeType: string): mimeType is AllowedMimeType {
  return ALLOWED_MIME_TYPES.has(mimeType);
}

function isImageType(mimeType: string): boolean {
  return ALLOWED_IMAGE_TYPES.has(mimeType);
}

function isAudioType(mimeType: string): boolean {
  return ALLOWED_AUDIO_TYPES.has(mimeType);
}

function getMaxSizeForType(mimeType: string): number {
  return isAudioType(mimeType) ? MAX_AUDIO_SIZE : MAX_IMAGE_SIZE;
}

function validateFile(mimeType: string, sizeBytes: number): ValidationResult {
  if (!isAllowedMimeType(mimeType)) {
    return {
      valid: false,
      error: `Unsupported file type: ${mimeType}. Allowed: ${[...ALLOWED_MIME_TYPES].join(", ")}`,
    };
  }

  const maxSize = getMaxSizeForType(mimeType);
  if (sizeBytes > maxSize) {
    const maxMb = Math.round(maxSize / (1024 * 1024));
    return {
      valid: false,
      error: `File too large: ${Math.round(sizeBytes / (1024 * 1024))}MB exceeds ${maxMb}MB limit for ${mimeType}`,
    };
  }

  return { valid: true };
}

function mimeTypeFromExtension(filename: string): AllowedMimeType | null {
  const ext = filename.slice(filename.lastIndexOf(".")).toLowerCase();
  return EXTENSION_MAP[ext] ?? null;
}

export type { ValidationResult };
export {
  ALLOWED_MIME_TYPES,
  EXTENSION_MAP,
  getMaxSizeForType,
  isAllowedMimeType,
  isAudioType,
  isImageType,
  MAX_AUDIO_SIZE,
  MAX_IMAGE_SIZE,
  mimeTypeFromExtension,
  validateFile,
};
