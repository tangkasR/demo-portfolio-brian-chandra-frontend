import { z } from 'zod';

const optionalHttpUrlSchema = z
  .string()
  .trim()
  .max(500, 'Tautan maksimal 500 karakter.')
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
  tagline_admin: z.string().nullable().optional(),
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
    .max(100, 'Nama brand maksimal 100 karakter.'),
  full_name: z
    .string()
    .trim()
    .min(1, 'Nama lengkap wajib diisi.')
    .max(150, 'Nama lengkap maksimal 150 karakter.'),
  tagline: z
    .string()
    .trim()
    .max(255, 'Tagline maksimal 255 karakter.'),
  tagline_admin: z
    .string()
    .trim()
    .max(255, 'Tagline admin maksimal 255 karakter.'),
  bio: z
    .string()
    .trim()
    .min(1, 'Biografi singkat wajib diisi.')
    .max(5000, 'Biografi maksimal 5000 karakter.'),
  email: z
    .string()
    .trim()
    .min(1, 'Email kontak wajib diisi.')
    .max(150, 'Email maksimal 150 karakter.')
    .email('Format alamat email tidak valid.'),
  phone_whatsapp: z
    .string()
    .trim()
    .max(30, 'Nomor WhatsApp maksimal 30 karakter.')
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
    .max(100, 'Kota maksimal 100 karakter.'),
  instagram_url: optionalHttpUrlSchema,
  youtube_url: optionalHttpUrlSchema,
  tiktok_url: optionalHttpUrlSchema,
});

export type AdminProfile = z.infer<typeof adminProfileRecordSchema>;
export type ProfileFormValues = z.infer<typeof profileFormSchema>;
