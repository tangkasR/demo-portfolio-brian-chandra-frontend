import { z } from 'zod';
import {
  ADMIN_TOKEN_COOKIE,
  ApiError,
  apiRequest,
  readAdminTokenFromCookie,
} from '@/lib/api-client';
import {
  MENU_ICON_KEYS,
  type AdminNavigationNode,
  type AdminRoleSummary,
  type AdminSession,
  type AdminUser,
  type MenuIconKey,
} from '@/lib/rbac';

export type {
  AdminNavigationNode,
  AdminRoleSummary,
  AdminSession,
  AdminUser,
};

export interface AdminLoginResult {
  token: string;
  expiresAt?: string;
  user?: AdminUser;
  roles: AdminRoleSummary[];
  permissions: string[];
}

const iconKeySet = new Set<string>(MENU_ICON_KEYS);

function normalizeIconKey(raw?: string): MenuIconKey {
  if (raw && iconKeySet.has(raw)) {
    return raw as MenuIconKey;
  }
  return 'folder';
}

export const adminRoleSummarySchema: z.ZodType<AdminRoleSummary> = z
  .object({
    id: z.string(),
    code: z.string(),
    name: z.string(),
    is_system: z.boolean().optional().default(false),
  })
  .passthrough();

const rawNavNodeSchema = z
  .object({
    id: z.string(),
    menu_key: z.string(),
    label: z.string(),
    icon_key: z.string().optional(),
    menu_type: z.enum(['group', 'item', 'external']).default('item'),
    route_path: z.string().nullable().optional(),
    open_in_new_tab: z.boolean().optional().default(false),
    sort_order: z.number().int().optional().default(0),
    children: z.array(z.unknown()).optional(),
  })
  .passthrough();

function parseNavNodes(rawList: unknown): AdminNavigationNode[] {
  if (!Array.isArray(rawList)) {
    return [];
  }
  const result: AdminNavigationNode[] = [];
  for (const entry of rawList) {
    const parsed = rawNavNodeSchema.safeParse(entry);
    if (!parsed.success) {
      continue;
    }
    const d = parsed.data;
    result.push({
      id: d.id,
      menu_key: d.menu_key,
      label: d.label,
      icon_key: normalizeIconKey(d.icon_key),
      menu_type: d.menu_type,
      route_path: d.route_path ?? null,
      open_in_new_tab: d.open_in_new_tab,
      sort_order: d.sort_order,
      children: parseNavNodes(d.children),
    });
  }
  return result;
}

const rawAdminRecordSchema = z
  .object({
    id: z.union([z.string(), z.number()]).optional(),
    username: z.string().min(1).optional(),
    full_name: z.string().nullable().optional(),
    name: z.string().optional(),
    email: z.string().nullable().optional(),
    is_active: z.boolean().optional(),
    is_super_admin: z.boolean().optional(),
    role: z.string().optional(),
    roles: z.array(adminRoleSummarySchema).optional(),
    last_login_at: z.string().nullable().optional(),
    created_at: z.string().optional(),
    updated_at: z.string().optional(),
  })
  .passthrough();

export const adminUserSchema: z.ZodType<AdminUser> = z
  .unknown()
  .transform((payload, ctx) => {
    const record =
      payload && typeof payload === 'object'
        ? (payload as Record<string, unknown>)
        : null;
    const candidate =
      record && typeof record.user === 'object' && record.user !== null
        ? record.user
        : record && typeof record.admin === 'object' && record.admin !== null
          ? record.admin
          : record && typeof record.data === 'object' && record.data !== null
            ? record.data
            : payload;

    const parsed = rawAdminRecordSchema.safeParse(candidate);
    if (!parsed.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Data akun admin tidak valid.',
      });
      return z.NEVER;
    }

    const d = parsed.data;
    const username = d.username || d.email || d.full_name || d.name || 'admin';
    const roles = d.roles ?? [];

    return {
      id: d.id,
      username,
      full_name: d.full_name ?? null,
      name: d.name ?? d.full_name ?? undefined,
      email: d.email ?? null,
      is_active: d.is_active ?? true,
      is_super_admin: d.is_super_admin ?? d.role === 'super_admin',
      role: d.role ?? roles[0]?.code ?? '',
      roles,
      last_login_at: d.last_login_at ?? null,
      created_at: d.created_at,
      updated_at: d.updated_at,
    };
  });

const rawAdminMeEnvelopeSchema = z
  .object({
    admin: z.unknown(),
    roles: z.array(adminRoleSummarySchema).optional(),
    permissions: z.array(z.string()).optional(),
    menus: z.array(z.unknown()).optional(),
  })
  .passthrough();

export const adminSessionSchema: z.ZodType<AdminSession> = z
  .unknown()
  .transform((payload, ctx) => {
    const parsedEnvelope = rawAdminMeEnvelopeSchema.safeParse(payload);
    if (!parsedEnvelope.success) {
      const fallbackUser = adminUserSchema.safeParse(payload);
      if (!fallbackUser.success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Data sesi admin tidak valid.',
        });
        return z.NEVER;
      }
      const user = fallbackUser.data;
      return {
        admin: user,
        roles: user.roles,
        permissions: user.is_super_admin ? ['*'] : [],
        menus: [],
      };
    }

    const parsedAdmin = adminUserSchema.safeParse(parsedEnvelope.data.admin);
    if (!parsedAdmin.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Profil akun admin tidak valid.',
      });
      return z.NEVER;
    }

    const roles =
      parsedEnvelope.data.roles && parsedEnvelope.data.roles.length > 0
        ? parsedEnvelope.data.roles
        : parsedAdmin.data.roles;

    const admin: AdminUser = {
      ...parsedAdmin.data,
      roles,
    };

    const permissions = parsedEnvelope.data.permissions ?? [];
    const menus = parseNavNodes(parsedEnvelope.data.menus);

    return {
      admin,
      roles,
      permissions,
      menus,
    };
  });

