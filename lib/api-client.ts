import { z } from 'zod';

const DEFAULT_API_BASE_URL = 'https://demo-portfolio-brian-chandra-backen.vercel.app';

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || DEFAULT_API_BASE_URL
).replace(/\/+$/, '');

export const ADMIN_TOKEN_COOKIE = 'pbc_admin_token';

export type ApiErrorReason =
  | 'expired'
  | 'ip_blocked'
  | 'revoked'
  | 'not_found'
  | 'unauthorized'
  | 'forbidden'
  | 'validation'
  | 'rate_limited'
  | 'network'
  | 'server'
  | 'unknown';

/**
 * Error terstruktur hasil pemanggilan REST API backend.
 * Properti `message` selalu berisi pesan aman berbahasa Indonesia.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly reason: ApiErrorReason;
  readonly details?: unknown;

  constructor(options: {
    status: number;
    code: string;
    message: string;
    reason?: ApiErrorReason;
    details?: unknown;
  }) {
    super(options.message);
    this.name = 'ApiError';
    this.status = options.status;
    this.code = options.code;
    this.reason = options.reason ?? 'unknown';
    this.details = options.details;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function classifyApiErrorReason(
  status: number,
  rawMessage?: string,
): ApiErrorReason {
  const normalized = (rawMessage || '').trim().toLowerCase();

  if (status === 0) {
    return 'network';
  }
  if (
    status === 410 ||
    normalized.includes('expired') ||
    normalized.includes('kadaluarsa') ||
    normalized.includes('kedaluwarsa')
  ) {
    return 'expired';
  }
  if (
    normalized.includes('blocked') ||
    normalized.includes('ip ') ||
    normalized.includes('ip_blocked') ||
    normalized.includes('strict ip') ||
    normalized.includes('ip policy') ||
    normalized.includes('diblokir')
  ) {
    return 'ip_blocked';
  }
  if (
    normalized.includes('revoked') ||
    normalized.includes('inactive') ||
    normalized.includes('disabled') ||
    normalized.includes('nonaktif')
  ) {
    return 'revoked';
  }
  if (status === 401 || normalized.includes('unauthorized')) {
    return 'unauthorized';
  }
  if (status === 403 || normalized.includes('forbidden')) {
    return 'forbidden';
  }
  if (status === 404 || normalized.includes('not found')) {
    return 'not_found';
  }
  if (status === 429 || normalized.includes('rate limit') || normalized.includes('too many')) {
    return 'rate_limited';
  }
  if (status === 400 || status === 422) {
    return 'validation';
  }
  if (status >= 500) {
    return 'server';
  }
  return 'unknown';
}

/**
 * Memetakan kode status HTTP dan pesan error backend ke pesan Bahasa Indonesia yang aman.
 */
