import { z } from 'zod';

export const ipPolicySchema = z.enum(['monitor', 'strict']);
export const shareIpStatusSchema = z.enum(['allowed', 'blocked']);

export type IpPolicy = z.infer<typeof ipPolicySchema>;
export type ShareIpStatus = z.infer<typeof shareIpStatusSchema>;

const rawIpRecordSchema = z
  .object({
    id: z.union([z.string(), z.number()]),
    share_link_id: z.union([z.string(), z.number()]).optional(),
    ip_address: z.string().optional(),
    ip: z.string().optional(),
    status: z.string().optional(),
    is_blocked: z.boolean().optional(),
    access_count: z.number().int().nonnegative().optional(),
    visit_count: z.number().int().nonnegative().optional(),
    hit_count: z.number().int().nonnegative().optional(),
    user_agent: z.string().nullable().optional(),
    last_user_agent: z.string().nullable().optional(),
    first_seen_at: z.string().nullable().optional(),
    last_seen_at: z.string().nullable().optional(),
    last_accessed_at: z.string().nullable().optional(),
    expires_at: z.string().nullable().optional(),
  })
  .passthrough();

export interface ShareLinkIpRecord {
  id: string;
  ip_address: string;
  status: ShareIpStatus;
  access_count: number;
  user_agent: string | null;
  first_seen_at: string | null;
  last_seen_at: string | null;
  expires_at: string | null;
}

export const shareLinkIpRecordSchema: z.ZodType<ShareLinkIpRecord> =
  rawIpRecordSchema.transform((item) => {
    const rawStatus = (item.status || '').toLowerCase();
    const status: ShareIpStatus =
      rawStatus === 'blocked' || item.is_blocked === true
        ? 'blocked'
        : 'allowed';

    return {
      id: String(item.id),
      ip_address: item.ip_address || item.ip || '-',
      status,
      access_count:
        item.access_count ?? item.visit_count ?? item.hit_count ?? 1,
      user_agent: item.user_agent ?? item.last_user_agent ?? null,
      first_seen_at: item.first_seen_at ?? null,
      last_seen_at: item.last_seen_at ?? item.last_accessed_at ?? null,
      expires_at: item.expires_at ?? null,
    };
  });

const rawAccessLogSchema = z
  .object({
    id: z.union([z.string(), z.number()]).optional(),
    share_link_id: z.union([z.string(), z.number()]).optional(),
    ip_address: z.string().optional(),
    ip: z.string().optional(),
    user_agent: z.string().nullable().optional(),
    endpoint_accessed: z.string().nullable().optional(),
    was_blocked: z.boolean().optional(),
    block_reason: z.string().nullable().optional(),
    status: z.string().nullable().optional(),
    decision: z.string().nullable().optional(),
    result: z.string().nullable().optional(),
    reason: z.string().nullable().optional(),
    accessed_at: z.string().nullable().optional(),
    created_at: z.string().nullable().optional(),
  })
  .passthrough();

export interface ShareAccessLog {
  id: string;
  ip_address: string;
  user_agent: string | null;
  endpoint_accessed: string | null;
  was_blocked: boolean;
  block_reason: string | null;
  status: 'blocked' | 'allowed';
  reason: string | null;
  accessed_at: string | null;
}

export const shareAccessLogSchema: z.ZodType<ShareAccessLog> =
  rawAccessLogSchema.transform((item) => {
    const rawStatus = (item.status ?? item.decision ?? item.result ?? '').toLowerCase();
    const wasBlocked =
      item.was_blocked !== undefined
        ? item.was_blocked
        : rawStatus.includes('block') || rawStatus.includes('deny') || rawStatus.includes('expir');
    const blockReason = item.block_reason ?? item.reason ?? null;

    return {
      id:
        item.id !== undefined
          ? String(item.id)
          : `${item.ip_address ?? item.ip ?? 'ip'}-${item.accessed_at ?? item.created_at ?? 'log'}`,
      ip_address: item.ip_address || item.ip || '-',
      user_agent: item.user_agent ?? null,
      endpoint_accessed: item.endpoint_accessed ?? null,
      was_blocked: wasBlocked,
      block_reason: blockReason,
      status: wasBlocked ? 'blocked' : 'allowed',
      reason: blockReason,
      accessed_at: item.accessed_at ?? item.created_at ?? null,
    };
  });

