'use client';

import { useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Film,
  Images,
  MapPin,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  useAdminSession,
  useCurrentMenuTitle,
} from '@/components/AdminSessionProvider';
import {
  AccessDeniedView,
  ConfirmDeleteModal,
  DashboardEmptyState,
  DashboardListSkeleton,
  StatusBanner,
} from '@/components/StatusFeedback';
import { isApiError } from '@/lib/api-client';
import { formatIndonesianDate } from '@/modules/public/home/home.utils';
import { ProjectFormModal } from '@/modules/dashboard/projects/components/ProjectFormModal';
import { ProjectGalleryModal } from '@/modules/dashboard/projects/components/ProjectGalleryModal';
import {
  useAdminProjectsPageQuery,
  useCreateProjectMutation,
  useDeleteProjectCoverMutation,
  useDeleteProjectMutation,
  useDeleteProjectVideoMutation,
  useUpdateProjectMutation,
} from '@/modules/dashboard/projects/projects.hooks';
import type {
  AdminProject,
  ProjectFormValues,
} from '@/modules/dashboard/projects/projects.schema';
import {
  buttonDangerSubtleCls,
  buttonPrimaryCls,
  buttonSecondaryCls,
} from '@/utils/form-styles';

type ProjectFilter = 'all' | 'published' | 'draft' | 'featured';

const PAGE_LIMIT = 12;

