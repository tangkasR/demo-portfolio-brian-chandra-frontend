import { apiRequest } from '@/lib/api-client';
import {
  adminProfileEnvelopeSchema,
  type AdminProfile,
  type ProfileFormValues,
} from '@/modules/dashboard/profile/profile.schema';
import { uploadAdminImageFile } from '@/utils/image-validation';

function nullableTrimmed(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export async function fetchAdminProfile(
  signal?: AbortSignal,
): Promise<AdminProfile> {
  return apiRequest('/api/public/profile', {
    method: 'GET',
    cache: 'no-store',
    signal,
    schema: adminProfileEnvelopeSchema,
  });
}

export async function upsertAdminProfile(
  values: ProfileFormValues,
): Promise<AdminProfile> {
  const payload = {
    brand_name: values.brand_name.trim(),
    full_name: values.full_name.trim(),
    tagline: nullableTrimmed(values.tagline),
    bio: nullableTrimmed(values.bio),
    email: nullableTrimmed(values.email),
    phone_whatsapp: nullableTrimmed(values.phone_whatsapp),
    city: nullableTrimmed(values.city),
    instagram_url: nullableTrimmed(values.instagram_url),
    youtube_url: nullableTrimmed(values.youtube_url),
    tiktok_url: nullableTrimmed(values.tiktok_url),
  };

  return apiRequest('/api/admin/profile', {
    method: 'PUT',
    body: payload,
    auth: true,
    schema: adminProfileEnvelopeSchema,
  });
}

export async function uploadAdminProfileImage(
  file: File,
): Promise<AdminProfile> {
  return uploadAdminImageFile(
    '/api/admin/profile/image',
    file,
    adminProfileEnvelopeSchema,
  );
}
