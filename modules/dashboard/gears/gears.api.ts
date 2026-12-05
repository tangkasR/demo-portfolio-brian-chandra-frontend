import { apiRequest, fetchAdminWithPublicFallback } from '@/lib/api-client';
import {
  adminGearsEnvelopeSchema,
  adminSingleGearEnvelopeSchema,
  type AdminGear,
  type GearFormValues,
} from '@/modules/dashboard/gears/gears.schema';
import { uploadAdminImageFile } from '@/utils/image-validation';

function buildGearPayload(values: GearFormValues) {
  return {
    title: values.title.trim(),
    description: values.description.trim() || null,
    sort_order: values.sort_order,
    is_active: values.is_active,
  };
}

export async function fetchAdminGears(
  signal?: AbortSignal,
): Promise<AdminGear[]> {
  return fetchAdminWithPublicFallback({
    adminPath: '/api/admin/gears',
    publicPath: '/api/public/gears',
    schema: adminGearsEnvelopeSchema,
    signal,
  });
}

export async function createAdminGear(
  values: GearFormValues,
): Promise<AdminGear> {
  return apiRequest('/api/admin/gears', {
    method: 'POST',
    body: buildGearPayload(values),
    auth: true,
    schema: adminSingleGearEnvelopeSchema,
  });
}

export async function updateAdminGear(input: {
  id: string;
  values: GearFormValues;
}): Promise<AdminGear> {
  return apiRequest(`/api/admin/gears/${encodeURIComponent(input.id)}`, {
    method: 'PUT',
    body: buildGearPayload(input.values),
    auth: true,
    schema: adminSingleGearEnvelopeSchema,
  });
}

export async function uploadAdminGearImage(input: {
  id: string;
  file: File;
}): Promise<AdminGear> {
  return uploadAdminImageFile(
    `/api/admin/gears/${encodeURIComponent(input.id)}/image`,
    input.file,
    adminSingleGearEnvelopeSchema,
  );
}

export async function deleteAdminGear(id: string): Promise<void> {
  await apiRequest(`/api/admin/gears/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    auth: true,
  });
}
