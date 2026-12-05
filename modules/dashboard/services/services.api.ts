import { fetchAdminWithPublicFallback, apiRequest } from '@/lib/api-client';
import {
  adminServicesEnvelopeSchema,
  adminSingleServiceEnvelopeSchema,
  type AdminService,
  type ServiceFormValues,
} from '@/modules/dashboard/services/services.schema';

function buildServicePayload(values: ServiceFormValues) {
  return {
    title: values.title.trim(),
    description: values.description.trim() || null,
    sort_order: values.sort_order,
    is_active: values.is_active,
  };
}

export async function fetchAdminServices(
  signal?: AbortSignal,
): Promise<AdminService[]> {
  return fetchAdminWithPublicFallback({
    adminPath: '/api/admin/services',
    publicPath: '/api/public/services',
    schema: adminServicesEnvelopeSchema,
    signal,
  });
}

export async function createAdminService(
  values: ServiceFormValues,
): Promise<AdminService> {
  return apiRequest('/api/admin/services', {
    method: 'POST',
    body: buildServicePayload(values),
    auth: true,
    schema: adminSingleServiceEnvelopeSchema,
  });
}

export async function updateAdminService(input: {
  id: string;
  values: ServiceFormValues;
}): Promise<AdminService> {
  return apiRequest(`/api/admin/services/${encodeURIComponent(input.id)}`, {
    method: 'PUT',
    body: buildServicePayload(input.values),
    auth: true,
    schema: adminSingleServiceEnvelopeSchema,
  });
}

export async function deleteAdminService(id: string): Promise<void> {
  await apiRequest(`/api/admin/services/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    auth: true,
  });
}
