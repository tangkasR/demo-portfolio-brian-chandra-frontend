import { z } from 'zod';

const optionalHttpUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Tautan harus berupa URL valid (diawali http:// atau https://).' },
  );

export const adminProfileRecordSchema = z.object({
  brand_name: z.string().default(''),
  full_name: z.string().default(''),
  tagline: z.string().nullable().optional(),
  bio: z.string().nullable().optional(),
  profile_image_url: z.string().nullable().optional(),
  profile_image_width: z.number().int().positive().nullable().optional(),
  profile_image_height: z.number().int().positive().nullable().optional(),
  email: z.string().nullable().optional(),
  phone_whatsapp: z.string().nullable().optional(),
  city: z.string().nullable().optional(),
  instagram_url: z.string().nullable().optional(),
  youtube_url: z.string().nullable().optional(),
  tiktok_url: z.string().nullable().optional(),
  updated_at: z.string().optional(),
});

export const adminProfileEnvelopeSchema = z
  .unknown()
  .transform((payload, ctx) => {
    const top =
      payload && typeof payload === 'object'
        ? (payload as Record<string, unknown>)
        : null;
    const candidate =
      top && top.data && typeof top.data === 'object' ? top.data : payload;
    const parsed = adminProfileRecordSchema.safeParse(candidate);
    if (!parsed.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Format data profil dari server tidak sesuai.',
      });
      return z.NEVER;
    }
    return parsed.data;
  });

export const profileFormSchema = z.object({
  brand_name: z
    .string()
    .trim()
    .min(1, 'Nama brand wajib diisi.')
    .max(120, 'Nama brand maksimal 120 karakter.'),
  full_name: z
    .string()
    .trim()
    .min(1, 'Nama lengkap wajib diisi.')
    .max(150, 'Nama lengkap maksimal 150 karakter.'),
  tagline: z
    .string()
    .trim()
    .max(200, 'Tagline maksimal 200 karakter.'),
  bio: z
    .string()
    .trim()
    .max(2000, 'Bio maksimal 2000 karakter.'),
  email: z
    .string()
    .trim()
    .refine(
      (val) => !val || z.string().email().safeParse(val).success,
      { message: 'Format alamat email tidak valid.' },
    ),
  phone_whatsapp: z
    .string()
    .trim()
    .refine(
      (val) => {
        if (!val) return true;
        const digits = val.replace(/\D+/g, '');
        return digits.length >= 8 && digits.length <= 20;
      },
      { message: 'Nomor WhatsApp harus berisi 8 sampai 20 digit angka.' },
    ),
  city: z
    .string()
    .trim()
    .max(120, 'Kota atau alamat maksimal 120 karakter.'),
  instagram_url: optionalHttpUrlSchema,
  youtube_url: optionalHttpUrlSchema,
  tiktok_url: optionalHttpUrlSchema,
});

export type AdminProfile = z.infer<typeof adminProfileRecordSchema>;
export type ProfileFormValues = z.infer<typeof profileFormSchema>;
