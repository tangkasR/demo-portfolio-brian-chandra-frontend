import { apiRequest, fetchAdminWithPublicFallback } from '@/lib/api-client';
import {
  adminAdvantagesEnvelopeSchema,
  adminSingleAdvantageEnvelopeSchema,
  type AdminAdvantage,
  type AdvantageFormValues,
} from '@/modules/dashboard/advantages/advantages.schema';

function buildAdvantagePayload(values: AdvantageFormValues) {
  return {
    point_text: values.point_text.trim(),
    description: values.description.trim() || null,
    sort_order: values.sort_order,
    is_active: values.is_active,
  };
}

export async function fetchAdminAdvantages(
  signal?: AbortSignal,
): Promise<AdminAdvantage[]> {
  return fetchAdminWithPublicFallback({
    adminPath: '/api/admin/advantages',
    publicPath: '/api/public/advantages',
    schema: adminAdvantagesEnvelopeSchema,
    signal,
  });
}

export async function createAdminAdvantage(
  values: AdvantageFormValues,
): Promise<AdminAdvantage> {
  return apiRequest('/api/admin/advantages', {
    method: 'POST',
    body: buildAdvantagePayload(values),
    auth: true,
    schema: adminSingleAdvantageEnvelopeSchema,
  });
}

export async function updateAdminAdvantage(input: {
  id: string;
  values: AdvantageFormValues;
}): Promise<AdminAdvantage> {
  return apiRequest(`/api/admin/advantages/${encodeURIComponent(input.id)}`, {
    method: 'PUT',
    body: buildAdvantagePayload(input.values),
    auth: true,
    schema: adminSingleAdvantageEnvelopeSchema,
  });
}

export async function deleteAdminAdvantage(id: string): Promise<void> {
  await apiRequest(`/api/admin/advantages/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    auth: true,
  });
}

export async function reorderAdminAdvantages(
  orderedItems: AdminAdvantage[],
): Promise<void> {
  const payloadItems = orderedItems.map((item, idx) => ({
    id: item.id,
    sort_order: idx + 1,
  }));

  await apiRequest('/api/admin/advantages/reorder', {
    method: 'PATCH',
    body: { items: payloadItems },
    auth: true,
  });
}
