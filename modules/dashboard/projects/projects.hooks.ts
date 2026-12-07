'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_GC_TIME, QUERY_STALE_TIME } from '@/lib/query-provider';
import {
  createAdminProject,
  deleteAdminProject,
  deleteAdminProjectCover,
  deleteAdminProjectVideo,
  deleteProjectGalleryImage,
  fetchAdminProjects,
  fetchAdminProjectsPage,
  fetchProjectImages,
  updateAdminProject,
  updateProjectGalleryImage,
  uploadProjectGalleryImagesBatch,
  type BatchGalleryUploadResult,
  type SaveProjectInput,
} from '@/modules/dashboard/projects/projects.api';
import type { AdminProject } from '@/modules/dashboard/projects/projects.schema';

export const projectsKeys = {
  all: ['admin', 'projects'] as const,
  page: (page: number, limit: number, featured?: boolean) =>
    [...projectsKeys.all, 'page', page, limit, featured ?? 'all'] as const,
  images: (projectId: string) =>
    [...projectsKeys.all, projectId, 'images'] as const,
};

function invalidateProjectRelatedQueries(
  queryClient: ReturnType<typeof useQueryClient>,
) {
  queryClient.invalidateQueries({ queryKey: projectsKeys.all });
  queryClient.invalidateQueries({ queryKey: ['public', 'home'] });
  queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
}

export function useAdminProjectsQuery() {
  return useQuery({
    queryKey: projectsKeys.all,
    queryFn: ({ signal }) => fetchAdminProjects(signal),
    staleTime: QUERY_STALE_TIME.PRESIGNED_MEDIA,
    gcTime: QUERY_GC_TIME.PRESIGNED_MEDIA,
  });
}

export function useAdminProjectsPageQuery(params: {
  page: number;
  limit: number;
  featured?: boolean;
}) {
  return useQuery({
    queryKey: projectsKeys.page(params.page, params.limit, params.featured),
    queryFn: ({ signal }) => fetchAdminProjectsPage(params, signal),
    staleTime: QUERY_STALE_TIME.PRESIGNED_MEDIA,
    gcTime: QUERY_GC_TIME.PRESIGNED_MEDIA,
  });
}

export function useProjectImagesQuery(projectId: string | null) {
  return useQuery({
    queryKey: projectsKeys.images(projectId ?? ''),
    queryFn: ({ signal }) => fetchProjectImages(projectId ?? '', signal),
    enabled: Boolean(projectId),
    staleTime: QUERY_STALE_TIME.PRESIGNED_MEDIA,
    gcTime: QUERY_GC_TIME.PRESIGNED_MEDIA,
  });
}

export function useCreateProjectMutation() {
  const queryClient = useQueryClient();
  return useMutation<AdminProject, Error, SaveProjectInput>({
    mutationFn: createAdminProject,
    onSuccess: () => invalidateProjectRelatedQueries(queryClient),
  });
}

export function useUpdateProjectMutation() {
  const queryClient = useQueryClient();
  return useMutation<AdminProject, Error, { id: string } & SaveProjectInput>({
    mutationFn: updateAdminProject,
    onSuccess: () => invalidateProjectRelatedQueries(queryClient),
  });
}

export function useDeleteProjectMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteAdminProject,
    onSuccess: () => invalidateProjectRelatedQueries(queryClient),
  });
}

export function useDeleteProjectVideoMutation() {
  const queryClient = useQueryClient();
  return useMutation<AdminProject, Error, AdminProject>({
    mutationFn: deleteAdminProjectVideo,
    onSuccess: () => invalidateProjectRelatedQueries(queryClient),
  });
}

export function useDeleteProjectCoverMutation() {
  const queryClient = useQueryClient();
  return useMutation<AdminProject, Error, AdminProject>({
    mutationFn: deleteAdminProjectCover,
    onSuccess: () => invalidateProjectRelatedQueries(queryClient),
  });
}

export function useUploadProjectGalleryImagesMutation() {
  const queryClient = useQueryClient();
  return useMutation<
    BatchGalleryUploadResult,
    Error,
    {
      projectId: string;
      files: File[];
      applyWatermark: boolean;
      baseSortOrder: number;
      onProgress?: (statusText: string) => void;
    }
  >({
    mutationFn: uploadProjectGalleryImagesBatch,
    onSuccess: () => invalidateProjectRelatedQueries(queryClient),
  });
}

export function useUpdateProjectGalleryImageMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateProjectGalleryImage,
    onSuccess: () => invalidateProjectRelatedQueries(queryClient),
  });
}

export function useDeleteProjectGalleryImageMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteProjectGalleryImage,
    onSuccess: () => invalidateProjectRelatedQueries(queryClient),
  });
}