const rawShareLinkSchema = z
  .object({
    id: z.union([z.string(), z.number()]),
    token: z.string().default(''),
    client_name: z.string().nullable().optional(),
    label: z.string().nullable().optional(),
    notes: z.string().nullable().optional(),
    note: z.string().nullable().optional(),
    ip_policy: z.string().optional(),
    expires_at: z.string().nullable().optional(),
    is_active: z.boolean().optional(),
    is_revoked: z.boolean().optional(),
    allowed_project_ids: z.array(z.union([z.string(), z.number()])).optional(),
    project_ids: z.array(z.union([z.string(), z.number()])).optional(),
    projects: z
      .array(z.object({ id: z.union([z.string(), z.number()]) }).passthrough())
      .optional(),
    unique_ip_count: z.number().int().nonnegative().optional(),
    ip_count: z.number().int().nonnegative().optional(),
    total_access_count: z.number().int().nonnegative().optional(),
    has_multi_ip_warning: z.boolean().optional(),
    multi_ip_warning: z.boolean().optional(),
    ip_rules: z.array(shareLinkIpRecordSchema).optional(),
    ips: z.array(shareLinkIpRecordSchema).optional(),
    ip_logs: z.array(shareLinkIpRecordSchema).optional(),
    access_logs: z.array(shareAccessLogSchema).optional(),
    logs: z.array(shareAccessLogSchema).optional(),
    created_at: z.string().optional(),
    updated_at: z.string().optional(),
  })
  .passthrough();

export interface AdminShareLink {
  id: string;
  token: string;
  client_name: string;
  notes: string | null;
  ip_policy: IpPolicy;
  expires_at: string | null;
  is_active: boolean;
  allowed_project_ids: string[];
  unique_ip_count: number;
  total_access_count: number;
  has_multi_ip_warning: boolean;
  ips: ShareLinkIpRecord[];
  access_logs: ShareAccessLog[];
  created_at?: string;
  updated_at?: string;
}

export const adminShareLinkSchema: z.ZodType<AdminShareLink> =
  rawShareLinkSchema.transform((item) => {
    const ips = item.ip_rules ?? item.ips ?? item.ip_logs ?? [];
    const accessLogs = item.access_logs ?? item.logs ?? [];
    const uniqueIpCount = item.unique_ip_count ?? item.ip_count ?? ips.length;
    const hasMultiIpWarning = Boolean(
      item.has_multi_ip_warning ?? item.multi_ip_warning ?? uniqueIpCount > 1,
    );
    const allowedProjectIds = (
      item.allowed_project_ids ??
      item.project_ids ??
      item.projects?.map((p) => p.id) ??
      []
    ).map(String);

    return {
      id: String(item.id),
      token: item.token,
      client_name: item.client_name || item.label || 'Klien',
      notes: item.notes ?? item.note ?? null,
      ip_policy: item.ip_policy === 'strict' ? 'strict' : 'monitor',
      expires_at: item.expires_at ?? null,
      is_active: item.is_active !== false && item.is_revoked !== true,
      allowed_project_ids: allowedProjectIds,
      unique_ip_count: uniqueIpCount,
      total_access_count:
        item.total_access_count ??
        (accessLogs.length > 0
          ? accessLogs.length
          : ips.reduce((acc, ip) => acc + ip.access_count, 0)),
      has_multi_ip_warning: hasMultiIpWarning,
      ips,
      access_logs: accessLogs,
      created_at: item.created_at,
      updated_at: item.updated_at,
    };
  });

export const adminShareLinksEnvelopeSchema = z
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

    const parsed = z.array(adminShareLinkSchema).safeParse(rawList);
    if (!parsed.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Format daftar tautan klien dari server tidak sesuai.',
      });
      return z.NEVER;
    }

    return parsed.data;
  });

export const adminSingleShareLinkEnvelopeSchema = z
  .unknown()
  .transform((payload, ctx) => {
    const top =
      payload && typeof payload === 'object'
        ? (payload as Record<string, unknown>)
        : null;
    const candidate =
      top && top.data && typeof top.data === 'object' ? top.data : payload;
    const parsed = adminShareLinkSchema.safeParse(candidate);
    if (!parsed.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Format detail tautan klien dari server tidak sesuai.',
      });
      return z.NEVER;
    }
    return parsed.data;
  });

export const shareLinkFormSchema = z.object({
  client_name: z
    .string()
    .trim()
    .min(1, 'Nama klien wajib diisi.')
    .max(150, 'Nama klien maksimal 150 karakter.'),
  notes: z.string().trim().max(2000, 'Catatan maksimal 2000 karakter.'),
  expires_at: z
    .string()
    .trim()
    .min(1, 'Tanggal dan waktu kedaluwarsa wajib diisi.')
    .refine((val) => !Number.isNaN(new Date(val).getTime()), {
      message: 'Format tanggal kedaluwarsa tidak valid.',
    }),
  ip_policy: ipPolicySchema,
  is_active: z.boolean(),
  allowed_project_ids: z.array(z.string()),
});

export type ShareLinkFormValues = z.infer<typeof shareLinkFormSchema>;

export function isoToDatetimeLocalInput(iso?: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function getDefaultExpiryDatetimeLocal(daysAhead = 14): string {
  const target = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
  target.setSeconds(0, 0);
  return isoToDatetimeLocalInput(target.toISOString());
}

export function datetimeLocalInputToIso(localValue: string): string | null {
  const trimmed = localValue.trim();
  if (!trimmed) return null;
  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

export function formatIndonesianDateTime(iso?: string | null): string {
  if (!iso) return 'Tanpa batas waktu';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}