export function mapApiErrorMessage(status: number, rawMessage?: string): string {
  const normalized = (rawMessage || '').trim().toLowerCase();

  if (normalized.includes('invalid username or password')) {
    return 'Nama pengguna atau kata sandi tidak sesuai.';
  }
  if (normalized.includes('account is disabled')) {
    return 'Akun admin ini sedang dinonaktifkan. Hubungi Super Admin untuk mengaktifkannya kembali.';
  }
  if (
    normalized.includes('session is invalid') ||
    normalized.includes('has been revoked')
  ) {
    return 'Sesi Anda telah berakhir atau dicabut. Silakan masuk kembali.';
  }
  if (normalized.includes('missing required permission')) {
    return 'Anda tidak memiliki izin untuk mengakses atau melakukan tindakan pada fitur ini.';
  }
  if (normalized.includes('username or email already exists')) {
    return 'Nama pengguna atau email sudah terdaftar. Gunakan nilai lain.';
  }
  if (normalized.includes('email already exists')) {
    return 'Alamat email tersebut sudah digunakan oleh akun admin lain.';
  }
  if (normalized.includes('role code already exists')) {
    return 'Kode peran sudah digunakan. Pilih kode unik lainnya.';
  }
  if (normalized.includes('menu_key already exists')) {
    return 'Kunci menu (menu_key) sudah terdaftar. Gunakan kunci unik lainnya.';
  }
  if (normalized.includes('system role cannot be deleted')) {
    return 'Peran sistem bawaan tidak dapat dihapus.';
  }
  if (normalized.includes('system role cannot be deactivated')) {
    return 'Peran sistem bawaan tidak boleh dinonaktifkan.';
  }
  if (normalized.includes('super_admin permissions cannot be modified')) {
    return 'Daftar izin peran Super Admin selalu penuh dan tidak dapat diubah.';
  }
  if (normalized.includes('still assigned to one or more admin users')) {
    return 'Peran ini masih digunakan oleh satu atau lebih akun admin. Lepaskan peran dari pengguna terkait terlebih dahulu.';
  }
  if (normalized.includes('cannot remove roles:update from your own active role')) {
    return 'Anda tidak dapat mencabut izin roles:update dari peran aktif Anda sendiri.';
  }
  if (normalized.includes('cannot delete your own account')) {
    return 'Anda tidak dapat menghapus akun yang sedang Anda gunakan saat ini.';
  }
  if (normalized.includes('cannot deactivate your own account')) {
    return 'Anda tidak dapat menonaktifkan akun yang sedang Anda gunakan saat ini.';
  }
  if (normalized.includes('last active super admin')) {
    return 'Minimal harus ada satu akun Super Admin aktif yang tersisa di sistem.';
  }
  if (normalized.includes('system menu cannot be deleted')) {
    return 'Menu sistem bawaan tidak dapat dihapus, namun Anda dapat mengubah nama atau menyembunyikannya.';
  }
  if (normalized.includes('invalid request body')) {
    return 'Format data yang dikirim tidak sesuai. Periksa kembali isian Anda.';
  }
  if (
    status === 410 ||
    normalized.includes('expired') ||
    normalized.includes('kadaluarsa') ||
    normalized.includes('kedaluwarsa')
  ) {
    return 'Tautan akses telah kedaluwarsa.';
  }
  if (
    normalized.includes('strict ip') ||
    normalized.includes('ip policy')
  ) {
    return 'Akses ditolak oleh kebijakan IP ketat untuk tautan ini.';
  }
  if (
    normalized.includes('blocked') ||
    normalized.includes('ip_blocked') ||
    normalized.includes('diblokir')
  ) {
    return 'Akses dari alamat IP Anda saat ini dibatasi.';
  }
  if (
    normalized.includes('revoked') ||
    normalized.includes('inactive') ||
    normalized.includes('disabled')
  ) {
    return 'Tautan akses ini sudah dinonaktifkan.';
  }
  if (normalized.includes('unauthorized') || status === 401) {
    return 'Sesi Anda telah berakhir atau tidak memiliki akses. Silakan masuk kembali.';
  }
  if (normalized.includes('forbidden') || status === 403) {
    return 'Anda tidak memiliki izin untuk melakukan tindakan ini.';
  }
  if (status === 404 || normalized.includes('not found')) {
    return 'Data yang diminta tidak ditemukan.';
  }
  if (status === 405 || normalized.includes('method not allowed')) {
    return 'Metode permintaan tidak diizinkan oleh endpoint server.';
  }
  if (status === 409 || normalized.includes('already exists') || normalized.includes('conflict')) {
    return 'Data yang sama sudah tercatat. Gunakan nilai lain.';
  }
  if (status === 415 || normalized.includes('unsupported media type')) {
    return 'Format berkas tidak didukung. Gunakan JPG, PNG, atau WebP untuk gambar, atau MP4, WebM, atau MOV untuk video.';
  }
  if (status === 413 || normalized.includes('too large') || normalized.includes('file size') || normalized.includes('exceeds maximum size')) {
    if (normalized.includes('3 mb')) {
      return 'Ukuran gambar melebihi batas maksimal 3 MB.';
    }
    if (normalized.includes('5 mb')) {
      return 'Ukuran video melebihi batas maksimal 5 MB.';
    }
    return 'Ukuran berkas melebihi batas maksimum yang diizinkan.';
  }
  if (status === 429 || normalized.includes('too many requests') || normalized.includes('rate limit')) {
    return 'Terlalu banyak percobaan. Silakan tunggu beberapa saat sebelum mencoba lagi.';
  }
  if (status === 400 || status === 422) {
    return 'Data yang dikirim belum valid. Periksa kembali isian Anda.';
  }
  if (status >= 500) {
    return 'Layanan sedang mengalami gangguan. Silakan coba beberapa saat lagi.';
  }
  if (status === 0) {
    return 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.';
  }

  return 'Terjadi kendala saat memproses permintaan. Silakan coba lagi.';
}

/**
 * Membaca token sesi admin dari cookie browser saat berjalan di sisi client.
 */
export function readAdminTokenFromCookie(): string | null {
  if (typeof document === 'undefined') {
    return null;
  }

  const prefix = `${ADMIN_TOKEN_COOKIE}=`;
  const parts = document.cookie.split(';');
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      const value = trimmed.slice(prefix.length);
      if (!value) {
        return null;
      }
      try {
        return decodeURIComponent(value);
      } catch {
        return value;
      }
    }
  }
  return null;
}

function clearAdminTokenCookieAndRedirect(): void {
  if (typeof document === 'undefined') {
    return;
  }

  const secureFlag =
    typeof window !== 'undefined' && window.location.protocol === 'https:'
      ? '; Secure'
      : '';
  document.cookie = `${ADMIN_TOKEN_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax${secureFlag}`;

  if (
    typeof window !== 'undefined' &&
    window.location.pathname.startsWith('/dashboard')
  ) {
    window.location.replace('/pbc-login');
  }
}

