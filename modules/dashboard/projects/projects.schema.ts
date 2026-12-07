import { z } from 'zod';

const rawProjectImageSchema = z
  .object({
    id: z.union([z.string(), z.number()]),
    project_id: z.union([z.string(), z.number()]).optional(),
    image_url: z.string().nullable().optional(),
    url: z.string().nullable().optional(),
    caption: z.string().nullable().optional(),
    image_width: z.number().int().positive().nullable().optional(),
    width: z.number().int().positive().nullable().optional(),
    image_height: z.number().int().positive().nullable().optional(),
    height: z.number().int().positive().nullable().optional(),
    has_watermark: z.boolean().optional(),
    sort_order: z.number().int().optional(),
    created_at: z.string().optional(),
  })
  .passthrough();

export interface AdminProjectImage {
  id: string;
  image_url: string | null;
  caption: string | null;
  width: number | null;
  height: number | null;
  has_watermark: boolean;
  sort_order: number;
  created_at?: string;
}

export const adminProjectImageSchema: z.ZodType<AdminProjectImage> =
  rawProjectImageSchema.transform((item) => ({
    id: String(item.id),
    image_url: item.image_url ?? item.url ?? null,
    caption: item.caption ?? null,
    width: item.image_width ?? item.width ?? null,
    height: item.image_height ?? item.height ?? null,
    has_watermark: Boolean(item.has_watermark),
    sort_order: item.sort_order ?? 0,
    created_at: item.created_at,
  }));

export const adminProjectImagesEnvelopeSchema = z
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

    const parsed = z.array(adminProjectImageSchema).safeParse(rawList);
    if (!parsed.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Format galeri foto proyek dari server tidak sesuai.',
      });
      return z.NEVER;
    }

    return [...parsed.data].sort((a, b) => a.sort_order - b.sort_order);
  });

export const adminSingleProjectImageEnvelopeSchema = z
  .unknown()
  .transform((payload, ctx) => {
    const top =
      payload && typeof payload === 'object'
        ? (payload as Record<string, unknown>)
        : null;
    const candidate =
      top && top.data && typeof top.data === 'object' ? top.data : payload;
    const parsed = adminProjectImageSchema.safeParse(candidate);
    if (!parsed.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Format foto proyek dari server tidak sesuai.',
      });
      return z.NEVER;
    }
    return parsed.data;
  });

const rawVideoObjectSchema = z
  .object({
    url: z.string().nullable().optional(),
    video_url: z.string().nullable().optional(),
    mime_type: z.string().nullable().optional(),
    size_bytes: z.number().int().nonnegative().nullable().optional(),
  })
  .passthrough();

const rawAdminProjectSchema = z
  .object({
    id: z.union([z.string(), z.number()]),
    slug: z.string().default(''),
    title: z.string().default(''),
    description: z.string().nullable().optional(),
    event_date: z.string().nullable().optional(),
    location: z.string().nullable().optional(),
    cover_image_url: z.string().nullable().optional(),
    cover_image: z.string().nullable().optional(),
    cover_image_width: z.number().int().positive().nullable().optional(),
    cover_image_height: z.number().int().positive().nullable().optional(),
    cover_has_watermark: z.boolean().optional(),
    video_url: z.string().nullable().optional(),
    video_mime_type: z.string().nullable().optional(),
    video_size_bytes: z.number().int().nonnegative().nullable().optional(),
    video: z.union([z.string(), rawVideoObjectSchema]).nullable().optional(),
    project_images: z.array(adminProjectImageSchema).optional(),
    images: z.array(adminProjectImageSchema).optional(),
    is_published: z.boolean().optional(),
    is_featured: z.boolean().optional(),
    sort_order: z.number().int().optional(),
    created_at: z.string().optional(),
    updated_at: z.string().optional(),
  })
  .passthrough();

