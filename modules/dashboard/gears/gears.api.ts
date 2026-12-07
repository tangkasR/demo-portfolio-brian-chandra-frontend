import {
  ApiError,
  apiRequest,
  fetchAdminWithPublicFallback,
} from '@/lib/api-client';
import {
  adminGearsEnvelopeSchema,
  adminSingleGearEnvelopeSchema,
  adminSingleGearItemEnvelopeSchema,
  type AdminGear,
  type AdminGearItem,
  type GearCategoryFormValues,
  type GearItemFormValues,
} from '@/modules/dashboard/gears/gears.schema';
import {
  processImageForUpload,
  uploadFileViaPresignedUrl,
} from '@/utils/media-processor';

export interface CreateGearItemInput {
  gearId: string;
  values: GearItemFormValues;
  imageFile: File;
}

export interface UpdateGearItemInput {
  gearId: string;
  itemId: string;
  values: GearItemFormValues;
  imageFile?: File | null;
}

function buildGearCategoryPayload(
  values: GearCategoryFormValues,
): Record<string, unknown> {
  return {
    title: values.title.trim(),
    description: values.description.trim() || null,
    sort_order: values.sort_order,
    is_active: values.is_active,
  };
}

function buildGearItemBasePayload(
  values: GearItemFormValues,
): Record<string, unknown> {
  return {
    name: values.name.trim(),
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

export async function fetchAdminGearDetail(
  id: string,
  signal?: AbortSignal,
): Promise<AdminGear> {
  return apiRequest(`/api/admin/gears/${encodeURIComponent(id)}`, {
    method: 'GET',
    auth: true,
    cache: 'no-store',
    signal,
    schema: adminSingleGearEnvelopeSchema,
  });
}

export async function createAdminGearCategory(
  values: GearCategoryFormValues,
): Promise<AdminGear> {
  return apiRequest('/api/admin/gears', {
    method: 'POST',
    body: buildGearCategoryPayload(values),
    auth: true,
    schema: adminSingleGearEnvelopeSchema,
  });
}

export async function updateAdminGearCategory(input: {
  id: string;
  values: GearCategoryFormValues;
}): Promise<AdminGear> {
  return apiRequest(`/api/admin/gears/${encodeURIComponent(input.id)}`, {
    method: 'PUT',
    body: buildGearCategoryPayload(input.values),
    auth: true,
    schema: adminSingleGearEnvelopeSchema,
  });
}

export async function deleteAdminGearCategory(id: string): Promise<void> {
  await apiRequest(`/api/admin/gears/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    auth: true,
  });
}

export async function createAdminGearItem(
  input: CreateGearItemInput,
): Promise<AdminGearItem> {
  if (!input.imageFile) {
    throw new ApiError({
      status: 400,
      code: 'GEAR_ITEM_IMAGE_REQUIRED',
      message: 'Foto item perangkat wajib diunggah saat menambahkan item baru.',
    });
  }

  const processed = await processImageForUpload(input.imageFile, {
    maxDimension: 1920,
    applyWatermark: input.values.has_watermark,
  });
  const uploaded = await uploadFileViaPresignedUrl({
    file: processed.file,
    purpose: 'gear_item',
    gearId: input.gearId,
  });

  const payload = {
    ...buildGearItemBasePayload(input.values),
    image_object_key: uploaded.objectKey,
    image_width: processed.width,
    image_height: processed.height,
  };

  return apiRequest(
    `/api/admin/gears/${encodeURIComponent(input.gearId)}/items`,
    {
      method: 'POST',
      body: payload,
      auth: true,
      schema: adminSingleGearItemEnvelopeSchema,
    },
  );
}

export async function updateAdminGearItem(
  input: UpdateGearItemInput,
): Promise<AdminGearItem> {
  const payload = buildGearItemBasePayload(input.values);

  if (input.imageFile) {
    const processed = await processImageForUpload(input.imageFile, {
      maxDimension: 1920,
      applyWatermark: input.values.has_watermark,
    });
    const uploaded = await uploadFileViaPresignedUrl({
      file: processed.file,
      purpose: 'gear_item',
      gearId: input.gearId,
    });
    payload.image_object_key = uploaded.objectKey;
    payload.image_width = processed.width;
    payload.image_height = processed.height;
  }

  return apiRequest(
    `/api/admin/gears/${encodeURIComponent(input.gearId)}/items/${encodeURIComponent(input.itemId)}`,
    {
      method: 'PUT',
      body: payload,
      auth: true,
      schema: adminSingleGearItemEnvelopeSchema,
    },
  );
}

export async function deleteAdminGearItem(input: {
  gearId: string;
  itemId: string;
}): Promise<void> {
  await apiRequest(
    `/api/admin/gears/${encodeURIComponent(input.gearId)}/items/${encodeURIComponent(input.itemId)}`,
    {
      method: 'DELETE',
      auth: true,
    },
  );
}