function ProjectsPageContent({
  canCreate,
  canUpdate,
  canDelete,
}: {
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const pageTitle = useCurrentMenuTitle('Proyek & Galeri Media');
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<ProjectFilter>('all');

  const {
    data: pageData,
    isLoading,
    isError,
    error,
    refetch,
  } = useAdminProjectsPageQuery({
    page,
    limit: PAGE_LIMIT,
    featured: filter === 'featured' ? true : undefined,
  });

  const allPageProjects = useMemo(() => pageData?.items ?? [], [pageData]);
  const meta = pageData?.meta ?? {
    page,
    limit: PAGE_LIMIT,
    offset: (page - 1) * PAGE_LIMIT,
    total: allPageProjects.length,
  };

  const visibleProjects = useMemo(() => {
    if (filter === 'published') {
      return allPageProjects.filter((p) => p.is_published);
    }
    if (filter === 'draft') {
      return allPageProjects.filter((p) => !p.is_published);
    }
    return allPageProjects;
  }, [allPageProjects, filter]);

  const createMutation = useCreateProjectMutation();
  const updateMutation = useUpdateProjectMutation();
  const deleteMutation = useDeleteProjectMutation();
  const deleteCoverMutation = useDeleteProjectCoverMutation();
  const deleteVideoMutation = useDeleteProjectVideoMutation();

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editingFallback, setEditingFallback] = useState<AdminProject | null>(
    null,
  );
  const [galleryProjectId, setGalleryProjectId] = useState<string | null>(null);
  const [galleryFallback, setGalleryFallback] = useState<AdminProject | null>(
    null,
  );
  const [deletingProject, setDeletingProject] = useState<AdminProject | null>(
    null,
  );
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [compressionPercent, setCompressionPercent] = useState<number | null>(
    null,
  );
  const [modalError, setModalError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error' | 'warning';
    message: string;
  } | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  const editingItem = useMemo(() => {
    if (!editingProjectId) return null;
    return (
      allPageProjects.find((p) => p.id === editingProjectId) ?? editingFallback
    );
  }, [allPageProjects, editingFallback, editingProjectId]);

  const galleryProject = useMemo(() => {
    if (!galleryProjectId) return null;
    return (
      allPageProjects.find((p) => p.id === galleryProjectId) ?? galleryFallback
    );
  }, [allPageProjects, galleryFallback, galleryProjectId]);

  const openCreateModal = () => {
    setEditingProjectId(null);
    setEditingFallback(null);
    setModalError(null);
    setUploadStatus(null);
    setCompressionPercent(null);
    setFormModalOpen(true);
  };

  const openEditModal = (project: AdminProject) => {
    setEditingProjectId(project.id);
    setEditingFallback(project);
    setModalError(null);
    setUploadStatus(null);
    setCompressionPercent(null);
    setFormModalOpen(true);
  };

  const handleCancelUpload = () => {
    abortControllerRef.current?.abort();
  };

  const handleSubmitProject = async ({
    values,
    coverFile,
    coverWatermark,
    videoFile,
  }: {
    values: ProjectFormValues;
    coverFile: File | null;
    coverWatermark: boolean;
    videoFile: File | null;
  }) => {
    setModalError(null);
    setUploadStatus('Mempersiapkan penyimpanan proyek...');
    setCompressionPercent(null);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const handleProgress = (status: {
      message: string;
      percent?: number | null;
    }) => {
      setUploadStatus(status.message);
      setCompressionPercent(
        status.percent === undefined ? null : status.percent,
      );
    };

    try {
      if (editingItem) {
        const updated = await updateMutation.mutateAsync({
          id: editingItem.id,
          values,
          coverFile,
          coverWatermark,
          videoFile,
          onProgress: handleProgress,
          signal: controller.signal,
        });
        setEditingFallback(updated);
      } else {
        await createMutation.mutateAsync({
          values,
          coverFile,
          coverWatermark,
          videoFile,
          onProgress: handleProgress,
          signal: controller.signal,
        });
      }

      setFormModalOpen(false);
      setEditingProjectId(null);
      setEditingFallback(null);
      setFeedback({
        variant: 'success',
        message: editingItem
          ? `Proyek "${values.title}" berhasil diperbarui.`
          : `Proyek "${values.title}" berhasil dibuat.`,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setModalError('Proses kompresi atau pengunggahan media dibatalkan.');
      } else {
        setModalError(
          isApiError(err)
            ? err.message
            : err instanceof Error
              ? err.message
              : 'Gagal menyimpan data proyek.',
        );
      }
    } finally {
      abortControllerRef.current = null;
      setUploadStatus(null);
      setCompressionPercent(null);
    }
  };

  const handleDeleteExistingCover = (project: AdminProject) => {
    setModalError(null);
    deleteCoverMutation.mutate(project, {
      onSuccess: (updated) => {
        setEditingFallback(updated);
        setFeedback({
          variant: 'success',
          message: 'Foto sampul proyek berhasil dihapus.',
        });
      },
      onError: (err) => {
        setModalError(
          isApiError(err) ? err.message : 'Gagal menghapus sampul proyek.',
        );
      },
    });
  };

  const handleDeleteExistingVideo = (project: AdminProject) => {
    setModalError(null);
    deleteVideoMutation.mutate(project, {
      onSuccess: (updated) => {
        setEditingFallback(updated);
        setFeedback({
          variant: 'success',
          message: 'Video proyek berhasil dihapus.',
        });
      },
      onError: (err) => {
        setModalError(
          isApiError(err) ? err.message : 'Gagal menghapus video proyek.',
        );
      },
    });
  };

  const handleConfirmDeleteProject = () => {
    if (!deletingProject) return;
    const deletedTitle = deletingProject.title;

    deleteMutation.mutate(deletingProject.id, {
      onSuccess: () => {
        setDeletingProject(null);
        setFeedback({
          variant: 'success',
          message: `Proyek "${deletedTitle}" berhasil dihapus.`,
        });
      },
      onError: (err) => {
        setDeletingProject(null);
        setFeedback({
          variant: 'error',
          message: isApiError(err) ? err.message : 'Gagal menghapus proyek.',
        });
      },
    });
  };

  const nextSortOrder =
    allPageProjects.length > 0
      ? Math.max(...allPageProjects.map((p) => p.sort_order)) + 1
      : 1;

  const isSubmitting = createMutation.isPending || updateMutation.isPending;
  const totalPages = Math.max(1, Math.ceil(meta.total / meta.limit));

  if (isError && isApiError(error) && error.status === 403) {
    return <AccessDeniedView requiredPermission="projects:read" />;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            {pageTitle}
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Kelola katalog proyek acara/pernikahan, sampul (auto &le; 3 MB), 1
            video highlight (auto &le; 5 MB), dan galeri foto per proyek.
          </p>
        </div>

        {canCreate ? (
          <button
            type="button"
            onClick={openCreateModal}
            className={`${buttonPrimaryCls} w-full shrink-0 sm:w-auto`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Proyek</span>
          </button>
        ) : null}
      </header>

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div
          role="group"
          aria-label="Filter status proyek"
          className="flex flex-wrap gap-2"
        >
          {(
            [
              { id: 'all', label: 'Semua' },
              { id: 'published', label: 'Publik' },
              { id: 'draft', label: 'Draf' },
              { id: 'featured', label: 'Pilihan' },
            ] as const
          ).map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setFilter(item.id);
                  setPage(1);
                }}
                aria-pressed={active}
                className={`inline-flex min-h-9 items-center rounded-full border px-3.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-surface text-ink-muted hover:border-border-strong hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {!isLoading && !isError ? (
          <p className="text-xs tabular-nums text-ink-muted">
            Menampilkan {visibleProjects.length} dari {meta.total} proyek
          </p>
        ) : null}
      </div>

      {feedback ? (
        <StatusBanner
          variant={feedback.variant}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      ) : null}

      {isLoading ? (
        <DashboardListSkeleton rows={4} />
      ) : isError ? (
        <div className="space-y-4">
          <StatusBanner
            variant="error"
            message={
              isApiError(error) ? error.message : 'Gagal memuat daftar proyek.'
            }
          />
          <button
            type="button"
            onClick={() => void refetch()}
            className={buttonSecondaryCls}
          >
            Muat Ulang Data
          </button>
        </div>
      ) : visibleProjects.length === 0 ? (
        <DashboardEmptyState
          title={
            filter === 'all'
              ? 'Belum ada proyek'
              : 'Tidak ada proyek pada filter ini'
          }
          description={
            filter === 'all'
              ? 'Buat proyek pertama Anda lalu unggah foto sampul, video highlight (otomatis <= 5 MB), dan galeri foto.'
              : 'Coba pilih filter status lain atau tambahkan proyek baru.'
          }
          action={
            filter === 'all' ? (
              canCreate ? (
                <button
                  type="button"
                  onClick={openCreateModal}
                  className={buttonPrimaryCls}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Tambah Proyek</span>
                </button>
              ) : undefined
            ) : (
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={buttonSecondaryCls}
              >
                Tampilkan Semua Proyek
              </button>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="divide-y divide-border rounded-[var(--radius-md)] border border-border bg-surface">
            {visibleProjects.map((project) => {
              const formattedDate = formatIndonesianDate(project.event_date);

              return (
                <div
                  key={project.id}
                  className="flex flex-col justify-between gap-5 p-4 sm:px-5 sm:py-5 lg:flex-row lg:items-center"
                >
                  <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-border bg-surface-subtle sm:w-44">
                      {project.cover_image_url ? (
                        <Image
                          src={project.cover_image_url}
                          alt={project.title}
                          fill
                          unoptimized
                          sizes="176px"
                          className="object-cover object-center"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center px-2 text-center text-xs text-ink-muted">
                          Tanpa sampul
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-surface-subtle px-2 py-0.5 text-xs font-medium tabular-nums text-ink-muted">
                          Urutan {project.sort_order}
                        </span>
                        <h2 className="text-base font-semibold text-ink">
                          {project.title}
                        </h2>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            project.is_published
                              ? 'bg-success-soft text-success'
                              : 'bg-surface-subtle text-ink-muted'
                          }`}
                        >
                          {project.is_published ? 'Publik' : 'Draf'}
                        </span>
                        {project.is_featured ? (
                          <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent-ink">
                            Pilihan
                          </span>
                        ) : null}
                        {project.video_url ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-medium text-primary-ink">
                            <Film className="h-3 w-3" aria-hidden="true" />
                            <span>Video</span>
                          </span>
                        ) : null}
                      </div>

                      {project.description ? (
                        <p className="line-clamp-2 max-w-2xl text-sm text-ink-muted">
                          {project.description}
                        </p>
                      ) : null}

                      <div className="flex flex-wrap items-center gap-4 text-xs text-ink-muted">
                        {formattedDate ? (
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{formattedDate}</span>
                          </span>
                        ) : null}
                        {project.location ? (
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{project.location}</span>
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="grid w-full shrink-0 grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
                    <button
                      type="button"
                      onClick={() => {
                        setGalleryProjectId(project.id);
                        setGalleryFallback(project);
                      }}
                      className={`${buttonSecondaryCls} col-span-2 sm:col-span-1`}
                    >
                      <Images
                        className="h-4 w-4 text-primary-ink"
                        aria-hidden="true"
                      />
                      <span>Galeri Foto</span>
                    </button>
                    {canUpdate ? (
                      <button
                        type="button"
                        onClick={() => openEditModal(project)}
                        className={buttonSecondaryCls}
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Ubah &amp; Media</span>
                      </button>
                    ) : null}
                    {canDelete ? (
                      <button
                        type="button"
                        onClick={() => setDeletingProject(project)}
                        className={buttonDangerSubtleCls}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Hapus</span>
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>

          {totalPages > 1 ? (
            <div className="flex items-center justify-between border-t border-border pt-4">
              <p className="text-xs tabular-nums text-ink-muted">
                Halaman {meta.page} dari {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={meta.page <= 1}
                  className={buttonSecondaryCls}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Sebelumnya</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={meta.page >= totalPages}
                  className={buttonSecondaryCls}
                >
                  <span>Berikutnya</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : null}
        </div>
      )}

      <ProjectFormModal
        isOpen={formModalOpen}
        onClose={() => {
          setFormModalOpen(false);
          setEditingProjectId(null);
          setEditingFallback(null);
        }}
        editingItem={editingItem}
        defaultSortOrder={nextSortOrder}
        isSubmitting={isSubmitting}
        isDeletingCover={deleteCoverMutation.isPending}
        isDeletingVideo={deleteVideoMutation.isPending}
        uploadStatus={uploadStatus}
        compressionPercent={compressionPercent}
        serverError={modalError}
        onCancelUpload={handleCancelUpload}
        onDeleteExistingCover={handleDeleteExistingCover}
        onDeleteExistingVideo={handleDeleteExistingVideo}
        onSubmitValues={(payload) => void handleSubmitProject(payload)}
      />

      <ProjectGalleryModal
        key={galleryProject?.id ?? 'gallery-closed'}
        project={galleryProject}
        canManageGallery={canUpdate}
        onClose={() => {
          setGalleryProjectId(null);
          setGalleryFallback(null);
        }}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(deletingProject)}
        onClose={() => setDeletingProject(null)}
        onConfirm={handleConfirmDeleteProject}
        title="Hapus Proyek"
        itemName={deletingProject?.title ?? ''}
        isDeleting={deleteMutation.isPending}
      />
    </div>
  );
}

export function ProjectsPage() {
  const { can } = useAdminSession();

  if (!can('projects:read')) {
    return <AccessDeniedView requiredPermission="projects:read" />;
  }

  return (
    <ProjectsPageContent
      canCreate={can('projects:create')}
      canUpdate={can('projects:update')}
      canDelete={can('projects:delete')}
    />
  );
}
