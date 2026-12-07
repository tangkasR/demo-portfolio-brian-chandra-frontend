import { z } from 'zod';

export const adminWorkflowSchema = z.object({
  id: z.string(),
  step_number: z.number().int().min(1).default(1),
  title: z.string(),
  description: z.string().nullable().optional(),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
});

export const adminWorkflowsEnvelopeSchema = z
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

    const parsed = z.array(adminWorkflowSchema).safeParse(rawList);
    if (!parsed.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Format daftar alur kerja dari server tidak sesuai.',
      });
      return z.NEVER;
    }

    return [...parsed.data].sort((a, b) => a.step_number - b.step_number);
  });

export const adminSingleWorkflowEnvelopeSchema = z
  .unknown()
  .transform((payload, ctx) => {
    const top =
      payload && typeof payload === 'object'
        ? (payload as Record<string, unknown>)
        : null;
    const candidate =
      top && top.data && typeof top.data === 'object' ? top.data : payload;
    const parsed = adminWorkflowSchema.safeParse(candidate);
    if (!parsed.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Format alur kerja dari server tidak sesuai.',
      });
      return z.NEVER;
    }
    return parsed.data;
  });

export const workflowFormSchema = z.object({
  step_number: z.coerce
    .number({ message: 'Nomor langkah harus berupa angka.' })
    .int('Nomor langkah harus berupa bilangan bulat.')
    .min(1, 'Nomor langkah minimal bernilai 1.'),
  title: z
    .string()
    .trim()
    .min(1, 'Judul langkah wajib diisi.')
    .max(150, 'Judul langkah maksimal 150 karakter.'),
  description: z
    .string()
    .trim()
    .min(1, 'Deskripsi tahapan wajib diisi.')
    .max(2000, 'Deskripsi langkah maksimal 2000 karakter.'),
});

export type AdminWorkflow = z.infer<typeof adminWorkflowSchema>;
export type WorkflowFormValues = z.infer<typeof workflowFormSchema>;
