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
  images: (projectId: string) =>
    [...projectsKeys.all, projectId, 'images'] as const,
};

function invalidateProjectRelatedQueries(
  queryClient: ReturnType<typeof useQueryClient>,
  projectId?: string,
) {
  queryClient.invalidateQueries({ queryKey: projectsKeys.all });
  if (projectId) {
    queryClient.invalidateQueries({ queryKey: projectsKeys.images(projectId) });
  }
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
    onSuccess: (created) =>
      invalidateProjectRelatedQueries(queryClient, created.id),
  });
}

export function useUpdateProjectMutation() {
  const queryClient = useQueryClient();
  return useMutation<AdminProject, Error, { id: string } & SaveProjectInput>({
    mutationFn: updateAdminProject,
    onSuccess: (updated) =>
      invalidateProjectRelatedQueries(queryClient, updated.id),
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
    onSuccess: (updated) =>
      invalidateProjectRelatedQueries(queryClient, updated.id),
  });
}

export function useDeleteProjectCoverMutation() {
  const queryClient = useQueryClient();
  return useMutation<AdminProject, Error, AdminProject>({
    mutationFn: deleteAdminProjectCover,
    onSuccess: (updated) =>
      invalidateProjectRelatedQueries(queryClient, updated.id),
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
      onProgress?: (current: number, total: number) => void;
    }
  >({
    mutationFn: uploadProjectGalleryImagesBatch,
    onSuccess: (_, variables) =>
      invalidateProjectRelatedQueries(queryClient, variables.projectId),
  });
}

export function useUpdateProjectGalleryImageMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateProjectGalleryImage,
    onSuccess: (_, variables) =>
      invalidateProjectRelatedQueries(queryClient, variables.projectId),
  });
}

export function useDeleteProjectGalleryImageMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteProjectGalleryImage,
    onSuccess: (_, variables) =>
      invalidateProjectRelatedQueries(queryClient, variables.projectId),
  });
}
