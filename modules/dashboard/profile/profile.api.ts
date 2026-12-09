import { apiRequest, isApiError } from '@/lib/api-client';
import {
  adminProfileEnvelopeSchema,
  type AdminProfile,
  type ProfileFormValues,
} from '@/modules/dashboard/profile/profile.schema';
import {
  processImageForUpload,
  uploadFileViaPresignedUrl,
} from '@/utils/media-processor';

function nullableTrimmed(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export interface UpsertProfileInput {
  values: ProfileFormValues;
  imageFile?: File | null;
  removeProfileImage?: boolean;
}

export async function fetchAdminProfile(
  signal?: AbortSignal,
): Promise<AdminProfile | null> {
  try {
    return await apiRequest('/api/public/profile', {
      method: 'GET',
      cache: 'no-store',
      signal,
      schema: adminProfileEnvelopeSchema,
    });
  } catch (error) {
    if (isApiError(error) && error.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function upsertAdminProfile(
  input: UpsertProfileInput,
): Promise<AdminProfile> {
  const { values, imageFile, removeProfileImage } = input;

  const trimmedBrand = values.brand_name.trim();
  const payload: Record<string, unknown> = {
    full_name: values.full_name.trim(),
    tagline: nullableTrimmed(values.tagline),
    tagline_admin: nullableTrimmed(values.tagline_admin),
    bio: values.bio.trim(),
    email: values.email.trim(),
    phone_whatsapp: nullableTrimmed(values.phone_whatsapp),
    city: nullableTrimmed(values.city),
    instagram_url: nullableTrimmed(values.instagram_url),
    youtube_url: nullableTrimmed(values.youtube_url),
    tiktok_url: nullableTrimmed(values.tiktok_url),
  };

  if (trimmedBrand.length > 0) {
    payload.brand_name = trimmedBrand;
  }

  if (imageFile) {
    const processed = await processImageForUpload(imageFile, {
      maxDimension: 1600,
      applyWatermark: false,
    });
    const uploaded = await uploadFileViaPresignedUrl({
      file: processed.file,
      purpose: 'profile',
    });
    payload.profile_image_object_key = uploaded.objectKey;
    payload.profile_image_width = processed.width;
    payload.profile_image_height = processed.height;
  } else if (removeProfileImage) {
    payload.remove_profile_image = true;
  }

  return apiRequest('/api/admin/profile', {
    method: 'PUT',
    body: payload,
    auth: true,
    schema: adminProfileEnvelopeSchema,
  });
}
