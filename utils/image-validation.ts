import { z } from 'zod';
import { apiRequest, isApiError } from '@/lib/api-client';

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/**
 * Memvalidasi file gambar yang dipilih (JPEG/PNG/WebP, maks 5 MB).
 * Mengembalikan pesan error Bahasa Indonesia atau `null` bila valid.
 */
export function validateImageFile(file: File | null | undefined): string | null {
  if (!file) {
    return 'Pilih berkas gambar terlebih dahulu.';
  }

  const normalizedType = file.type.toLowerCase();
  const hasAllowedMime = (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(
    normalizedType,
  );
  const hasAllowedExtension = /\.(jpe?g|png|webp)$/i.test(file.name);

  if (!hasAllowedMime && !hasAllowedExtension) {
    return 'Format gambar harus berupa JPG, PNG, atau WebP.';
  }

  if (file.size <= 0) {
    return 'Berkas gambar tampak kosong. Pilih berkas lain.';
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return 'Ukuran gambar maksimal 5 MB. Kompres atau pilih gambar yang lebih kecil.';
  }

  return null;
}

/**
 * Mengunggah berkas gambar ke endpoint admin Go dengan fallback field `file` -> `image`
 * dan metode `POST` -> `PUT` jika endpoint menggunakan konvensi berbeda.
 */
export async function uploadAdminImageFile<T>(
  endpoint: string,
  file: File,
  schema: z.ZodType<T>,
): Promise<T> {
  const send = async (method: 'POST' | 'PUT', fieldName: 'file' | 'image') => {
    const formData = new FormData();
    formData.append(fieldName, file);
    return apiRequest(endpoint, {
      method,
      body: formData,
      auth: true,
      schema,
    });
  };

  try {
    return await send('POST', 'file');
  } catch (error) {
    if (isApiError(error) && error.status === 400) {
      return send('POST', 'image');
    }
    if (isApiError(error) && error.status === 405) {
      try {
        return await send('PUT', 'file');
      } catch (putError) {
        if (isApiError(putError) && putError.status === 400) {
          return send('PUT', 'image');
        }
        throw putError;
      }
    }
    throw error;
  }
}
