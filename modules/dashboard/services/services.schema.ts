import { z } from 'zod';

export const adminServiceSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().nullable().optional(),
  sort_order: z.number().int().default(0),
  is_active: z.boolean().default(true),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
});

export const adminServicesEnvelopeSchema = z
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

    const parsed = z.array(adminServiceSchema).safeParse(rawList);
    if (!parsed.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Format daftar layanan dari server tidak sesuai.',
      });
      return z.NEVER;
    }

    return [...parsed.data].sort((a, b) => a.sort_order - b.sort_order);
  });

export const adminSingleServiceEnvelopeSchema = z
  .unknown()
  .transform((payload, ctx) => {
    const top =
      payload && typeof payload === 'object'
        ? (payload as Record<string, unknown>)
        : null;
    const candidate =
      top && top.data && typeof top.data === 'object' ? top.data : payload;
    const parsed = adminServiceSchema.safeParse(candidate);
    if (!parsed.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Format layanan dari server tidak sesuai.',
      });
      return z.NEVER;
    }
    return parsed.data;
  });

export const serviceFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Judul layanan wajib diisi.')
    .max(150, 'Judul layanan maksimal 150 karakter.'),
  description: z
    .string()
    .trim()
    .min(1, 'Deskripsi layanan wajib diisi.')
    .max(2000, 'Deskripsi layanan maksimal 2000 karakter.'),
  sort_order: z.coerce
    .number({ message: 'Urutan harus berupa angka.' })
    .int('Urutan harus berupa bilangan bulat.')
    .min(0, 'Urutan minimal bernilai 0.'),
  is_active: z.boolean(),
});

export type AdminService = z.infer<typeof adminServiceSchema>;
export type ServiceFormValues = z.infer<typeof serviceFormSchema>;
