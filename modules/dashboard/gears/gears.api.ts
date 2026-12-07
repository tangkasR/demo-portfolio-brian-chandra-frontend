import { ApiError, apiRequest, fetchAdminWithPublicFallback } from '@/lib/api-client';
import {
  adminGearsEnvelopeSchema,
  adminSingleGearEnvelopeSchema,
  type AdminGear,
  type GearFormValues,
} from '@/modules/dashboard/gears/gears.schema';
import {
  processImageForUpload,
  uploadFileViaPresignedUrl,
} from '@/utils/media-processor';

export interface CreateGearInput {
  values: GearFormValues;
  imageFile: File;
}

export interface UpdateGearInput {
  id: string;
  values: GearFormValues;
  imageFile?: File | null;
}

function buildGearBasePayload(values: GearFormValues): Record<string, unknown> {
  return {
    title: values.title.trim(),
    description: values.description.trim() || null,
    has_watermark: values.has_watermark,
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
  input: CreateGearInput,
): Promise<AdminGear> {
  if (!input.imageFile) {
    throw new ApiError({
      status: 400,
      code: 'GEAR_IMAGE_REQUIRED',
      message: 'Foto perangkat wajib diunggah saat membuat perangkat baru.',
    });
  }

  const processed = await processImageForUpload(input.imageFile, {
    maxDimension: 1920,
    applyWatermark: input.values.has_watermark,
  });
  const uploaded = await uploadFileViaPresignedUrl({
    file: processed.file,
    purpose: 'gear',
  });

  const payload = {
    ...buildGearBasePayload(input.values),
    image_object_key: uploaded.objectKey,
    image_width: processed.width,
    image_height: processed.height,
  };

  return apiRequest('/api/admin/gears', {
    method: 'POST',
    body: payload,
    auth: true,
    schema: adminSingleGearEnvelopeSchema,
  });
}

export async function updateAdminGear(
  input: UpdateGearInput,
): Promise<AdminGear> {
  const payload = buildGearBasePayload(input.values);

  if (input.imageFile) {
    const processed = await processImageForUpload(input.imageFile, {
      maxDimension: 1920,
      applyWatermark: input.values.has_watermark,
    });
    const uploaded = await uploadFileViaPresignedUrl({
      file: processed.file,
      purpose: 'gear',
    });
    payload.image_object_key = uploaded.objectKey;
    payload.image_width = processed.width;
    payload.image_height = processed.height;
  }

  return apiRequest(`/api/admin/gears/${encodeURIComponent(input.id)}`, {
    method: 'PUT',
    body: payload,
    auth: true,
    schema: adminSingleGearEnvelopeSchema,
  });
}

export async function deleteAdminGear(id: string): Promise<void> {
  await apiRequest(`/api/admin/gears/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    auth: true,
  });
}
