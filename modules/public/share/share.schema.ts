import { z } from 'zod';
import {
  publicAdvantageSchema,
  publicGearSchema,
  publicProfileSchema,
  publicServiceSchema,
  publicWorkflowSchema,
  type PublicWorkflow,
} from '@/modules/public/home/home.schema';

const rawShareImageSchema = z
  .object({
    id: z.union([z.string(), z.number()]).optional(),
    image_url: z.string().nullable().optional(),
    url: z.string().nullable().optional(),
    caption: z.string().nullable().optional(),
    alt_text: z.string().nullable().optional(),
    image_width: z.number().int().positive().nullable().optional(),
    width: z.number().int().positive().nullable().optional(),
    image_height: z.number().int().positive().nullable().optional(),
    height: z.number().int().positive().nullable().optional(),
    has_watermark: z.boolean().optional(),
    sort_order: z.number().int().optional(),
  })
  .passthrough();

export interface ShareProjectImage {
  id: string;
  image_url: string;
  caption: string | null;
  width: number | null;
  height: number | null;
  sort_order: number;
}

export const shareProjectImageSchema: z.ZodType<ShareProjectImage> =
  rawShareImageSchema.transform((item, ctx) => {
    const resolvedUrl = item.image_url || item.url;
    if (!resolvedUrl) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'URL gambar proyek tidak valid.',
      });
      return z.NEVER;
    }

    return {
      id: item.id !== undefined ? String(item.id) : resolvedUrl,
      image_url: resolvedUrl,
      caption: item.caption ?? item.alt_text ?? null,
      width: item.image_width ?? item.width ?? null,
      height: item.image_height ?? item.height ?? null,
      sort_order: item.sort_order ?? 0,
    };
  });

const rawVideoObjectSchema = z
  .object({
    url: z.string().nullable().optional(),
    video_url: z.string().nullable().optional(),
    mime_type: z.string().nullable().optional(),
  })
  .passthrough();

const rawShareProjectSchema = z
  .object({
    id: z.union([z.string(), z.number()]),
    slug: z.string().optional(),
    title: z.string().min(1, 'Judul proyek tidak boleh kosong.'),
    description: z.string().nullable().optional(),
    event_date: z.string().nullable().optional(),
    location: z.string().nullable().optional(),
    cover_image_url: z.string().nullable().optional(),
    cover_image: z.string().nullable().optional(),
    cover_image_width: z.number().int().positive().nullable().optional(),
    cover_image_height: z.number().int().positive().nullable().optional(),
    video_url: z.string().nullable().optional(),
    video_mime_type: z.string().nullable().optional(),
    video: z.union([z.string(), rawVideoObjectSchema]).nullable().optional(),
    project_images: z.array(shareProjectImageSchema).optional(),
    images: z.array(shareProjectImageSchema).optional(),
    is_featured: z.boolean().optional(),
    sort_order: z.number().int().optional(),
  })
  .passthrough();

export interface ShareProject {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  event_date: string | null;
  location: string | null;
  cover_image_url: string | null;
  cover_image_width: number | null;
  cover_image_height: number | null;
  video_url: string | null;
  video_mime_type: string | null;
  project_images: ShareProjectImage[];
  is_featured: boolean;
  sort_order: number;
}

export const shareProjectSchema: z.ZodType<ShareProject> =
  rawShareProjectSchema.transform((item) => {
    let resolvedVideoUrl: string | null = item.video_url ?? null;
    let resolvedVideoMime: string | null = item.video_mime_type ?? null;

    if (!resolvedVideoUrl && item.video) {
      if (typeof item.video === 'string') {
        resolvedVideoUrl = item.video;
      } else {
        resolvedVideoUrl = item.video.video_url ?? item.video.url ?? null;
        resolvedVideoMime = resolvedVideoMime ?? item.video.mime_type ?? null;
      }
    }

    const rawImages = item.project_images ?? item.images ?? [];
    const sortedImages = [...rawImages].sort(
      (a, b) => a.sort_order - b.sort_order,
    );

    return {
      id: String(item.id),
      slug: item.slug || String(item.id),
      title: item.title,
      description: item.description ?? null,
      event_date: item.event_date ?? null,
      location: item.location ?? null,
      cover_image_url: item.cover_image_url ?? item.cover_image ?? null,
      cover_image_width: item.cover_image_width ?? null,
      cover_image_height: item.cover_image_height ?? null,
      video_url: resolvedVideoUrl,
      video_mime_type: resolvedVideoMime,
      project_images: sortedImages,
      is_featured: Boolean(item.is_featured),
      sort_order: item.sort_order ?? 0,
    };
  });

