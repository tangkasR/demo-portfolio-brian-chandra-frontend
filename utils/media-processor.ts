import { z } from 'zod';
import { ApiError, apiRequest } from '@/lib/api-client';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_BYTES,
  validateImageFile,
  type AllowedImageMimeType,
} from '@/utils/image-validation';

export const MAX_VIDEO_BYTES = 5_242_880; // 5 MB batas akhir yang diterima backend

/** Batas maksimum berkas video mentah sebelum kompresi otomatis di browser (80 MB). */
export const MAX_RAW_VIDEO_INPUT_BYTES = 80 * 1024 * 1024;

export const ALLOWED_VIDEO_MIME_TYPES = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
] as const;

export type AllowedVideoMimeType = (typeof ALLOWED_VIDEO_MIME_TYPES)[number];

export type PresignUploadPurpose =
  | 'profile'
  | 'gear'
  | 'gear_item'
  | 'project_cover'
  | 'project_gallery'
  | 'project_video';

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return '0 B';
  }
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function resolveImageMimeType(file: File): AllowedImageMimeType | null {
  const normalized = file.type.trim().toLowerCase();
  if (normalized === 'image/jpg') {
    return 'image/jpeg';
  }
  if ((ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(normalized)) {
    return normalized as AllowedImageMimeType;
  }

  const lowerName = file.name.toLowerCase();
  if (/\.jpe?g$/.test(lowerName)) return 'image/jpeg';
  if (/\.png$/.test(lowerName)) return 'image/png';
  if (/\.webp$/.test(lowerName)) return 'image/webp';
  return null;
}

export function resolveVideoMimeType(file: File): AllowedVideoMimeType | null {
  const normalized = file.type.trim().toLowerCase();
  if ((ALLOWED_VIDEO_MIME_TYPES as readonly string[]).includes(normalized)) {
    return normalized as AllowedVideoMimeType;
  }

  const lowerName = file.name.toLowerCase();
  if (/\.mp4$/.test(lowerName)) return 'video/mp4';
  if (/\.webm$/.test(lowerName)) return 'video/webm';
  if (/\.mov$/.test(lowerName)) return 'video/quicktime';
  return null;
}

export function ensureMatchingExtension(
  filename: string,
  contentType: AllowedImageMimeType | AllowedVideoMimeType,
): string {
  const cleanBase = filename.replace(/\.[^/.]+$/, '').trim() || 'media';
  switch (contentType) {
    case 'image/jpeg':
      return `${cleanBase}.jpg`;
    case 'image/png':
      return `${cleanBase}.png`;
    case 'image/webp':
      return `${cleanBase}.webp`;
    case 'video/mp4':
      return `${cleanBase}.mp4`;
    case 'video/webm':
      return `${cleanBase}.webm`;
    case 'video/quicktime':
      return `${cleanBase}.mov`;
  }
}

export function needsVideoCompression(file: File | null | undefined): boolean {
  return Boolean(file && file.size > MAX_VIDEO_BYTES);
}

/**
 * Memvalidasi video proyek: wajib format MP4/WebM/MOV, tidak kosong,
 * dan maksimal 80 MB sebelum kompresi otomatis (video > 5 MB otomatis dikompresi <= 5 MB).
 */
export function validateVideoFile(file: File | null | undefined): string | null {
  if (!file) {
    return 'Pilih berkas video terlebih dahulu.';
  }

  const resolvedMime = resolveVideoMimeType(file);
  if (!resolvedMime) {
    return 'Format video harus berupa MP4, WebM, atau MOV.';
  }

  if (file.size <= 0) {
    return 'Berkas video tampak kosong. Pilih berkas lain.';
  }

  if (file.size > MAX_RAW_VIDEO_INPUT_BYTES) {
    return `Ukuran video mentah (${formatFileSize(file.size)}) melebihi batas aman pemrosesan browser 80 MB. Pangkas durasi atau kecilkan video terlebih dahulu.`;
  }

  return null;
}

export interface ProcessImageOptions {
  maxDimension?: number;
  quality?: number;
  maxBytes?: number;
  applyWatermark?: boolean;
  watermarkText?: string;
}

export interface ProcessedImageResult {
  file: File;
  width: number;
  height: number;
  hasWatermark: boolean;
  mimeType: AllowedImageMimeType;
  sizeBytes: number;
}

async function decodeImageSource(file: File): Promise<{
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
  cleanup: () => void;
}> {
  if (typeof createImageBitmap === 'function') {
    const bitmap = await createImageBitmap(file);
    return {
      width: bitmap.width,
      height: bitmap.height,
      draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
      cleanup: () => bitmap.close(),
    };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new window.Image();
      element.onload = () => resolve(element);
      element.onerror = () =>
        reject(new Error('Gagal membaca berkas gambar di browser.'));
      element.src = objectUrl;
    });

    return {
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (error) {
    URL.revokeObjectURL(objectUrl);
    throw error;
  }
}

function canvasToBlobAsync(
  canvas: HTMLCanvasElement,
  mimeType: AllowedImageMimeType,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function drawWatermark(
  ctx: CanvasRenderingContext2D,
  targetWidth: number,
  targetHeight: number,
  watermarkText: string,
) {
  const fontSize = Math.max(14, Math.min(28, Math.round(targetWidth * 0.018)));
  const paddingX = Math.max(18, Math.round(targetWidth * 0.025));
  const paddingY = Math.max(16, Math.round(targetHeight * 0.025));

  ctx.save();
  ctx.font = `500 ${fontSize}px Georgia, serif`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.shadowColor = 'rgba(11, 17, 30, 0.55)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 1;
  ctx.fillStyle = 'rgba(248, 250, 252, 0.76)';
  ctx.fillText(
    watermarkText.trim(),
    targetWidth - paddingX,
    targetHeight - paddingY,
  );
  ctx.restore();
}

async function encodeCanvasUnderLimit(options: {
  source: {
    width: number;
    height: number;
    draw: (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
  };
  dimensionCap: number;
  initialQuality: number;
  maxBytes: number;
  applyWatermark: boolean;
  watermarkText: string;
}): Promise<{
  blob: Blob;
  mimeType: AllowedImageMimeType;
  width: number;
  height: number;
} | null> {
  const longestSide = Math.max(options.source.width, options.source.height, 1);
  const clampedCap = Math.min(options.dimensionCap, 6000);
  const scale = longestSide > clampedCap ? clampedCap / longestSide : 1;
  const targetWidth = Math.max(1, Math.min(6000, Math.round(options.source.width * scale)));
  const targetHeight = Math.max(1, Math.min(6000, Math.round(options.source.height * scale)));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new ApiError({
      status: 500,
      code: 'CANVAS_UNAVAILABLE',
      message: 'Peramban tidak mendukung pemrosesan gambar Canvas.',
    });
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  options.source.draw(ctx, targetWidth, targetHeight);

  if (options.applyWatermark && options.watermarkText.trim()) {
    drawWatermark(ctx, targetWidth, targetHeight, options.watermarkText);
  }

  const qualitySteps = Array.from(
    new Set([options.initialQuality, 0.76, 0.64, 0.52, 0.42].map((q) => Number(q.toFixed(2)))),
  ).sort((a, b) => b - a);

  const probeMime = await canvasToBlobAsync(canvas, 'image/webp', qualitySteps[0]);
  const outputMime: AllowedImageMimeType =
    probeMime && probeMime.type === 'image/webp' ? 'image/webp' : 'image/jpeg';

  if (outputMime === 'image/webp' && probeMime && probeMime.size <= options.maxBytes) {
    return {
      blob: probeMime,
      mimeType: outputMime,
      width: targetWidth,
      height: targetHeight,
    };
  }

  for (const quality of qualitySteps) {
    if (outputMime === 'image/webp' && quality === qualitySteps[0] && probeMime) {
      continue;
    }
    const blob = await canvasToBlobAsync(canvas, outputMime, quality);
    if (blob && blob.size <= options.maxBytes) {
      return {
        blob,
        mimeType: outputMime,
        width: targetWidth,
        height: targetHeight,
      };
    }
  }

  return null;
}

/**
 * Mengoptimalkan resolusi dan ukuran berkas gambar sisi klien via Canvas API
 * (tanpa upscaling, otomatis di bawah 3 MiB) dan menerapkan watermark halus opsional.
 */
export async function processImageForUpload(
  file: File,
  options: ProcessImageOptions = {},
): Promise<ProcessedImageResult> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new ApiError({
      status: 400,
      code: 'INVALID_IMAGE_FILE',
      message: validationError,
    });
  }

  const {
    maxDimension = 1920,
    quality = 0.86,
    maxBytes = MAX_IMAGE_BYTES,
    applyWatermark = false,
    watermarkText = '© Brian Chandra',
  } = options;

  const source = await decodeImageSource(file);

  try {
    const dimensionCandidates = Array.from(
      new Set([maxDimension, 1600, 1280, 960].filter((d) => d <= maxDimension)),
    ).sort((a, b) => b - a);

    let encoded: {
      blob: Blob;
      mimeType: AllowedImageMimeType;
      width: number;
      height: number;
    } | null = null;

    for (const dimensionCap of dimensionCandidates) {
      encoded = await encodeCanvasUnderLimit({
        source,
        dimensionCap,
        initialQuality: quality,
        maxBytes,
        applyWatermark,
        watermarkText,
      });
      if (encoded) break;
    }

    if (!encoded) {
      throw new ApiError({
        status: 413,
        code: 'IMAGE_TOO_LARGE',
        message:
          'Ukuran gambar setelah optimasi masih melebihi batas maksimal 3 MB. Pilih gambar dengan resolusi lebih rendah.',
      });
    }

    const processedFile = new File(
      [encoded.blob],
      ensureMatchingExtension(file.name, encoded.mimeType),
      {
        type: encoded.mimeType,
        lastModified: Date.now(),
      },
    );

    return {
      file: processedFile,
      width: encoded.width,
      height: encoded.height,
      hasWatermark: applyWatermark,
      mimeType: encoded.mimeType,
      sizeBytes: processedFile.size,
    };
  } finally {
    source.cleanup();
  }
}

const rawPresignResponseSchema = z.object({
  upload_url: z.string().url(),
  method: z.string().min(1).default('PUT'),
  object_key: z.string().min(1),
  headers: z.record(z.string(), z.string()).default({}),
  max_size_bytes: z.number().int().positive().optional(),
  expires_in_seconds: z.number().int().positive().optional(),
});

export interface PresignedUploadInfo {
  uploadUrl: string;
  method: string;
  objectKey: string;
  headers: Record<string, string>;
  maxSizeBytes?: number;
  expiresInSeconds?: number;
}

const presignEnvelopeSchema: z.ZodType<PresignedUploadInfo> = z
  .unknown()
  .transform((payload, ctx) => {
    const top =
      payload && typeof payload === 'object'
        ? (payload as Record<string, unknown>)
        : null;
    const candidate =
      top && top.data && typeof top.data === 'object' ? top.data : payload;

    const parsed = rawPresignResponseSchema.safeParse(candidate);
    if (!parsed.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Respons tautan unggah presigned dari server tidak valid.',
      });
      return z.NEVER;
    }

    return {
      uploadUrl: parsed.data.upload_url,
      method: parsed.data.method || 'PUT',
      objectKey: parsed.data.object_key,
      headers: parsed.data.headers,
      maxSizeBytes: parsed.data.max_size_bytes,
      expiresInSeconds: parsed.data.expires_in_seconds,
    };
  });

