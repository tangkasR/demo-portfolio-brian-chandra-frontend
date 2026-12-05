import { z } from 'zod';
import { ApiError, apiRequest } from '@/lib/api-client';
import { validateImageFile } from '@/utils/image-validation';

export const MAX_VIDEO_BYTES = 5_242_880; // 5 MB

export const ALLOWED_VIDEO_MIME_TYPES = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
] as const;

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

/**
 * Memvalidasi video proyek: wajib format MP4/WebM/MOV, tidak kosong,
 * dan maksimal 5.242.880 bytes (5 MB).
 */
export function validateVideoFile(file: File | null | undefined): string | null {
  if (!file) {
    return 'Pilih berkas video terlebih dahulu.';
  }

  const normalizedType = file.type.toLowerCase();
  const hasAllowedMime = (
    ALLOWED_VIDEO_MIME_TYPES as readonly string[]
  ).includes(normalizedType);
  const hasAllowedExtension = /\.(mp4|webm|mov)$/i.test(file.name);

  if (!hasAllowedMime && !hasAllowedExtension) {
    return 'Format video harus berupa MP4, WebM, atau MOV.';
  }

  if (file.size <= 0) {
    return 'Berkas video tampak kosong. Pilih berkas lain.';
  }

  if (file.size > MAX_VIDEO_BYTES) {
    return `Ukuran video (${formatFileSize(file.size)}) melebihi batas maksimal 5 MB (5.242.880 byte).`;
  }

  return null;
}

export interface ProcessImageOptions {
  maxDimension?: number;
  quality?: number;
  applyWatermark?: boolean;
  watermarkText?: string;
}

export interface ProcessedImageResult {
  file: File;
  width: number;
  height: number;
  hasWatermark: boolean;
  mimeType: string;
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
  mimeType: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function replaceExtension(filename: string, nextExt: string): string {
  const clean = filename.replace(/\.[^/.]+$/, '') || 'gambar';
  return `${clean}.${nextExt}`;
}

/**
 * Mengoptimalkan resolusi gambar sisi klien via Canvas API (maks 1920px, tanpa upscaling)
 * dan menerapkan watermark editorial halus secara opsional.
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
    applyWatermark = false,
    watermarkText = '© Brian Chandra',
  } = options;

  const source = await decodeImageSource(file);

  try {
    const longestSide = Math.max(source.width, source.height, 1);
    const scale = longestSide > maxDimension ? maxDimension / longestSide : 1;
    const targetWidth = Math.max(1, Math.round(source.width * scale));
    const targetHeight = Math.max(1, Math.round(source.height * scale));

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
    source.draw(ctx, targetWidth, targetHeight);

    if (applyWatermark && watermarkText.trim()) {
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

    let outputMime = 'image/webp';
    let outputExt = 'webp';
    let blob = await canvasToBlobAsync(canvas, outputMime, quality);

    if (!blob || blob.type !== 'image/webp') {
      outputMime = 'image/jpeg';
      outputExt = 'jpg';
      blob = await canvasToBlobAsync(canvas, outputMime, 0.88);
    }

    if (!blob) {
      throw new ApiError({
        status: 500,
        code: 'IMAGE_ENCODE_FAILED',
        message: 'Gagal mengompresi berkas gambar sebelum diunggah.',
      });
    }

    const processedFile = new File(
      [blob],
      replaceExtension(file.name, outputExt),
      {
        type: outputMime,
        lastModified: Date.now(),
      },
    );

    return {
      file: processedFile,
      width: targetWidth,
      height: targetHeight,
      hasWatermark: applyWatermark,
      mimeType: outputMime,
      sizeBytes: processedFile.size,
    };
  } finally {
    source.cleanup();
  }
}

const rawPresignResponseSchema = z
  .object({
    upload_url: z.string().url().optional(),
    presigned_url: z.string().url().optional(),
    url: z.string().url().optional(),
    object_key: z.string().min(1).optional(),
    storage_key: z.string().min(1).optional(),
    key: z.string().min(1).optional(),
    public_url: z.string().url().nullable().optional(),
    file_url: z.string().url().nullable().optional(),
    headers: z.record(z.string(), z.string()).optional(),
  })
  .passthrough();

export interface PresignedUploadInfo {
  uploadUrl: string;
  objectKey: string;
  publicUrl: string | null;
  headers: Record<string, string>;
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
        message: 'Respons tautan unggah dari server tidak valid.',
      });
      return z.NEVER;
    }

    const uploadUrl =
      parsed.data.upload_url ?? parsed.data.presigned_url ?? parsed.data.url;
    const objectKey =
      parsed.data.object_key ?? parsed.data.storage_key ?? parsed.data.key;

    if (!uploadUrl || !objectKey) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Server tidak mengembalikan URL atau kunci penyimpanan berkas.',
      });
      return z.NEVER;
    }

    return {
      uploadUrl,
      objectKey,
      publicUrl: parsed.data.public_url ?? parsed.data.file_url ?? null,
      headers: parsed.data.headers ?? {},
    };
  });

export interface UploadedMediaAsset {
  objectKey: string;
  publicUrl: string | null;
  contentType: string;
  sizeBytes: number;
}

export async function requestPresignedUpload(input: {
  folder: string;
  filename: string;
  contentType: string;
  fileSize: number;
}): Promise<PresignedUploadInfo> {
  return apiRequest('/api/admin/media/presign-upload', {
    method: 'POST',
    auth: true,
    body: {
      folder: input.folder,
      filename: input.filename,
      file_name: input.filename,
      content_type: input.contentType,
      mime_type: input.contentType,
      file_size: input.fileSize,
      size_bytes: input.fileSize,
    },
    schema: presignEnvelopeSchema,
  });
}

/**
 * Mengunggah berkas secara langsung ke Neon Bucket via presigned URL
 * (tanpa menyisipkan header Authorization aplikasi).
 */
export async function uploadFileViaPresignedUrl(input: {
  file: File;
  folder: string;
}): Promise<UploadedMediaAsset> {
  const contentType = input.file.type || 'application/octet-stream';
  const presigned = await requestPresignedUpload({
    folder: input.folder,
    filename: input.file.name,
    contentType,
    fileSize: input.file.size,
  });

  const headers = new Headers(presigned.headers);
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', contentType);
  }

  let response: Response;
  try {
    response = await fetch(presigned.uploadUrl, {
      method: 'PUT',
      headers,
      body: input.file,
    });
  } catch {
    throw new ApiError({
      status: 0,
      code: 'PRESIGNED_UPLOAD_NETWORK_ERROR',
      message: 'Gagal mengunggah berkas ke penyimpanan media. Periksa koneksi Anda.',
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
    publicUrl: presigned.publicUrl,
    contentType,
    sizeBytes: input.file.size,
  };
}
