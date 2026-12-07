import { z } from 'zod';

export const adminAdvantageSchema = z.object({
  id: z.string(),
  point_text: z.string(),
  description: z.string().nullable().optional(),
  sort_order: z.number().int().default(0),
  is_active: z.boolean().default(true),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
});

export const adminAdvantagesEnvelopeSchema = z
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

    const parsed = z.array(adminAdvantageSchema).safeParse(rawList);
    if (!parsed.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Format daftar keunggulan dari server tidak sesuai.',
      });
      return z.NEVER;
    }

    return [...parsed.data].sort((a, b) => a.sort_order - b.sort_order);
  });

export const adminSingleAdvantageEnvelopeSchema = z
  .unknown()
  .transform((payload, ctx) => {
    const top =
      payload && typeof payload === 'object'
        ? (payload as Record<string, unknown>)
        : null;
    const candidate =
      top && top.data && typeof top.data === 'object' ? top.data : payload;
    const parsed = adminAdvantageSchema.safeParse(candidate);
    if (!parsed.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Format keunggulan dari server tidak sesuai.',
      });
      return z.NEVER;
    }
    return parsed.data;
  });

export const advantageFormSchema = z.object({
  point_text: z
    .string()
    .trim()
    .min(1, 'Poin keunggulan wajib diisi.')
    .max(255, 'Poin keunggulan maksimal 255 karakter.'),
  description: z
    .string()
    .trim()
    .max(2000, 'Deskripsi keunggulan maksimal 2000 karakter.'),
  sort_order: z.coerce
    .number({ message: 'Urutan harus berupa angka.' })
    .int('Urutan harus berupa bilangan bulat.')
    .min(0, 'Urutan minimal bernilai 0.'),
  is_active: z.boolean(),
});

export type AdminAdvantage = z.infer<typeof adminAdvantageSchema>;
export type AdvantageFormValues = z.infer<typeof advantageFormSchema>;
