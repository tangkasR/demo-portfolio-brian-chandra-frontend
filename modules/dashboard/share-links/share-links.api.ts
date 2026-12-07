import { apiRequest } from '@/lib/api-client';
import {
  adminShareLinksEnvelopeSchema,
  adminSingleShareLinkEnvelopeSchema,
  datetimeLocalInputToIso,
  type AdminShareLink,
  type ShareIpStatus,
  type ShareLinkFormValues,
} from '@/modules/dashboard/share-links/share-links.schema';

function buildCreateShareLinkPayload(values: ShareLinkFormValues) {
  return {
    client_name: values.client_name.trim(),
    notes: values.notes.trim() || null,
    expires_at: datetimeLocalInputToIso(values.expires_at),
    ip_policy: values.ip_policy,
    allowed_project_ids: values.allowed_project_ids,
  };
}

function buildUpdateShareLinkPayload(
  values: ShareLinkFormValues,
  previousExpiresAt?: string | null,
) {
  const nextExpiresIso = datetimeLocalInputToIso(values.expires_at);
  const prevMs = previousExpiresAt ? Date.parse(previousExpiresAt) : NaN;
  const nextMs = nextExpiresIso ? Date.parse(nextExpiresIso) : NaN;
  const isUnchangedPastExpiry =
    previousExpiresAt &&
    !Number.isNaN(prevMs) &&
    !Number.isNaN(nextMs) &&
    Math.abs(prevMs - nextMs) < 60_000 &&
    nextMs <= Date.now();

  const payload: Record<string, unknown> = {
    client_name: values.client_name.trim(),
    notes: values.notes.trim() || null,
    is_active: values.is_active,
    ip_policy: values.ip_policy,
    allowed_project_ids: values.allowed_project_ids,
  };

  if (nextExpiresIso && !isUnchangedPastExpiry) {
    payload.expires_at = nextExpiresIso;
  }

  return payload;
}

export async function fetchAdminShareLinks(
  signal?: AbortSignal,
): Promise<AdminShareLink[]> {
  return apiRequest('/api/admin/share-links', {
    method: 'GET',
    auth: true,
    cache: 'no-store',
    signal,
    schema: adminShareLinksEnvelopeSchema,
  });
}

export async function fetchAdminShareLinkDetail(
  id: string,
  signal?: AbortSignal,
): Promise<AdminShareLink> {
  return apiRequest(`/api/admin/share-links/${encodeURIComponent(id)}`, {
    method: 'GET',
    auth: true,
    cache: 'no-store',
    signal,
    schema: adminSingleShareLinkEnvelopeSchema,
  });
}

export async function createAdminShareLink(
  values: ShareLinkFormValues,
): Promise<AdminShareLink> {
  return apiRequest('/api/admin/share-links', {
    method: 'POST',
    body: buildCreateShareLinkPayload(values),
    auth: true,
    schema: adminSingleShareLinkEnvelopeSchema,
  });
}

export async function updateAdminShareLink(input: {
  id: string;
  values: ShareLinkFormValues;
  previousExpiresAt?: string | null;
}): Promise<AdminShareLink> {
  const path = `/api/admin/share-links/${encodeURIComponent(input.id)}`;
  return apiRequest(path, {
    method: 'PATCH',
    body: buildUpdateShareLinkPayload(input.values, input.previousExpiresAt),
    auth: true,
    schema: adminSingleShareLinkEnvelopeSchema,
  });
}

export async function deleteAdminShareLink(id: string): Promise<void> {
  await apiRequest(`/api/admin/share-links/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    auth: true,
  });
}

export async function updateShareLinkIp(input: {
  linkId: string;
  ipId: string;
  status: ShareIpStatus;
  expiresAt: string | null;
}): Promise<void> {
  await apiRequest(
    `/api/admin/share-links/${encodeURIComponent(input.linkId)}/ips/${encodeURIComponent(input.ipId)}`,
    {
      method: 'PATCH',
      body: {
        status: input.status,
        expires_at: input.expiresAt,
      },
      auth: true,
    },
  );
}
