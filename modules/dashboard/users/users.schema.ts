import { z } from 'zod';
import { adminRoleSummarySchema } from '@/lib/auth';

export const adminUserRecordSchema = z.object({
  id: z.string(),
  username: z.string(),
  full_name: z.string().nullable().optional(),
  email: z.string().nullable().optional(),
  is_active: z.boolean().default(true),
  is_super_admin: z.boolean().default(false),
  roles: z.array(adminRoleSummarySchema).default([]),
  last_login_at: z.string().nullable().optional(),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
});

export type AdminUserRecord = z.infer<typeof adminUserRecordSchema>;

export const adminUsersPageEnvelopeSchema = z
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

    const parsed = z.array(adminUserRecordSchema).safeParse(rawList);
    if (!parsed.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Format daftar pengguna admin tidak sesuai.',
      });
      return z.NEVER;
    }

    const metaRecord =
      top && top.meta && typeof top.meta === 'object'
        ? (top.meta as Record<string, unknown>)
        : null;

    const total =
      metaRecord && typeof metaRecord.total === 'number'
        ? metaRecord.total
        : parsed.data.length;
    const limit =
      metaRecord && typeof metaRecord.limit === 'number'
        ? metaRecord.limit
        : 20;
    const page =
      metaRecord && typeof metaRecord.page === 'number'
        ? metaRecord.page
        : 1;

    return {
      items: parsed.data,
      meta: {
        page,
        limit,
        total,
      },
    };
  });

export const singleAdminUserEnvelopeSchema = z
  .unknown()
  .transform((payload, ctx) => {
    const top =
      payload && typeof payload === 'object'
        ? (payload as Record<string, unknown>)
        : null;
    const candidate =
      top && top.data && typeof top.data === 'object' ? top.data : payload;

    const parsed = adminUserRecordSchema.safeParse(candidate);
    if (!parsed.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Format detail pengguna admin tidak sesuai.',
      });
      return z.NEVER;
    }
    return parsed.data;
  });

const baseUserSchema = z.object({
  full_name: z
    .string()
    .trim()
    .max(150, 'Nama lengkap maksimal 150 karakter.')
    .optional()
    .default(''),
  email: z
    .string()
    .trim()
    .max(150, 'Email maksimal 150 karakter.')
    .refine(
      (val) => val === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      'Format alamat email belum valid.',
    )
    .optional()
    .default(''),
  is_active: z.boolean().default(true),
  is_super_admin: z.boolean().default(false),
  role_ids: z.array(z.string()).default([]),
});

export const createUserFormSchema = baseUserSchema
  .extend({
    username: z
      .string()
      .trim()
      .min(3, 'Nama pengguna minimal 3 karakter.')
      .max(80, 'Nama pengguna maksimal 80 karakter.')
      .regex(
        /^[a-zA-Z0-9._-]+$/,
        'Hanya boleh berisi huruf, angka, titik (.), garis bawah (_), atau tanda hubung (-).',
      ),
    password: z
      .string()
      .min(8, 'Kata sandi minimal 8 karakter.')
      .max(128, 'Kata sandi maksimal 128 karakter.'),
  })
  .superRefine((data, ctx) => {
    if (!data.is_super_admin && data.role_ids.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['role_ids'],
        message: 'Pilih minimal satu peran untuk pengguna non-Super Admin.',
      });
    }
  });

export const updateUserFormSchema = baseUserSchema.superRefine((data, ctx) => {
  if (!data.is_super_admin && data.role_ids.length === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['role_ids'],
      message: 'Pilih minimal satu peran untuk pengguna non-Super Admin.',
    });
  }
});

export const resetPasswordFormSchema = z
  .object({
    new_password: z
      .string()
      .min(8, 'Kata sandi baru minimal 8 karakter.')
      .max(128, 'Kata sandi baru maksimal 128 karakter.'),
    confirm_password: z.string().min(1, 'Ulangi kata sandi baru.'),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    path: ['confirm_password'],
    message: 'Konfirmasi kata sandi tidak cocok.',
  });

export type UserFormValues = {
  username: string;
  password: string;
  full_name: string;
  email: string;
  is_active: boolean;
  is_super_admin: boolean;
  role_ids: string[];
};
