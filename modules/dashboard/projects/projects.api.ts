import type { z } from 'zod';
import {
  apiRequest,
  fetchAdminWithPublicFallback,
  isApiError,
} from '@/lib/api-client';
import {
  adminProjectImagesEnvelopeSchema,
  adminProjectsEnvelopeSchema,
  adminSingleProjectEnvelopeSchema,
  adminSingleProjectImageEnvelopeSchema,
  type AdminProject,
  type AdminProjectImage,
  type ProjectFormValues,
  type ProjectImageEditValues,
} from '@/modules/dashboard/projects/projects.schema';
import { uploadAdminImageFile } from '@/utils/image-validation';
import {
  processImageForUpload,
  uploadFileViaPresignedUrl,
  validateVideoFile,
} from '@/utils/media-processor';

function buildProjectPayload(values: ProjectFormValues) {
  return {
    title: values.title.trim(),
    slug: values.slug.trim(),
    description: values.description.trim() || null,
    event_date: values.event_date.trim() || null,
    location: values.location.trim() || null,
    sort_order: values.sort_order,
    is_published: values.is_published,
    is_featured: values.is_featured,
  };
}

export async function fetchAdminProjects(
  signal?: AbortSignal,
): Promise<AdminProject[]> {
  return fetchAdminWithPublicFallback({
    adminPath: '/api/admin/projects',
    publicPath: '/api/public/projects',
    schema: adminProjectsEnvelopeSchema,
    signal,
  });
}

export async function fetchAdminProjectDetail(
  projectId: string,
  signal?: AbortSignal,
): Promise<AdminProject> {
  return apiRequest(`/api/admin/projects/${encodeURIComponent(projectId)}`, {
    method: 'GET',
    auth: true,
    cache: 'no-store',
    signal,
    schema: adminSingleProjectEnvelopeSchema,
  });
}

export async function createAdminProject(
  values: ProjectFormValues,
): Promise<AdminProject> {
  return apiRequest('/api/admin/projects', {
    method: 'POST',
    body: buildProjectPayload(values),
    auth: true,
    schema: adminSingleProjectEnvelopeSchema,
  });
}

export async function updateAdminProject(input: {
  id: string;
  values: ProjectFormValues;
}): Promise<AdminProject> {
  return apiRequest(`/api/admin/projects/${encodeURIComponent(input.id)}`, {
    method: 'PUT',
    body: buildProjectPayload(input.values),
    auth: true,
    schema: adminSingleProjectEnvelopeSchema,
  });
}

