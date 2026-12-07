import {
  ApiError,
  apiRequest,
  isApiError,
} from '@/lib/api-client';
import {
  adminProjectImagesEnvelopeSchema,
  adminProjectsEnvelopeSchema,
  adminProjectsPagedEnvelopeSchema,
  adminSingleProjectEnvelopeSchema,
  adminSingleProjectImageEnvelopeSchema,
  type AdminProject,
  type AdminProjectImage,
  type AdminProjectsPageResult,
  type ProjectFormValues,
  type ProjectImageEditValues,
} from '@/modules/dashboard/projects/projects.schema';
import {
  needsVideoCompression,
  processImageForUpload,
  uploadFileViaPresignedUrl,
  validateVideoFile,
} from '@/utils/media-processor';
import { compressVideoForUpload } from '@/utils/video-compressor';

export interface UploadProgressStatus {
  message: string;
  percent?: number | null;
}

export interface SaveProjectInput {
  values: ProjectFormValues;
  coverFile?: File | null;
  coverWatermark?: boolean;
  removeCoverImage?: boolean;
  videoFile?: File | null;
  removeVideo?: boolean;
  onProgress?: (status: UploadProgressStatus) => void;
  signal?: AbortSignal;
}

export interface BatchGalleryUploadResult {
  uploaded: AdminProjectImage[];
  failed: string[];
}

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) {
    throw new DOMException('Proses unggah dibatalkan oleh pengguna.', 'AbortError');
  }
}

function generateClientUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

async function prepareProjectJsonPayload(
  input: SaveProjectInput,
  options: { mode: 'create' | 'update'; projectId?: string },
): Promise<Record<string, unknown>> {
  const {
    values,
    coverFile,
    coverWatermark,
    removeCoverImage = false,
    videoFile,
    removeVideo = false,
    onProgress,
    signal,
  } = input;

  throwIfAborted(signal);

  const presignProjectId =
    options.projectId ||
    (coverFile || videoFile ? generateClientUuid() : undefined);

  const trimmedSlug = values.slug.trim();
  const payload: Record<string, unknown> = {
    title: values.title.trim(),
    description: values.description.trim() || null,
    event_date: values.event_date.trim() || null,
    location: values.location.trim() || null,
    is_featured: values.is_featured,
    is_published: values.is_published,
    sort_order: values.sort_order,
  };

  if (trimmedSlug.length > 0) {
    payload.slug = trimmedSlug;
  } else if (options.mode === 'create') {
    payload.slug = null;
  }

  if (coverFile) {
    const applyCoverWatermark = coverWatermark ?? true;
    onProgress?.({ message: 'Mengoptimalkan foto sampul proyek...', percent: null });
    const processed = await processImageForUpload(coverFile, {
      maxDimension: 1920,
      quality: 0.86,
      applyWatermark: applyCoverWatermark,
    });
    throwIfAborted(signal);

    onProgress?.({ message: 'Mengunggah foto sampul ke penyimpanan...', percent: null });
    const uploaded = await uploadFileViaPresignedUrl({
      file: processed.file,
      purpose: 'project_cover',
      projectId: presignProjectId,
    });
    throwIfAborted(signal);

    payload.cover_has_watermark = applyCoverWatermark;
    payload.cover_image_object_key = uploaded.objectKey;
    payload.cover_image_width = processed.width;
    payload.cover_image_height = processed.height;
  } else {
    if (options.mode === 'create') {
      payload.cover_has_watermark = coverWatermark ?? true;
    } else if (removeCoverImage) {
      payload.remove_cover_image = true;
    }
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

    let fileForUpload = videoFile;
    if (needsVideoCompression(videoFile)) {
      const compressed = await compressVideoForUpload(videoFile, {
        signal,
        onProgress: (p) => {
          onProgress?.({ message: p.message, percent: p.percent });
        },
      });
      fileForUpload = compressed.file;
    }

    throwIfAborted(signal);
    onProgress?.({
      message: 'Mengunggah video highlight ke penyimpanan...',
      percent: null,
    });

    const uploaded = await uploadFileViaPresignedUrl({
      file: fileForUpload,
      purpose: 'project_video',
      projectId: presignProjectId,
    });
    throwIfAborted(signal);

    payload.video_object_key = uploaded.objectKey;
    payload.video_size_bytes = uploaded.sizeBytes;
    payload.video_mime_type = uploaded.contentType;
  } else if (options.mode === 'update' && removeVideo) {
    payload.remove_video = true;
  }

  onProgress?.({ message: 'Menyimpan data proyek ke server...', percent: null });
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

function normalizeProjectMutationError(error: unknown): never {
  if (isApiError(error) && error.status === 409) {
    throw new ApiError({
      status: 409,
      code: 'SLUG_CONFLICT',
      reason: 'validation',
      message:
        'Slug URL proyek sudah digunakan proyek lain. Ubah kolom Slug URL lalu coba simpan kembali.',
    });
  }
  throw error;
}

export async function fetchAdminProjects(
  signal?: AbortSignal,
): Promise<AdminProject[]> {
  return apiRequest('/api/admin/projects?limit=100', {
    method: 'GET',
    auth: true,
    cache: 'no-store',
    signal,
    schema: adminProjectsEnvelopeSchema,
  });
}

export async function fetchAdminProjectsPage(
  params: { page?: number; limit?: number; featured?: boolean } = {},
  signal?: AbortSignal,
): Promise<AdminProjectsPageResult> {
  const query = new URLSearchParams();
  query.set('page', String(params.page ?? 1));
  query.set('limit', String(params.limit ?? 12));
  if (params.featured !== undefined) {
    query.set('featured', String(params.featured));
  }

  return apiRequest(`/api/admin/projects?${query.toString()}`, {
    method: 'GET',
    auth: true,
    cache: 'no-store',
    signal,
    schema: adminProjectsPagedEnvelopeSchema,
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
  try {
    return await apiRequest('/api/admin/projects', {
      method: 'POST',
      body: payload,
      auth: true,
      signal: input.signal,
      schema: adminSingleProjectEnvelopeSchema,
    });
  } catch (error) {
    normalizeProjectMutationError(error);
  }
}

export async function updateAdminProject(
  input: { id: string } & SaveProjectInput,
): Promise<AdminProject> {
  const payload = await prepareProjectJsonPayload(input, {
    mode: 'update',
    projectId: input.id,
  });
  try {
    return await apiRequest(`/api/admin/projects/${encodeURIComponent(input.id)}`, {
      method: 'PUT',
      body: payload,
      auth: true,
      signal: input.signal,
      schema: adminSingleProjectEnvelopeSchema,
    });
  } catch (error) {
    normalizeProjectMutationError(error);
  }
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
    removeVideo: true,
  });
}

export async function deleteAdminProjectCover(
  project: AdminProject,
): Promise<AdminProject> {
  return updateAdminProject({
    id: project.id,
    values: projectToBaseValues(project),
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
  onProgress?: (statusText: string) => void;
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
    input.onProgress?.(
      `Mengoptimalkan & mengunggah foto ${idx + 1} dari ${input.files.length}...`,
    );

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

  if (stagedItems.length > 0) {
    input.onProgress?.(
      `Menyimpan ${stagedItems.length} foto ke galeri proyek...`,
    );
  }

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