export interface ApiRequestOptions<T = unknown> {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  auth?: boolean;
  token?: string | null;
  signal?: AbortSignal;
  cache?: RequestCache;
  next?: NextFetchRequestConfig;
  schema?: z.ZodType<T>;
}

function buildUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}

/**
 * Fetch wrapper bertipe untuk berkomunikasi dengan backend Go.
 * Otomatis menyisipkan `Authorization: Bearer <token>` bila `auth: true`.
 */
export async function apiRequest<T = unknown>(
  path: string,
  options: ApiRequestOptions<T> = {},
): Promise<T> {
  const {
    method = 'GET',
    body,
    headers = {},
    auth = false,
    token,
    signal,
    cache,
    next,
    schema,
  } = options;

  const requestHeaders = new Headers(headers);
  requestHeaders.set('Accept', 'application/json');

  let requestBody: BodyInit | undefined;
  if (body !== undefined && body !== null) {
    if (typeof FormData !== 'undefined' && body instanceof FormData) {
      requestBody = body;
    } else if (typeof body === 'string') {
      if (!requestHeaders.has('Content-Type')) {
        requestHeaders.set('Content-Type', 'application/json');
      }
      requestBody = body;
    } else {
      requestHeaders.set('Content-Type', 'application/json');
      requestBody = JSON.stringify(body);
    }
  }

  if (auth) {
    const resolvedToken = token !== undefined ? token : readAdminTokenFromCookie();
    if (!resolvedToken) {
      if (token === undefined) {
        clearAdminTokenCookieAndRedirect();
      }
      throw new ApiError({
        status: 401,
        code: 'MISSING_TOKEN',
        reason: 'unauthorized',
        message: mapApiErrorMessage(401, 'unauthorized'),
      });
    }
    requestHeaders.set('Authorization', `Bearer ${resolvedToken}`);
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path), {
      method,
      headers: requestHeaders,
      body: requestBody,
      signal,
      cache,
      next,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw new ApiError({
      status: 0,
      code: 'NETWORK_ERROR',
      message: mapApiErrorMessage(0),
    });
  }

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');

  let parsedPayload: unknown = null;
  if (response.status !== 204) {
    if (isJson) {
      try {
        parsedPayload = await response.json();
      } catch {
        parsedPayload = null;
      }
    } else {
      const text = await response.text().catch(() => '');
      parsedPayload = text || null;
    }
  }

  if (!response.ok) {
    let rawError: string | undefined;
    if (parsedPayload && typeof parsedPayload === 'object') {
      const record = parsedPayload as Record<string, unknown>;
      if (typeof record.error === 'string') {
        rawError = record.error;
      } else if (typeof record.message === 'string') {
        rawError = record.message;
      }
    } else if (typeof parsedPayload === 'string') {
      rawError = parsedPayload;
    }

    if (auth && token === undefined && response.status === 401) {
      clearAdminTokenCookieAndRedirect();
    }

    throw new ApiError({
      status: response.status,
      code: `HTTP_${response.status}`,
      reason: classifyApiErrorReason(response.status, rawError),
      message: mapApiErrorMessage(response.status, rawError),
    });
  }

  if (schema) {
    const result = schema.safeParse(parsedPayload);
    if (!result.success) {
      throw new ApiError({
        status: 500,
        code: 'INVALID_RESPONSE_SHAPE',
        message: 'Format data dari server tidak sesuai.',
        details: result.error.flatten(),
      });
    }
    return result.data;
  }

  return parsedPayload as T;
}


const unsupportedAdminGetPaths = new Set<string>();

/**
 * Mengambil data list admin dari `adminPath` (dengan `Authorization: Bearer <token>`)
 * dan otomatis fallback ke `publicPath` bila router backend belum menyediakan `GET`
 * pada rute admin (HTTP 405 atau 404). Error autentikasi (401/403) tetap diteruskan.
 */
export async function fetchAdminWithPublicFallback<T>(options: {
  adminPath: string;
  publicPath: string;
  schema: z.ZodType<T>;
  signal?: AbortSignal;
}): Promise<T> {
  const { adminPath, publicPath, schema, signal } = options;

  if (unsupportedAdminGetPaths.has(adminPath)) {
    return apiRequest(publicPath, {
      method: 'GET',
      cache: 'no-store',
      signal,
      schema,
    });
  }

  try {
    return await apiRequest(adminPath, {
      method: 'GET',
      auth: true,
      cache: 'no-store',
      signal,
      schema,
    });
  } catch (error) {
    if (isApiError(error) && (error.status === 405 || error.status === 404)) {
      unsupportedAdminGetPaths.add(adminPath);
      return apiRequest(publicPath, {
        method: 'GET',
        cache: 'no-store',
        signal,
        schema,
      });
    }
    throw error;
  }
}
