export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

/** Batas keras ukuran gambar yang diterima backend (3 MiB = 3.145.728 byte). */
export const MAX_IMAGE_BYTES = 3_145_728;

/** Batas maksimum berkas gambar mentah sebelum kompresi otomatis di browser (40 MB). */
export const MAX_RAW_IMAGE_INPUT_BYTES = 40 * 1024 * 1024;

/**
 * Memvalidasi file gambar yang dipilih (JPEG/PNG/WebP, maks 40 MB sebelum optimasi otomatis <= 3 MB).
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

  if (file.size > MAX_RAW_IMAGE_INPUT_BYTES) {
    return 'Ukuran berkas mentah melebihi batas browser 40 MB. Pilih gambar yang lebih ringan agar dapat dioptimalkan otomatis di bawah 3 MB.';
  }

  return null;
}
