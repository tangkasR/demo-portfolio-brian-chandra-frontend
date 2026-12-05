import { apiRequest, isApiError } from '@/lib/api-client';
import {
  adminShareLinksEnvelopeSchema,
  adminSingleShareLinkEnvelopeSchema,
  datetimeLocalInputToIso,
  type AdminShareLink,
  type ShareIpStatus,
  type ShareLinkFormValues,
} from '@/modules/dashboard/share-links/share-links.schema';

function buildShareLinkPayload(values: ShareLinkFormValues) {
  return {
    client_name: values.client_name.trim(),
    notes: values.notes.trim() || null,
    expires_at: datetimeLocalInputToIso(values.expires_at),
    ip_policy: values.ip_policy,
    is_active: values.is_active,
    allowed_project_ids: values.allowed_project_ids,
  };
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
    body: buildShareLinkPayload(values),
    auth: true,
    schema: adminSingleShareLinkEnvelopeSchema,
  });
}

export async function updateAdminShareLink(input: {
  id: string;
  values: ShareLinkFormValues;
}): Promise<AdminShareLink> {
  const path = `/api/admin/share-links/${encodeURIComponent(input.id)}`;
  const body = buildShareLinkPayload(input.values);

  try {
    return await apiRequest(path, {
      method: 'PATCH',
      body,
      auth: true,
      schema: adminSingleShareLinkEnvelopeSchema,
    });
  } catch (error) {
    if (isApiError(error) && error.status === 405) {
      return apiRequest(path, {
        method: 'PUT',
        body,
        auth: true,
        schema: adminSingleShareLinkEnvelopeSchema,
      });
    }
    throw error;
  }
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