const rawLoginEnvelopeSchema = z
  .object({
    token: z.string().min(1).optional(),
    access_token: z.string().min(1).optional(),
    expires_at: z.string().optional(),
    expiresAt: z.string().optional(),
    user: z.unknown().optional(),
    admin: z.unknown().optional(),
    roles: z.array(adminRoleSummarySchema).optional(),
    permissions: z.array(z.string()).optional(),
    data: z.unknown().optional(),
  })
  .passthrough();

export const loginResponseSchema: z.ZodType<AdminLoginResult> = z
  .unknown()
  .transform((payload, ctx) => {
    const top = rawLoginEnvelopeSchema.safeParse(payload);
    if (!top.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Respons masuk dari server tidak valid.',
      });
      return z.NEVER;
    }

    const nestedData =
      top.data.data && typeof top.data.data === 'object'
        ? rawLoginEnvelopeSchema.safeParse(top.data.data)
        : null;
    const source = nestedData?.success ? nestedData.data : top.data;

    const token =
      source.token ||
      source.access_token ||
      top.data.token ||
      top.data.access_token;
    if (!token) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Token sesi admin tidak ditemukan pada respons server.',
      });
      return z.NEVER;
    }

    const rawUser = source.user ?? source.admin ?? top.data.user ?? top.data.admin;
    const parsedUser = rawUser ? adminUserSchema.safeParse(rawUser) : null;
    const roles = source.roles ?? parsedUser?.data?.roles ?? [];
    const permissions = source.permissions ?? [];

    return {
      token,
      expiresAt: source.expiresAt || source.expires_at,
      user: parsedUser?.success
        ? { ...parsedUser.data, roles }
        : undefined,
      roles,
      permissions,
    };
  });

const navigationEnvelopeSchema = z
  .object({
    data: z
      .object({
        items: z.array(z.unknown()).optional(),
      })
      .passthrough()
      .optional(),
  })
  .passthrough();

export const navigationResponseSchema: z.ZodType<AdminNavigationNode[]> = z
  .unknown()
  .transform((payload) => {
    const parsed = navigationEnvelopeSchema.safeParse(payload);
    if (!parsed.success) {
      return [];
    }
    return parseNavNodes(parsed.data.data?.items);
  });

function resolveTokenMaxAgeSeconds(token: string, expiresAt?: string): number {
  const defaultMaxAge = 60 * 60 * 24;

  if (expiresAt) {
    const expiresMs = Date.parse(expiresAt);
    if (!Number.isNaN(expiresMs)) {
      const diff = Math.floor((expiresMs - Date.now()) / 1000);
      if (diff > 0) {
        return diff;
      }
    }
  }

  try {
    const parts = token.split('.');
    if (parts.length === 3 && typeof atob === 'function') {
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const json = atob(base64);
      const claims = JSON.parse(json) as { exp?: unknown };
      if (typeof claims.exp === 'number' && Number.isFinite(claims.exp)) {
        const diff = Math.floor(claims.exp - Date.now() / 1000);
        if (diff > 0) {
          return diff;
        }
      }
    }
  } catch {
    // Gunakan defaultMaxAge bila token bukan JWT standar atau gagal di-decode.
  }

  return defaultMaxAge;
}

export function getAdminToken(): string | null {
  return readAdminTokenFromCookie();
}

export function setAdminToken(token: string, expiresAt?: string): void {
  if (typeof document === 'undefined') {
    return;
  }

  const maxAge = resolveTokenMaxAgeSeconds(token, expiresAt);
  const secureFlag =
    typeof window !== 'undefined' && window.location.protocol === 'https:'
      ? '; Secure'
      : '';

  document.cookie = `${ADMIN_TOKEN_COOKIE}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secureFlag}`;
}

export function clearAdminToken(): void {
  if (typeof document === 'undefined') {
    return;
  }

  const secureFlag =
    typeof window !== 'undefined' && window.location.protocol === 'https:'
      ? '; Secure'
      : '';

  document.cookie = `${ADMIN_TOKEN_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax${secureFlag}`;
}

export async function loginAdmin(credentials: {
  username: string;
  password: string;
}): Promise<AdminLoginResult> {
  const result = await apiRequest('/api/auth/login', {
    method: 'POST',
    body: credentials,
    schema: loginResponseSchema,
  });

  setAdminToken(result.token, result.expiresAt);
  return result;
}

export async function verifyAdminSession(options?: {
  token?: string | null;
  signal?: AbortSignal;
}): Promise<AdminSession> {
  try {
    return await apiRequest('/api/admin/me', {
      method: 'GET',
      auth: true,
      token: options?.token,
      signal: options?.signal,
      cache: 'no-store',
      schema: adminSessionSchema,
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      if (options?.token === undefined) {
        clearAdminToken();
      }
    }
    throw error;
  }
}

export async function logoutAdminSession(): Promise<void> {
  const token = getAdminToken();
  if (token) {
    try {
      await apiRequest('/api/auth/logout', {
        method: 'POST',
        auth: true,
        token,
      });
    } catch {
      // Tetap hapus token lokal meskipun request logout ke server gagal/expired.
    }
  }
  clearAdminToken();
}

export async function fetchAdminNavigation(
  signal?: AbortSignal,
): Promise<AdminNavigationNode[]> {
  return apiRequest('/api/admin/navigation', {
    method: 'GET',
    auth: true,
    cache: 'no-store',
    signal,
    schema: navigationResponseSchema,
  });
}

export { ADMIN_TOKEN_COOKIE };