export interface UploadedMediaAsset {
  objectKey: string;
  contentType: AllowedImageMimeType | AllowedVideoMimeType;
  sizeBytes: number;
}

/**
 * Meminta presigned PUT URL dari backend dengan payload ketat sesuai PresignUploadRequest.
 */
export async function requestPresignedUpload(input: {
  purpose: PresignUploadPurpose;
  projectId?: string | null;
  gearId?: string | null;
  contentType: AllowedImageMimeType | AllowedVideoMimeType;
  sizeBytes: number;
  filename?: string | null;
}): Promise<PresignedUploadInfo> {
  const body: Record<string, unknown> = {
    purpose: input.purpose,
    content_type: input.contentType,
    size_bytes: input.sizeBytes,
  };

  if (input.projectId) {
    body.project_id = input.projectId;
  }

  if (input.gearId) {
    body.gear_id = input.gearId;
  }

  if (input.filename) {
    body.filename = ensureMatchingExtension(input.filename, input.contentType);
  }

  return apiRequest('/api/admin/media/presign-upload', {
    method: 'POST',
    auth: true,
    body,
    schema: presignEnvelopeSchema,
  });
}

/**
 * Mengunggah berkas secara langsung ke Neon Object Storage via presigned URL
 * menggunakan hanya header yang dikembalikan server (tanpa header Authorization aplikasi).
 */
