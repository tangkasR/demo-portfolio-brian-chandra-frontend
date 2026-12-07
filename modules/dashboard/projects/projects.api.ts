import {
  ApiError,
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
import {
  processImageForUpload,
  uploadFileViaPresignedUrl,
  validateVideoFile,
} from '@/utils/media-processor';

export interface SaveProjectInput {
  values: ProjectFormValues;
  coverFile?: File | null;
  coverWatermark?: boolean;
  removeCoverImage?: boolean;
  videoFile?: File | null;
  removeVideo?: boolean;
}

export interface BatchGalleryUploadResult {
  uploaded: AdminProjectImage[];
  failed: string[];
}

async function prepareProjectJsonPayload(
  input: SaveProjectInput,
  options: { mode: 'create' | 'update'; projectId?: string },
): Promise<Record<string, unknown>> {
  const {
    values,
    coverFile,
    coverWatermark = true,
    removeCoverImage = false,
    videoFile,
    removeVideo = false,
  } = input;

  const trimmedSlug = values.slug.trim();
  const payload: Record<string, unknown> = {
    slug: trimmedSlug.length > 0 ? trimmedSlug : null,
    title: values.title.trim(),
    description: values.description.trim() || null,
    event_date: values.event_date.trim() || null,
    location: values.location.trim() || null,
    cover_has_watermark: coverWatermark,
    is_featured: values.is_featured,
    is_published: values.is_published,
    sort_order: values.sort_order,
  };

  if (coverFile) {
    const processed = await processImageForUpload(coverFile, {
      maxDimension: 1920,
      quality: 0.86,
      applyWatermark: coverWatermark,
    });
    const uploaded = await uploadFileViaPresignedUrl({
      file: processed.file,
      purpose: 'project_cover',
      projectId: options.projectId,
    });
    payload.cover_image_object_key = uploaded.objectKey;
    payload.cover_image_width = processed.width;
    payload.cover_image_height = processed.height;
  } else if (options.mode === 'update' && removeCoverImage) {
    payload.remove_cover_image = true;
  }

  if (videoFile) {
    const validationError = validateVideoFile(videoFile);
    if (validationError) {
      throw new ApiError({
        status: 400,
        code: 'INVALID_VIDEO_FILE',
        message: validationError,
      });
    }
    const uploaded = await uploadFileViaPresignedUrl({
      file: videoFile,
      purpose: 'project_video',
      projectId: options.projectId,
    });
    payload.video_object_key = uploaded.objectKey;
    payload.video_size_bytes = uploaded.sizeBytes;
    payload.video_mime_type = uploaded.contentType;
  } else if (options.mode === 'update' && removeVideo) {
    payload.remove_video = true;
  }

  return payload;
}

function projectToBaseValues(project: AdminProject): ProjectFormValues {
  return {
    title: project.title,
    slug: project.slug,
    description: project.description ?? '',
    event_date: project.event_date ? project.event_date.slice(0, 10) : '',
    location: project.location ?? '',
    sort_order: project.sort_order,
    is_published: project.is_published,
    is_featured: project.is_featured,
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
  input: SaveProjectInput,
): Promise<AdminProject> {
  const payload = await prepareProjectJsonPayload(input, { mode: 'create' });
  return apiRequest('/api/admin/projects', {
    method: 'POST',
    body: payload,
    auth: true,
    schema: adminSingleProjectEnvelopeSchema,
  });
}

export async function updateAdminProject(
  input: { id: string } & SaveProjectInput,
): Promise<AdminProject> {
  const payload = await prepareProjectJsonPayload(input, {
    mode: 'update',
    projectId: input.id,
  });
  return apiRequest(`/api/admin/projects/${encodeURIComponent(input.id)}`, {
    method: 'PUT',
    body: payload,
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

export async function deleteAdminProjectVideo(
  project: AdminProject,
): Promise<AdminProject> {
  return updateAdminProject({
    id: project.id,
    values: projectToBaseValues(project),
    coverWatermark: project.cover_has_watermark,
    removeVideo: true,
  });
}

export async function deleteAdminProjectCover(
  project: AdminProject,
): Promise<AdminProject> {
  return updateAdminProject({
    id: project.id,
    values: projectToBaseValues(project),
    coverWatermark: project.cover_has_watermark,
    removeCoverImage: true,
  });
}

export async function fetchProjectImages(
  projectId: string,
  signal?: AbortSignal,
): Promise<AdminProjectImage[]> {
  const detail = await fetchAdminProjectDetail(projectId, signal);
  return detail.project_images;
}

export async function uploadProjectGalleryImagesBatch(input: {
  projectId: string;
  files: File[];
  applyWatermark: boolean;
  baseSortOrder: number;
  onProgress?: (current: number, total: number) => void;
}): Promise<BatchGalleryUploadResult> {
  const stagedItems: Array<{
    fileName: string;
    image_object_key: string;
    caption: string | null;
    image_width: number;
    image_height: number;
    has_watermark: boolean;
    sort_order: number;
  }> = [];
  const failed: string[] = [];

  for (let idx = 0; idx < input.files.length; idx += 1) {
    const file = input.files[idx];
    input.onProgress?.(idx + 1, input.files.length);

    try {
      const processed = await processImageForUpload(file, {
        maxDimension: 1920,
        quality: 0.86,
        applyWatermark: input.applyWatermark,
      });

      const uploaded = await uploadFileViaPresignedUrl({
        file: processed.file,
        purpose: 'project_gallery',
        projectId: input.projectId,
      });

      stagedItems.push({
        fileName: file.name,
        image_object_key: uploaded.objectKey,
        caption: null,
        image_width: processed.width,
        image_height: processed.height,
        has_watermark: processed.hasWatermark,
        sort_order: input.baseSortOrder + idx,
      });
    } catch (err) {
      failed.push(
        `${file.name}: ${isApiError(err) ? err.message : 'gagal diunggah ke penyimpanan'}`,
      );
    }
  }

  const uploadedImages: AdminProjectImage[] = [];
  const imagesPath = `/api/admin/projects/${encodeURIComponent(input.projectId)}/images`;
  const CHUNK_SIZE = 20;

  for (let offset = 0; offset < stagedItems.length; offset += CHUNK_SIZE) {
    const chunk = stagedItems.slice(offset, offset + CHUNK_SIZE);
    try {
      const created = await apiRequest(imagesPath, {
        method: 'POST',
        auth: true,
        body: {
          images: chunk.map((item) => ({
            image_object_key: item.image_object_key,
            caption: item.caption,
            image_width: item.image_width,
            image_height: item.image_height,
            has_watermark: item.has_watermark,
            sort_order: item.sort_order,
          })),
        },
        schema: adminProjectImagesEnvelopeSchema,
      });
      uploadedImages.push(...created);
    } catch (err) {
      const errMsg = isApiError(err)
        ? err.message
        : 'gagal menyimpan metadata galeri ke server';
      for (const item of chunk) {
        failed.push(`${item.fileName}: ${errMsg}`);
      }
    }
  }

  return {
    uploaded: uploadedImages,
    failed,
  };
}

export async function updateProjectGalleryImage(input: {
  projectId: string;
  imageId: string;
  values: ProjectImageEditValues;
}): Promise<AdminProjectImage> {
  const body: Record<string, unknown> = {
    caption: input.values.caption.trim() || null,
    sort_order: input.values.sort_order,
  };
  if (input.values.has_watermark !== undefined) {
    body.has_watermark = input.values.has_watermark;
  }

  const path = `/api/admin/projects/${encodeURIComponent(input.projectId)}/images/${encodeURIComponent(input.imageId)}`;
  return apiRequest(path, {
    method: 'PATCH',
    body,
    auth: true,
    schema: adminSingleProjectImageEnvelopeSchema,
  });
}

export async function deleteProjectGalleryImage(input: {
  projectId: string;
  imageId: string;
}): Promise<void> {
  const path = `/api/admin/projects/${encodeURIComponent(input.projectId)}/images/${encodeURIComponent(input.imageId)}`;
  await apiRequest(path, {
    method: 'DELETE',
    auth: true,
  });
}