export interface AdminProject {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  event_date: string | null;
  location: string | null;
  cover_image_url: string | null;
  cover_image_width: number | null;
  cover_image_height: number | null;
  cover_has_watermark: boolean;
  video_url: string | null;
  video_mime_type: string | null;
  video_size_bytes: number | null;
  project_images: AdminProjectImage[];
  is_published: boolean;
  is_featured: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export const adminProjectSchema: z.ZodType<AdminProject> =
  rawAdminProjectSchema.transform((item) => {
    let resolvedVideoUrl: string | null = item.video_url ?? null;
    let resolvedVideoMime: string | null = item.video_mime_type ?? null;
    let resolvedVideoSize: number | null = item.video_size_bytes ?? null;

    if (!resolvedVideoUrl && item.video) {
      if (typeof item.video === 'string') {
        resolvedVideoUrl = item.video;
      } else {
        resolvedVideoUrl = item.video.video_url ?? item.video.url ?? null;
        resolvedVideoMime = resolvedVideoMime ?? item.video.mime_type ?? null;
        resolvedVideoSize = resolvedVideoSize ?? item.video.size_bytes ?? null;
      }
    }

    const rawImages = item.project_images ?? item.images ?? [];
    const sortedImages = [...rawImages].sort(
      (a, b) => a.sort_order - b.sort_order,
    );

    return {
      id: String(item.id),
      slug: item.slug,
      title: item.title,
      description: item.description ?? null,
      event_date: item.event_date ?? null,
      location: item.location ?? null,
      cover_image_url: item.cover_image_url ?? item.cover_image ?? null,
      cover_image_width: item.cover_image_width ?? null,
      cover_image_height: item.cover_image_height ?? null,
      cover_has_watermark: Boolean(item.cover_has_watermark),
      video_url: resolvedVideoUrl,
      video_mime_type: resolvedVideoMime,
      video_size_bytes: resolvedVideoSize,
      project_images: sortedImages,
      is_published: item.is_published ?? true,
      is_featured: Boolean(item.is_featured),
      sort_order: item.sort_order ?? 0,
      created_at: item.created_at,
      updated_at: item.updated_at,
    };
  });

export interface AdminProjectsPageMeta {
  page: number;
  limit: number;
  offset: number;
  total: number;
}

export interface AdminProjectsPageResult {
  items: AdminProject[];
  meta: AdminProjectsPageMeta;
}

const rawListMetaSchema = z
  .object({
    page: z.number().int().positive().optional(),
    limit: z.number().int().positive().optional(),
    offset: z.number().int().nonnegative().optional(),
    total: z.number().int().nonnegative().optional(),
  })
  .passthrough();

export const adminProjectsPagedEnvelopeSchema: z.ZodType<AdminProjectsPageResult> =
  z.unknown().transform((payload, ctx) => {
    const top =
      payload && typeof payload === 'object'
        ? (payload as Record<string, unknown>)
        : null;
    const rawList = Array.isArray(payload)
      ? payload
      : top && Array.isArray(top.data)
        ? top.data
        : null;

    const parsedItems = z.array(adminProjectSchema).safeParse(rawList);
    if (!parsedItems.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Format daftar proyek dari server tidak sesuai.',
      });
      return z.NEVER;
    }

    const parsedMeta = top && top.meta ? rawListMetaSchema.safeParse(top.meta) : null;
    const sortedItems = [...parsedItems.data].sort(
      (a, b) => a.sort_order - b.sort_order,
    );

    const limit = parsedMeta?.success ? (parsedMeta.data.limit ?? 50) : Math.max(sortedItems.length, 1);
    const offset = parsedMeta?.success ? (parsedMeta.data.offset ?? 0) : 0;
    const page = parsedMeta?.success
      ? (parsedMeta.data.page ?? Math.floor(offset / limit) + 1)
      : 1;
    const total = parsedMeta?.success
      ? (parsedMeta.data.total ?? sortedItems.length)
      : sortedItems.length;

    return {
      items: sortedItems,
      meta: { page, limit, offset, total },
    };
  });

export const adminProjectsEnvelopeSchema = z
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

    const parsed = z.array(adminProjectSchema).safeParse(rawList);
    if (!parsed.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Format daftar proyek dari server tidak sesuai.',
      });
      return z.NEVER;
    }

    return [...parsed.data].sort((a, b) => a.sort_order - b.sort_order);
  });

export const adminSingleProjectEnvelopeSchema = z
  .unknown()
  .transform((payload, ctx) => {
    const top =
      payload && typeof payload === 'object'
        ? (payload as Record<string, unknown>)
        : null;
    const candidate =
      top && top.data && typeof top.data === 'object' ? top.data : payload;
    const parsed = adminProjectSchema.safeParse(candidate);
    if (!parsed.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Format proyek dari server tidak sesuai.',
      });
      return z.NEVER;
    }
    return parsed.data;
  });

export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export const projectFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Judul proyek wajib diisi.')
    .max(180, 'Judul proyek maksimal 180 karakter.'),
  slug: z
    .string()
    .trim()
    .max(180, 'Slug proyek maksimal 180 karakter.')
    .refine(
      (val) => !val || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(val),
      'Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung (-).',
    ),
  description: z
    .string()
    .trim()
    .max(10000, 'Deskripsi proyek maksimal 10000 karakter.'),
  event_date: z
    .string()
    .trim()
    .refine(
      (val) => !val || /^\d{4}-\d{2}-\d{2}$/.test(val),
      'Tanggal acara harus berformat YYYY-MM-DD.',
    ),
  location: z
    .string()
    .trim()
    .max(150, 'Lokasi proyek maksimal 150 karakter.'),
  sort_order: z.coerce
    .number({ message: 'Urutan harus berupa angka.' })
    .int('Urutan harus berupa bilangan bulat.')
    .min(0, 'Urutan minimal bernilai 0.'),
  is_published: z.boolean(),
  is_featured: z.boolean(),
});

export const projectImageEditSchema = z.object({
  caption: z.string().trim().max(255, 'Keterangan foto maksimal 255 karakter.'),
  has_watermark: z.boolean().optional(),
  sort_order: z.coerce
    .number({ message: 'Urutan foto harus berupa angka.' })
    .int('Urutan foto harus berupa bilangan bulat.')
    .min(0, 'Urutan foto minimal bernilai 0.'),
});

export type ProjectFormValues = z.infer<typeof projectFormSchema>;
export type ProjectImageEditValues = z.infer<typeof projectImageEditSchema>;
