import { z } from 'zod';

const nullableUrlSchema = z.string().nullable().optional();

export const publicProfileSchema = z.object({
  brand_name: z.string().min(1, 'Nama brand tidak tersedia.'),
  full_name: z.string().min(1, 'Nama lengkap fotografer tidak tersedia.'),
  tagline: z.string().nullable().optional(),
  tagline_admin: z.string().nullable().optional(),
  bio: z.string().nullable().optional(),
  profile_image_url: nullableUrlSchema,
  profile_image_width: z.number().int().positive().nullable().optional(),
  profile_image_height: z.number().int().positive().nullable().optional(),
  email: z.string().nullable().optional(),
  phone_whatsapp: z.string().nullable().optional(),
  city: z.string().nullable().optional(),
  instagram_url: nullableUrlSchema,
  youtube_url: nullableUrlSchema,
  tiktok_url: nullableUrlSchema,
  updated_at: z.string().optional(),
});

export const publicServiceSchema = z.object({
  id: z.string(),
  title: z.string().min(1, 'Judul layanan tidak boleh kosong.'),
  description: z.string().nullable().optional(),
  sort_order: z.number().int().default(0),
  is_active: z.boolean().default(true),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
});

export const publicAdvantageSchema = z.object({
  id: z.string(),
  point_text: z.string().min(1, 'Poin keunggulan tidak boleh kosong.'),
  description: z.string().nullable().optional(),
  sort_order: z.number().int().default(0),
  is_active: z.boolean().default(true),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
});

export const publicGearItemSchema = z.object({
  id: z.string(),
  gear_id: z.string().optional(),
  name: z.string().min(1, 'Nama item perangkat tidak boleh kosong.'),
  description: z.string().nullable().optional(),
  image_url: nullableUrlSchema,
  image_width: z.number().int().positive().nullable().optional(),
  image_height: z.number().int().positive().nullable().optional(),
  has_watermark: z.boolean().optional(),
  sort_order: z.number().int().default(0),
  is_active: z.boolean().default(true),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
});

export const publicGearSchema = z.object({
  id: z.string(),
  title: z.string().min(1, 'Nama kategori perangkat tidak boleh kosong.'),
  description: z.string().nullable().optional(),
  sort_order: z.number().int().default(0),
  is_active: z.boolean().default(true),
  items: z.array(publicGearItemSchema).default([]),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
});

const rawPublicWorkflowSchema = z
  .object({
    id: z.union([z.string(), z.number()]),
    step_number: z.number().int().min(1).optional(),
    sort_order: z.number().int().min(1).optional(),
    title: z.string().min(1, 'Judul langkah alur kerja tidak boleh kosong.'),
    description: z.string().nullable().optional(),
    is_active: z.boolean().optional(),
    created_at: z.string().optional(),
    updated_at: z.string().optional(),
  })
  .passthrough();

export interface PublicWorkflow {
  id: string;
  step_number: number;
  title: string;
  description: string | null;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export const publicWorkflowSchema: z.ZodType<PublicWorkflow> =
  rawPublicWorkflowSchema.transform((item) => ({
    id: String(item.id),
    step_number: item.step_number ?? item.sort_order ?? 1,
    title: item.title,
    description: item.description ?? null,
    is_active: item.is_active ?? true,
    created_at: item.created_at,
    updated_at: item.updated_at,
  }));

/**
 * Daftar proyek publik: secara eksplisit hanya memetakan metadata proyek publik
 * tanpa field `video` maupun `project_images`.
 */
export const publicProjectSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string().min(1, 'Judul proyek tidak boleh kosong.'),
  description: z.string().nullable().optional(),
  event_date: z.string().nullable().optional(),
  location: z.string().nullable().optional(),
  cover_image_url: nullableUrlSchema,
  cover_image_width: z.number().int().positive().nullable().optional(),
  cover_image_height: z.number().int().positive().nullable().optional(),
  cover_has_watermark: z.boolean().optional(),
  is_featured: z.boolean().default(false),
  sort_order: z.number().int().default(0),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
});

export const publicProfileEnvelopeSchema = z.object({
  data: publicProfileSchema,
});

export const publicServicesEnvelopeSchema = z.object({
  data: z.array(publicServiceSchema),
});

export const publicAdvantagesEnvelopeSchema = z.object({
  data: z.array(publicAdvantageSchema),
});

export const publicGearsEnvelopeSchema = z.object({
  data: z.array(publicGearSchema),
});

export const publicWorkflowsEnvelopeSchema: z.ZodType<PublicWorkflow[]> = z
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

    const parsed = z.array(publicWorkflowSchema).safeParse(rawList);
    if (!parsed.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Format daftar alur kerja dari server tidak sesuai.',
      });
      return z.NEVER;
    }

    return [...parsed.data]
      .filter((item) => item.is_active !== false)
      .sort((a, b) => a.step_number - b.step_number);
  });

export const publicProjectsEnvelopeSchema = z.object({
  data: z.array(publicProjectSchema),
});

export const publicHomeDataSchema = z.object({
  profile: publicProfileSchema,
  services: z.array(publicServiceSchema),
  advantages: z.array(publicAdvantageSchema),
  gears: z.array(publicGearSchema),
  workflows: z.array(publicWorkflowSchema),
  projects: z.array(publicProjectSchema),
});

export type PublicProfile = z.infer<typeof publicProfileSchema>;
export type PublicService = z.infer<typeof publicServiceSchema>;
export type PublicAdvantage = z.infer<typeof publicAdvantageSchema>;
export type PublicGearItem = z.infer<typeof publicGearItemSchema>;
export type PublicGear = z.infer<typeof publicGearSchema>;
export type PublicProject = z.infer<typeof publicProjectSchema>;
export type PublicHomeData = z.infer<typeof publicHomeDataSchema>;
