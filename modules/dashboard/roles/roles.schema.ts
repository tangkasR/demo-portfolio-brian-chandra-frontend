import { z } from 'zod';

export const permissionItemSchema = z.object({
  id: z.string(),
  code: z.string(),
  resource: z.string(),
  action: z.string(),
  label: z.string(),
  description: z.string().nullable().optional(),
  sort_order: z.number().int().default(0),
});

export type PermissionItem = z.infer<typeof permissionItemSchema>;

export const permissionsEnvelopeSchema = z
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

    const parsed = z.array(permissionItemSchema).safeParse(rawList);
    if (!parsed.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Format daftar permission dari server tidak sesuai.',
      });
      return z.NEVER;
    }

    return [...parsed.data].sort((a, b) => a.sort_order - b.sort_order);
  });

export const roleSummarySchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  is_system: z.boolean().default(false),
  is_active: z.boolean().default(true),
  permission_count: z.number().int().default(0),
  user_count: z.number().int().default(0),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
});

export type AdminRoleSummaryRow = z.infer<typeof roleSummarySchema>;

export const roleDetailSchema = roleSummarySchema.extend({
  permission_codes: z.array(z.string()).default([]),
});

export type AdminRoleDetail = z.infer<typeof roleDetailSchema>;

export const rolesEnvelopeSchema = z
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

    const parsed = z.array(roleSummarySchema).safeParse(rawList);
    if (!parsed.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Format daftar peran dari server tidak sesuai.',
      });
      return z.NEVER;
    }

    return parsed.data;
  });

export const singleRoleDetailEnvelopeSchema = z
  .unknown()
  .transform((payload, ctx) => {
    const top =
      payload && typeof payload === 'object'
        ? (payload as Record<string, unknown>)
        : null;
    const candidate =
      top && top.data && typeof top.data === 'object' ? top.data : payload;

    const parsed = roleDetailSchema.safeParse(candidate);
    if (!parsed.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Format detail peran dari server tidak sesuai.',
      });
      return z.NEVER;
    }

    return parsed.data;
  });

export function slugifyRoleCode(name: string): string {
  const normalized = name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_]/g, '')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '');

  if (!normalized) {
    return '';
  }

  const prefixed = /^[a-z]/.test(normalized)
    ? normalized
    : `role_${normalized}`;
  return prefixed.slice(0, 63);
}

export const createRoleFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Nama peran minimal 2 karakter.')
      .max(100, 'Nama peran maksimal 100 karakter.'),
    description: z
      .string()
      .trim()
      .max(500, 'Deskripsi peran maksimal 500 karakter.')
      .optional()
      .default(''),
    is_active: z.boolean().default(true),
    permission_codes: z.array(z.string()).default([]),
  })
  .superRefine((data, ctx) => {
    if (slugifyRoleCode(data.name).length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['name'],
        message: 'Nama peran harus mengandung minimal 2 huruf atau angka.',
      });
    }
  });

export const updateRoleFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Nama peran minimal 2 karakter.')
    .max(100, 'Nama peran maksimal 100 karakter.'),
  description: z
    .string()
    .trim()
    .max(500, 'Deskripsi peran maksimal 500 karakter.')
    .optional()
    .default(''),
  is_active: z.boolean().default(true),
  permission_codes: z.array(z.string()).default([]),
});

export type RoleFormValues = {
  code: string;
  name: string;
  description: string;
  is_active: boolean;
  permission_codes: string[];
};

export const RESOURCE_LABELS: Record<string, string> = {
  dashboard: 'Ringkasan Dasbor',
  profile: 'Profil Fotografer',
  services: 'Layanan',
  advantages: 'Keunggulan',
  gears: 'Perangkat Produksi',
  workflows: 'Alur Kerja',
  projects: 'Proyek & Galeri',
  share_links: 'Tautan Klien',
  users: 'Pengguna Admin',
  roles: 'Peran & Izin',
  menus: 'Pengaturan Menu',
};
