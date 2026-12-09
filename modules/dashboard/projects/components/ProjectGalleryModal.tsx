'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import Image from 'next/image';
import { ArrowDown, ArrowUp, Loader2, Save, Trash2, Upload } from 'lucide-react';
import { Modal } from '@/components/Modal';
import {
  ConfirmDeleteModal,
  DashboardEmptyState,
  DashboardListSkeleton,
  StatusBanner,
} from '@/components/StatusFeedback';
import { isApiError } from '@/lib/api-client';
import {
  useDeleteProjectGalleryImageMutation,
  useProjectImagesQuery,
  useUpdateProjectGalleryImageMutation,
  useUploadProjectGalleryImagesMutation,
} from '@/modules/dashboard/projects/projects.hooks';
import {
  projectImageEditSchema,
  type AdminProject,
  type AdminProjectImage,
} from '@/modules/dashboard/projects/projects.schema';
import {
  buttonPrimaryCls,
  buttonSecondaryCls,
  errorCls,
  inputCls,
  numberInputCls,
} from '@/utils/form-styles';
import { validateImageFile } from '@/utils/image-validation';

function GalleryImageCard({
  projectId,
  image,
  canManageGallery,
  canMoveUp,
  canMoveDown,
  isReordering,
  onMove,
  onSuccess,
  onError,
  onRequestDelete,
}: {
  projectId: string;
  image: AdminProjectImage;
  canManageGallery: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  isReordering: boolean;
  onMove: (direction: 'up' | 'down') => void;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
  onRequestDelete: (image: AdminProjectImage) => void;
}) {
  const updateMutation = useUpdateProjectGalleryImageMutation();
  const [caption, setCaption] = useState(image.caption ?? '');
  const [sortOrder, setSortOrder] = useState(String(image.sort_order));
  const [fieldError, setFieldError] = useState<string | null>(null);

  const normalizedSort = Number(sortOrder);
  const hasChanges =
    caption.trim() !== (image.caption ?? '').trim() ||
    (Number.isInteger(normalizedSort) && normalizedSort !== image.sort_order);

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsed = projectImageEditSchema.safeParse({
      caption,
      sort_order: sortOrder,
    });

    if (!parsed.success) {
      setFieldError(
        parsed.error.issues[0]?.message || 'Isian foto belum valid.',
      );
      return;
    }

    setFieldError(null);
    updateMutation.mutate(
      { projectId, imageId: image.id, values: parsed.data },
      {
        onSuccess: () => onSuccess('Keterangan dan urutan foto diperbarui.'),
        onError: (err) =>
          onError(
            isApiError(err) ? err.message : 'Gagal memperbarui foto galeri.',
          ),
      },
    );
  };

  const busy = updateMutation.isPending || isReordering;

  return (
    <div className="flex flex-col justify-between overflow-hidden rounded-[var(--radius-md)] border border-border bg-surface">
      <div className="relative aspect-[4/3] w-full bg-surface-subtle">
        {image.image_url ? (
          <Image
            src={image.image_url}
            alt={image.caption || `Foto galeri urutan ${image.sort_order}`}
            fill
            unoptimized
            sizes="(min-width: 768px) 220px, 90vw"
            className="object-cover object-center"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-ink-muted">
            Pratinjau tidak tersedia
          </div>
        )}
        {image.has_watermark ? (
          <span className="absolute top-2 right-2 rounded-full bg-[#0b111e]/75 px-2 py-0.5 text-[11px] font-medium text-[#f8fafc]">
            Watermark
          </span>
        ) : null}
        {canManageGallery ? (
          <div className="absolute top-2 left-2 flex items-center gap-1">
            <button
              type="button"
              disabled={!canMoveUp || busy}
              onClick={() => onMove('up')}
              aria-label="Geser foto ke posisi lebih awal"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#0b111e]/75 text-[#f8fafc] transition-opacity hover:bg-[#0b111e] disabled:opacity-35"
            >
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled={!canMoveDown || busy}
              onClick={() => onMove('down')}
              aria-label="Geser foto ke posisi berikutnya"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#0b111e]/75 text-[#f8fafc] transition-opacity hover:bg-[#0b111e] disabled:opacity-35"
            >
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>

      {canManageGallery ? (
        <form onSubmit={handleSave} className="space-y-3 p-3.5 sm:p-4">
          <div className="min-w-0">
            <label
              htmlFor={`caption-${image.id}`}
              className="mb-1 block text-[11px] font-medium text-ink-muted"
            >
              Keterangan (Caption)
            </label>
            <input
              id={`caption-${image.id}`}
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              disabled={busy}
              placeholder="Keterangan singkat foto..."
              className={`${inputCls} min-h-10 py-2 text-xs`}
            />
          </div>

          <div className="flex items-end gap-2">
            <div className="w-20 shrink-0">
              <label
                htmlFor={`order-${image.id}`}
                className="mb-1 block text-[11px] font-medium text-ink-muted"
              >
                Urutan
              </label>
              <input
                id={`order-${image.id}`}
                type="number"
                min={0}
                step={1}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                disabled={busy}
                className={`${numberInputCls} min-h-10 py-2 text-xs`}
              />
            </div>

            <button
              type="submit"
              disabled={busy || !hasChanges}
              className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-[var(--radius-sm)] bg-primary px-3 py-2 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{updateMutation.isPending ? 'Simpan...' : 'Simpan'}</span>
            </button>

            <button
              type="button"
              onClick={() => onRequestDelete(image)}
              disabled={busy}
              aria-label={`Hapus foto urutan ${image.sort_order}`}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-danger/35 bg-danger-soft text-danger transition-colors hover:bg-danger/15 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {fieldError ? <p className={errorCls}>{fieldError}</p> : null}
        </form>
      ) : (
        <div className="space-y-1 p-3.5 sm:p-4">
          <p className="text-[11px] font-medium tabular-nums text-ink-muted">
            Urutan #{image.sort_order}
          </p>
          <p className="text-xs text-ink">
            {image.caption || 'Tanpa keterangan foto'}
          </p>
        </div>
      )}
    </div>
  );
}

interface ProjectGalleryModalProps {
  project: AdminProject | null;
  canManageGallery?: boolean;
  onClose: () => void;
}

export function ProjectGalleryModal({
  project,
  canManageGallery = true,
  onClose,
}: ProjectGalleryModalProps) {
  const projectId = project?.id ?? null;
  const { data: images = [], isLoading, isError, error, refetch } =
    useProjectImagesQuery(projectId);
  const uploadMutation = useUploadProjectGalleryImagesMutation();
  const updateImageMutation = useUpdateProjectGalleryImageMutation();
  const deleteMutation = useDeleteProjectGalleryImageMutation();

  const [applyWatermark, setApplyWatermark] = useState(true);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [isReordering, setIsReordering] = useState(false);
  const [deletingImage, setDeletingImage] = useState<AdminProjectImage | null>(
    null,
  );
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error' | 'warning';
    message: string;
  } | null>(null);

  const handleMultiFileUpload = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    if (!project) return;
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (files.length === 0) return;

    const validFiles: File[] = [];
    const rejectedNames: string[] = [];

    for (const file of files) {
      const err = validateImageFile(file);
      if (err) {
        rejectedNames.push(`${file.name} (${err})`);
      } else {
        validFiles.push(file);
      }
    }

    if (validFiles.length === 0) {
      setFeedback({
        variant: 'error',
        message: rejectedNames.join(' '),
      });
      return;
    }

    const baseOrder =
      images.length > 0
        ? Math.max(...images.map((img) => img.sort_order)) + 1
        : 1;

    setUploadProgress(`Mempersiapkan ${validFiles.length} foto galeri...`);

    try {
      const result = await uploadMutation.mutateAsync({
        projectId: project.id,
        files: validFiles,
        applyWatermark,
        baseSortOrder: baseOrder,
        onProgress: (statusText) => {
          setUploadProgress(statusText);
        },
      });

      const uploadedCount = result.uploaded.length;
      const combinedIssues = [...rejectedNames, ...result.failed];

      if (combinedIssues.length > 0) {
        setFeedback({
          variant: uploadedCount > 0 ? 'warning' : 'error',
          message: `${uploadedCount} foto berhasil ditambahkan. Kendala: ${combinedIssues.join('; ')}`,
        });
      } else {
        setFeedback({
          variant: 'success',
          message: `${uploadedCount} foto berhasil dioptimalkan dan ditambahkan ke galeri.`,
        });
      }
    } catch (err) {
      setFeedback({
        variant: 'error',
        message: isApiError(err)
          ? err.message
          : 'Gagal mengunggah foto ke galeri proyek.',
      });
    } finally {
      setUploadProgress(null);
    }
  };

  const handleMoveImage = async (index: number, direction: 'up' | 'down') => {
    if (!project) return;
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= images.length) return;

    const current = images[index];
    const target = images[targetIndex];
    const currentOrder =
      current.sort_order === target.sort_order ? index + 1 : current.sort_order;
    const targetOrder =
      current.sort_order === target.sort_order
        ? targetIndex + 1
        : target.sort_order;

    setIsReordering(true);
    try {
      await Promise.all([
        updateImageMutation.mutateAsync({
          projectId: project.id,
          imageId: current.id,
          values: {
            caption: current.caption ?? '',
            sort_order: targetOrder,
          },
        }),
        updateImageMutation.mutateAsync({
          projectId: project.id,
          imageId: target.id,
          values: {
            caption: target.caption ?? '',
            sort_order: currentOrder,
          },
        }),
      ]);
      setFeedback({
        variant: 'success',
        message: 'Urutan foto galeri berhasil diperbarui.',
      });
    } catch (err) {
      setFeedback({
        variant: 'error',
        message: isApiError(err)
          ? err.message
          : 'Gagal memindahkan urutan foto galeri.',
      });
    } finally {
      setIsReordering(false);
    }
  };

  const handleConfirmDeleteImage = () => {
    if (!project || !deletingImage) return;

    deleteMutation.mutate(
      { projectId: project.id, imageId: deletingImage.id },
      {
        onSuccess: () => {
          setDeletingImage(null);
          setFeedback({
            variant: 'success',
            message: 'Foto galeri berhasil dihapus.',
          });
        },
        onError: (err) => {
          setDeletingImage(null);
          setFeedback({
            variant: 'error',
            message: isApiError(err) ? err.message : 'Gagal menghapus foto.',
          });
        },
      },
    );
  };

  return (
    <>
      <Modal
        isOpen={Boolean(project)}
        onClose={() => {
          if (!uploadProgress) onClose();
        }}
        title={`Galeri Foto — ${project?.title ?? ''}`}
        description="Unggah beberapa foto sekaligus dengan optimasi ukuran web & watermark halus opsional, lalu atur keterangan dan urutannya."
        size="lg"
        closeOnBackdrop={!uploadProgress}
        closeOnEscape={!uploadProgress}
        footer={
          <button
            type="button"
            onClick={onClose}
            disabled={Boolean(uploadProgress)}
            className={buttonSecondaryCls}
          >
            Tutup Galeri
          </button>
        }
      >
        <div className="space-y-5">
          {feedback ? (
            <StatusBanner
              variant={feedback.variant}
              message={feedback.message}
              onDismiss={() => setFeedback(null)}
            />
          ) : null}

          {canManageGallery ? (
            <div className="space-y-3 rounded-[var(--radius-md)] border border-border bg-surface-subtle/55 p-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
                  <input
                    type="checkbox"
                    checked={applyWatermark}
                    onChange={(e) => setApplyWatermark(e.target.checked)}
                    disabled={Boolean(uploadProgress)}
                    className="h-4 w-4 accent-primary"
                  />
                  <span>Terapkan watermark halus (&copy; Brian Chandra)</span>
                </label>

                <label
                  htmlFor="gallery-multi-upload"
                  className={`${buttonPrimaryCls} w-full cursor-pointer sm:w-auto ${
                    uploadProgress ? 'pointer-events-none opacity-60' : ''
                  }`}
                >
                  {uploadProgress ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>{uploadProgress}</span>
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" aria-hidden="true" />
                      <span>Pilih &amp; Unggah Banyak Foto</span>
                    </>
                  )}
                </label>
                <input
                  id="gallery-multi-upload"
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => void handleMultiFileUpload(e)}
                  disabled={Boolean(uploadProgress)}
                  className="sr-only"
                />
              </div>
              <p className="text-xs text-ink-muted">
                Mendukung JPG, PNG, dan WebP hingga 40 MB per berkas. Gambar
                otomatis dioptimalkan maksimal 1920px dan &le; 3 MB sebelum
                diunggah via presigned URL (maks. 20 foto per unggahan).
              </p>
            </div>
          ) : null}

          {isLoading ? (
            <DashboardListSkeleton rows={3} />
          ) : isError ? (
            <div className="space-y-3">
              <StatusBanner
                variant="error"
                message={
                  isApiError(error)
                    ? error.message
                    : 'Gagal memuat foto galeri proyek.'
                }
              />
              <button
                type="button"
                onClick={() => void refetch()}
                className={buttonSecondaryCls}
              >
                Muat Ulang Galeri
              </button>
            </div>
          ) : images.length === 0 ? (
            <DashboardEmptyState
              title="Galeri masih kosong"
              description="Unggah satu atau beberapa foto dokumentasi untuk ditampilkan pada portofolio klien."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {images.map((img, idx) => (
                <GalleryImageCard
                  key={`${img.id}-${img.caption ?? ''}-${img.sort_order}`}
                  projectId={project?.id ?? ''}
                  image={img}
                  canManageGallery={canManageGallery}
                  canMoveUp={idx > 0}
                  canMoveDown={idx < images.length - 1}
                  isReordering={isReordering}
                  onMove={(dir) => void handleMoveImage(idx, dir)}
                  onSuccess={(msg) =>
                    setFeedback({ variant: 'success', message: msg })
                  }
                  onError={(msg) =>
                    setFeedback({ variant: 'error', message: msg })
                  }
                  onRequestDelete={(target) => setDeletingImage(target)}
                />
              ))}
            </div>
          )}
        </div>
      </Modal>

      <ConfirmDeleteModal
        isOpen={Boolean(deletingImage)}
        onClose={() => setDeletingImage(null)}
        onConfirm={handleConfirmDeleteImage}
        title="Hapus Foto Galeri"
        itemName={
          deletingImage?.caption ||
          `Foto urutan ${deletingImage?.sort_order ?? 1}`
        }
        isDeleting={deleteMutation.isPending}
      />
    </>
  );
}