export async function uploadFileViaPresignedUrl(input: {
  file: File;
  purpose: PresignUploadPurpose;
  projectId?: string | null;
  gearId?: string | null;
}): Promise<UploadedMediaAsset> {
  const isVideo = input.purpose === 'project_video';
  const contentType = isVideo
    ? resolveVideoMimeType(input.file)
    : resolveImageMimeType(input.file);

  if (!contentType) {
    throw new ApiError({
      status: 415,
      code: 'UNSUPPORTED_MEDIA_TYPE',
      message: isVideo
        ? 'Format video tidak didukung. Gunakan MP4, WebM, atau MOV.'
        : 'Format gambar tidak didukung. Gunakan JPG, PNG, atau WebP.',
    });
  }

  const maxAllowedBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
  if (input.file.size <= 0 || input.file.size > maxAllowedBytes) {
    throw new ApiError({
      status: 413,
      code: 'PAYLOAD_TOO_LARGE',
      message: isVideo
        ? 'Ukuran video melebihi batas maksimal 5 MB.'
        : 'Ukuran gambar melebihi batas maksimal 3 MB.',
    });
  }

  const safeFilename = ensureMatchingExtension(input.file.name, contentType);
  const presigned = await requestPresignedUpload({
    purpose: input.purpose,
    projectId: input.projectId,
    gearId: input.gearId,
    contentType,
    sizeBytes: input.file.size,
    filename: safeFilename,
  });

  const headers = new Headers(presigned.headers);
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', contentType);
  }

  let response: Response;
  try {
    response = await fetch(presigned.uploadUrl, {
      method: presigned.method || 'PUT',
      headers,
      body: input.file,
    });
  } catch {
    throw new ApiError({
      status: 0,
      code: 'PRESIGNED_UPLOAD_NETWORK_ERROR',
      message:
        'Gagal mengunggah berkas ke penyimpanan media. Periksa koneksi atau konfigurasi CORS bucket.',
    });
  }

  if (!response.ok) {
    throw new ApiError({
      status: response.status,
      code: 'PRESIGNED_UPLOAD_FAILED',
      message: `Penyimpanan media menolak berkas (kode ${response.status}). Silakan coba lagi.`,
    });
  }

  return {
    objectKey: presigned.objectKey,
    contentType,
    sizeBytes: input.file.size,
  };
}
