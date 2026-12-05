import { z } from 'zod';
import {
  ADMIN_TOKEN_COOKIE,
  ApiError,
  apiRequest,
  readAdminTokenFromCookie,
} from '@/lib/api-client';

export interface AdminUser {
  id?: string | number;
  username: string;
  name?: string;
  email?: string;
  role?: string;
}

export interface AdminLoginResult {
  token: string;
  expiresAt?: string;
  user?: AdminUser;
}

const rawAdminRecordSchema = z
  .object({
    id: z.union([z.string(), z.number()]).optional(),
    username: z.string().min(1).optional(),
    name: z.string().optional(),
    email: z.string().optional(),
    role: z.string().optional(),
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

    const username =
      parsed.data.username || parsed.data.email || parsed.data.name || 'admin';

    return {
      id: parsed.data.id,
      username,
      name: parsed.data.name,
      email: parsed.data.email,
      role: parsed.data.role,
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

    const token = source.token || source.access_token || top.data.token || top.data.access_token;
    if (!token) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Token sesi admin tidak ditemukan pada respons server.',
      });
      return z.NEVER;
    }

    const rawUser = source.user ?? source.admin ?? top.data.user ?? top.data.admin;
    const parsedUser = rawUser ? adminUserSchema.safeParse(rawUser) : null;

    return {
      token,
      expiresAt: source.expiresAt || source.expires_at,
      user: parsedUser?.success ? parsedUser.data : undefined,
    };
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
}): Promise<AdminUser> {
  try {
    return await apiRequest('/api/admin/me', {
      method: 'GET',
      auth: true,
      token: options?.token,
      signal: options?.signal,
      cache: 'no-store',
      schema: adminUserSchema,
    });
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
      if (options?.token === undefined) {
        clearAdminToken();
      }
    }
    throw error;
  }
}

export { ADMIN_TOKEN_COOKIE };
