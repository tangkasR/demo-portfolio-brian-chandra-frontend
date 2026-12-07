import { z } from 'zod';

export const adminGearSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().nullable().optional(),
  image_url: z.string().nullable().optional(),
  image_width: z.number().int().positive().nullable().optional(),
  image_height: z.number().int().positive().nullable().optional(),
  has_watermark: z.boolean().default(false),
  sort_order: z.number().int().default(0),
  is_active: z.boolean().default(true),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
});

export const adminGearsEnvelopeSchema = z
  .unknown()
  .transform((payload, ctx) => {
    const top =
      payload && typeof payload === 'object'
        ? (payload as Record<string, unknown>)
        : null;
    const rawList = Array.isArray(payload)
      ? payload
      : top && Array.isArray(top.data)
        ? top.data
        : null;

    const parsed = z.array(adminGearSchema).safeParse(rawList);
    if (!parsed.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Format daftar perangkat dari server tidak sesuai.',
      });
      return z.NEVER;
    }

    return [...parsed.data].sort((a, b) => a.sort_order - b.sort_order);
  });

export const adminSingleGearEnvelopeSchema = z
  .unknown()
  .transform((payload, ctx) => {
    const top =
      payload && typeof payload === 'object'
        ? (payload as Record<string, unknown>)
        : null;
    const candidate =
      top && top.data && typeof top.data === 'object' ? top.data : payload;
    const parsed = adminGearSchema.safeParse(candidate);
    if (!parsed.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Format perangkat dari server tidak sesuai.',
      });
      return z.NEVER;
    }
    return parsed.data;
  });

export const gearFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Nama perangkat wajib diisi.')
    .max(150, 'Nama perangkat maksimal 150 karakter.'),
  description: z
    .string()
    .trim()
    .max(2000, 'Deskripsi perangkat maksimal 2000 karakter.'),
  has_watermark: z.boolean().default(false),
  sort_order: z.coerce
    .number({ message: 'Urutan harus berupa angka.' })
    .int('Urutan harus berupa bilangan bulat.')
    .min(0, 'Urutan minimal bernilai 0.'),
  is_active: z.boolean(),
});

export type AdminGear = z.infer<typeof adminGearSchema>;
export type GearFormValues = z.infer<typeof gearFormSchema>;