const rawShareLinkMetaSchema = z
  .object({
    client_name: z.string().nullable().optional(),
    label: z.string().nullable().optional(),
    title: z.string().nullable().optional(),
    expires_at: z.string().nullable().optional(),
  })
  .passthrough();

export interface ShareLinkMeta {
  client_name: string | null;
  label: string | null;
  expires_at: string | null;
}

export const shareAccessDeniedReasonSchema = z.enum([
  'expired',
  'ip_blocked',
  'revoked',
  'not_found',
  'unauthorized',
  'forbidden',
  'network',
  'unknown',
]);

export type ShareAccessDeniedReason = z.infer<
  typeof shareAccessDeniedReasonSchema
>;

export interface ShareAccessStatus {
  kind: ShareAccessDeniedReason;
  title: string;
  description: string;
  canRetry: boolean;
}

const rawShareBodySchema = z
  .object({
    share_link: rawShareLinkMetaSchema.nullable().optional(),
    meta: rawShareLinkMetaSchema.nullable().optional(),
    client_name: z.string().nullable().optional(),
    label: z.string().nullable().optional(),
    expires_at: z.string().nullable().optional(),
    profile: publicProfileSchema.nullable().optional(),
    personal_information: publicProfileSchema.nullable().optional(),
    services: z.array(publicServiceSchema).optional(),
    advantages: z.array(publicAdvantageSchema).optional(),
    gears: z.array(publicGearSchema).optional(),
    workflows: z.array(publicWorkflowSchema).optional(),
    projects: z.array(shareProjectSchema).optional(),
  })
  .passthrough();

export interface RawSharePayload {
  meta: ShareLinkMeta | null;
  profile: z.infer<typeof publicProfileSchema> | null;
  services: z.infer<typeof publicServiceSchema>[] | null;
  advantages: z.infer<typeof publicAdvantageSchema>[] | null;
  gears: z.infer<typeof publicGearSchema>[] | null;
  workflows: PublicWorkflow[] | null;
  projects: ShareProject[];
}

export const sharePayloadSchema: z.ZodType<RawSharePayload> = z
  .unknown()
  .transform((payload, ctx) => {
    const top =
      payload && typeof payload === 'object'
        ? (payload as Record<string, unknown>)
        : null;
    const candidate =
      top && top.data && typeof top.data === 'object' ? top.data : payload;

    const parsed = rawShareBodySchema.safeParse(candidate);
    if (!parsed.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Format data portofolio klien dari server tidak sesuai.',
      });
      return z.NEVER;
    }

    const body = parsed.data;
    const metaSource = body.share_link ?? body.meta;
    const meta: ShareLinkMeta | null =
      metaSource || body.client_name || body.label || body.expires_at
        ? {
            client_name: metaSource?.client_name ?? body.client_name ?? null,
            label: metaSource?.label ?? metaSource?.title ?? body.label ?? null,
            expires_at: metaSource?.expires_at ?? body.expires_at ?? null,
          }
        : null;

    const profile = body.profile ?? body.personal_information ?? null;
    const projects = [...(body.projects ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order,
    );

    return {
      meta,
      profile,
      services: body.services
        ? [...body.services]
            .filter((item) => item.is_active !== false)
            .sort((a, b) => a.sort_order - b.sort_order)
        : null,
      advantages: body.advantages
        ? [...body.advantages]
            .filter((item) => item.is_active !== false)
            .sort((a, b) => a.sort_order - b.sort_order)
        : null,
      gears: body.gears
        ? [...body.gears]
            .filter((category) => category.is_active !== false)
            .sort((a, b) => a.sort_order - b.sort_order)
            .map((category) => ({
              ...category,
              items: [...category.items]
                .filter((item) => item.is_active !== false)
                .sort((a, b) => a.sort_order - b.sort_order),
            }))
        : null,
      workflows: body.workflows
        ? [...body.workflows]
            .filter((item) => item.is_active !== false)
            .sort((a, b) => a.step_number - b.step_number)
        : null,
      projects,
    };
  });

export interface SharedPortfolioData {
  meta: ShareLinkMeta | null;
  profile: z.infer<typeof publicProfileSchema>;
  services: z.infer<typeof publicServiceSchema>[];
  advantages: z.infer<typeof publicAdvantageSchema>[];
  gears: z.infer<typeof publicGearSchema>[];
  workflows: PublicWorkflow[];
  projects: ShareProject[];
}