export async function deleteAdminProject(id: string): Promise<void> {
  await apiRequest(`/api/admin/projects/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    auth: true,
  });
}

async function attachWithMethodFallback<T>(
  path: string,
  body: Record<string, unknown>,
  schema: z.ZodType<T>,
): Promise<T> {
  try {
    return await apiRequest(path, {
      method: 'PUT',
      body,
      auth: true,
      schema,
    });
  } catch (error) {
    if (isApiError(error) && error.status === 405) {
      return apiRequest(path, {
        method: 'POST',
        body,
        auth: true,
        schema,
      });
    }
    throw error;
  }
}

export async function uploadProjectCover(input: {
  projectId: string;
  file: File;
  applyWatermark: boolean;
}): Promise<AdminProject> {
  const processed = await processImageForUpload(input.file, {
    maxDimension: 1920,
    quality: 0.86,
    applyWatermark: input.applyWatermark,
  });

  const coverPath = `/api/admin/projects/${encodeURIComponent(input.projectId)}/cover`;

  try {
    const uploaded = await uploadFileViaPresignedUrl({
      file: processed.file,
      folder: `projects/${input.projectId}/cover`,
    });

    return attachWithMethodFallback(
      coverPath,
      {
        object_key: uploaded.objectKey,
        storage_key: uploaded.objectKey,
        cover_image_url: uploaded.publicUrl,
        image_url: uploaded.publicUrl,
        width: processed.width,
        height: processed.height,
        cover_image_width: processed.width,
        cover_image_height: processed.height,
        has_watermark: processed.hasWatermark,
        cover_has_watermark: processed.hasWatermark,
      },
      adminSingleProjectEnvelopeSchema,
    );
  } catch (error) {
    if (isApiError(error) && (error.status === 404 || error.status === 405)) {
      return uploadAdminImageFile(
        coverPath,
        processed.file,
        adminSingleProjectEnvelopeSchema,
      );
    }
    throw error;
  }
}

export async function uploadProjectVideo(input: {
  projectId: string;
  file: File;
}): Promise<AdminProject> {
  const validationError = validateVideoFile(input.file);
  if (validationError) {
    throw new Error(validationError);
  }

  const uploaded = await uploadFileViaPresignedUrl({
    file: input.file,
    folder: `projects/${input.projectId}/video`,
  });

  const videoPath = `/api/admin/projects/${encodeURIComponent(input.projectId)}/video`;
  return attachWithMethodFallback(
    videoPath,
    {
      object_key: uploaded.objectKey,
      storage_key: uploaded.objectKey,
      video_url: uploaded.publicUrl,
      mime_type: uploaded.contentType,
      video_mime_type: uploaded.contentType,
      size_bytes: uploaded.sizeBytes,
      video_size_bytes: uploaded.sizeBytes,
    },
    adminSingleProjectEnvelopeSchema,
  );
}

export async function deleteProjectVideo(projectId: string): Promise<void> {
  await apiRequest(
    `/api/admin/projects/${encodeURIComponent(projectId)}/video`,
    {
      method: 'DELETE',
      auth: true,
    },
  );
}

export async function fetchProjectImages(
  projectId: string,
  signal?: AbortSignal,
): Promise<AdminProjectImage[]> {
  try {
    return await apiRequest(
      `/api/admin/projects/${encodeURIComponent(projectId)}/images`,
      {
        method: 'GET',
        auth: true,
        cache: 'no-store',
        signal,
        schema: adminProjectImagesEnvelopeSchema,
      },
    );
  } catch (error) {
    if (isApiError(error) && (error.status === 404 || error.status === 405)) {
      const detail = await fetchAdminProjectDetail(projectId, signal);
      return detail.project_images;
    }
    throw error;
  }
}

export async function uploadProjectGalleryImage(input: {
  projectId: string;
  file: File;
  applyWatermark: boolean;
  caption?: string;
  sortOrder: number;
}): Promise<AdminProjectImage> {
  const processed = await processImageForUpload(input.file, {
    maxDimension: 1920,
    quality: 0.86,
    applyWatermark: input.applyWatermark,
  });

  const imagesPath = `/api/admin/projects/${encodeURIComponent(input.projectId)}/images`;

  try {
    const uploaded = await uploadFileViaPresignedUrl({
      file: processed.file,
      folder: `projects/${input.projectId}/images`,
    });

    return apiRequest(imagesPath, {
      method: 'POST',
      auth: true,
      body: {
        object_key: uploaded.objectKey,
        storage_key: uploaded.objectKey,
        image_url: uploaded.publicUrl,
        caption: input.caption?.trim() || null,
        width: processed.width,
        height: processed.height,
        image_width: processed.width,
        image_height: processed.height,
        has_watermark: processed.hasWatermark,
        sort_order: input.sortOrder,
      },
      schema: adminSingleProjectImageEnvelopeSchema,
    });
  } catch (error) {
    if (isApiError(error) && (error.status === 404 || error.status === 405)) {
      return uploadAdminImageFile(
        imagesPath,
        processed.file,
        adminSingleProjectImageEnvelopeSchema,
      );
    }
    throw error;
  }
}

export async function updateProjectGalleryImage(input: {
  projectId: string;
  imageId: string;
  values: ProjectImageEditValues;
}): Promise<AdminProjectImage> {
  const body = {
    caption: input.values.caption.trim() || null,
    sort_order: input.values.sort_order,
  };
  const nestedPath = `/api/admin/projects/${encodeURIComponent(input.projectId)}/images/${encodeURIComponent(input.imageId)}`;

  try {
    return await apiRequest(nestedPath, {
      method: 'PATCH',
      body,
      auth: true,
      schema: adminSingleProjectImageEnvelopeSchema,
    });
  } catch (error) {
    if (isApiError(error) && error.status === 404) {
      return apiRequest(
        `/api/admin/project-images/${encodeURIComponent(input.imageId)}`,
        {
          method: 'PATCH',
          body,
          auth: true,
          schema: adminSingleProjectImageEnvelopeSchema,
        },
      );
    }
    throw error;
  }
}

export async function deleteProjectGalleryImage(input: {
  projectId: string;
  imageId: string;
}): Promise<void> {
  const nestedPath = `/api/admin/projects/${encodeURIComponent(input.projectId)}/images/${encodeURIComponent(input.imageId)}`;

  try {
    await apiRequest(nestedPath, {
      method: 'DELETE',
      auth: true,
    });
  } catch (error) {
    if (isApiError(error) && error.status === 404) {
      await apiRequest(
        `/api/admin/project-images/${encodeURIComponent(input.imageId)}`,
        {
          method: 'DELETE',
          auth: true,
        },
      );
      return;
    }
    throw error;
  }
}
