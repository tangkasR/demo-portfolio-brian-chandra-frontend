'use client';

import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import Image from 'next/image';
import { Film, Loader2, Trash2, X } from 'lucide-react';
import { Modal } from '@/components/Modal';
import { StatusBanner } from '@/components/StatusFeedback';
import {
  projectFormSchema,
  slugifyTitle,
  type AdminProject,
  type ProjectFormValues,
} from '@/modules/dashboard/projects/projects.schema';
import {
  buttonPrimaryCls,
  buttonSecondaryCls,
  errorCls,
  helperTextCls,
  inputCls,
  labelCls,
  numberInputCls,
  textareaCls,
} from '@/utils/form-styles';
import { validateImageFile } from '@/utils/image-validation';
import {
  formatFileSize,
  needsVideoCompression,
  validateVideoFile,
} from '@/utils/media-processor';

interface ProjectFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingItem: AdminProject | null;
  defaultSortOrder: number;
  isSubmitting: boolean;
  isDeletingCover: boolean;
  isDeletingVideo: boolean;
  uploadStatus: string | null;
  compressionPercent: number | null;
  serverError: string | null;
  onCancelUpload: () => void;
  onDeleteExistingCover: (project: AdminProject) => void;
  onDeleteExistingVideo: (project: AdminProject) => void;
  onSubmitValues: (input: {
    values: ProjectFormValues;
    coverFile: File | null;
    coverWatermark: boolean;
    videoFile: File | null;
  }) => void;
}

function ProjectFormBody({
  editingItem,
  defaultSortOrder,
  isSubmitting,
  isDeletingCover,
  isDeletingVideo,
  uploadStatus,
  compressionPercent,
  serverError,
  onClose,
  onCancelUpload,
  onDeleteExistingCover,
  onDeleteExistingVideo,
  onSubmitValues,
}: Omit<ProjectFormModalProps, 'isOpen'>) {
  const [title, setTitle] = useState(editingItem?.title ?? '');
  const [slug, setSlug] = useState(editingItem?.slug ?? '');
  const [slugEditedManually, setSlugEditedManually] = useState(
    Boolean(editingItem),
  );
  const [description, setDescription] = useState(editingItem?.description ?? '');
  const [eventDate, setEventDate] = useState(
    editingItem?.event_date ? editingItem.event_date.slice(0, 10) : '',
  );
  const [location, setLocation] = useState(editingItem?.location ?? '');
  const [sortOrder, setSortOrder] = useState(
    String(editingItem?.sort_order ?? defaultSortOrder),
  );
  const [isPublished, setIsPublished] = useState(
    editingItem?.is_published ?? true,
  );
  const [isFeatured, setIsFeatured] = useState(
    editingItem?.is_featured ?? false,
  );

  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null);
  const [coverWatermark, setCoverWatermark] = useState(
    editingItem?.cover_has_watermark ?? true,
  );
  const [coverError, setCoverError] = useState<string | null>(null);

  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [videoError, setVideoError] = useState<string | null>(null);

  const [errors, setErrors] = useState<
    Partial<Record<keyof ProjectFormValues, string>>
  >({});

  useEffect(() => {
    return () => {
      if (coverPreviewUrl) URL.revokeObjectURL(coverPreviewUrl);
    };
  }, [coverPreviewUrl]);

  useEffect(() => {
    return () => {
      if (videoPreviewUrl) URL.revokeObjectURL(videoPreviewUrl);
    };
  }, [videoPreviewUrl]);

  const handleTitleChange = (nextTitle: string) => {
    setTitle(nextTitle);
    if (!slugEditedManually) {
      setSlug(slugifyTitle(nextTitle));
    }
    if (errors.title) setErrors((p) => ({ ...p, title: undefined }));
  };

  const handleCoverSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = '';
    if (!file) return;

    const err = validateImageFile(file);
    if (err) {
      setCoverError(err);
      setCoverFile(null);
      setCoverPreviewUrl(null);
      return;
    }

    setCoverError(null);
    setCoverFile(file);
    setCoverPreviewUrl(URL.createObjectURL(file));
  };

  const handleVideoSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = '';
    if (!file) return;

    const err = validateVideoFile(file);
    if (err) {
      setVideoError(err);
      setVideoFile(null);
      setVideoPreviewUrl(null);
      return;
    }

    setVideoError(null);
    setVideoFile(file);
    setVideoPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsed = projectFormSchema.safeParse({
      title,
      slug,
      description,
      event_date: eventDate,
      location,
      sort_order: sortOrder,
      is_published: isPublished,
      is_featured: isFeatured,
    });

    if (!parsed.success) {
      const nextErrors: Partial<Record<keyof ProjectFormValues, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ProjectFormValues | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onSubmitValues({
      values: parsed.data,
      coverFile,
      coverWatermark,
      videoFile,
    });
  };

  const activeCoverUrl = coverPreviewUrl || editingItem?.cover_image_url || null;
  const activeVideoUrl = videoPreviewUrl || editingItem?.video_url || null;
  const activeVideoMime =
    videoFile?.type || editingItem?.video_mime_type || undefined;
  const mediaBusy = isSubmitting || isDeletingCover || isDeletingVideo;
  const canToggleCoverWatermark =
    !editingItem || !editingItem.cover_image_url || Boolean(coverFile);

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {serverError ? <StatusBanner variant="error" message={serverError} /> : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="project-title" className={labelCls}>
            Judul Proyek *
          </label>
          <input
            id="project-title"
            type="text"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            disabled={mediaBusy}
            placeholder="Contoh: Pernikahan Rina & Dimas"
            className={inputCls}
          />
          {errors.title ? <p className={errorCls}>{errors.title}</p> : null}
        </div>

        <div>
          <label htmlFor="project-slug" className={labelCls}>
            Slug URL (Opsional)
          </label>
          <input
            id="project-slug"
            type="text"
            value={slug}
            onChange={(e) => {
              setSlugEditedManually(true);
              setSlug(e.target.value);
              if (errors.slug) setErrors((p) => ({ ...p, slug: undefined }));
            }}
            disabled={mediaBusy}
            placeholder="otomatis-dari-judul-jika-kosong"
            className={inputCls}
          />
          {errors.slug ? <p className={errorCls}>{errors.slug}</p> : null}
        </div>
      </div>

      <div>
        <label htmlFor="project-description" className={labelCls}>
          Deskripsi Proyek
        </label>
        <textarea
          id="project-description"
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            if (errors.description) {
              setErrors((p) => ({ ...p, description: undefined }));
            }
          }}
          disabled={mediaBusy}
          placeholder="Ceritakan suasana acara, konsep pencahayaan, atau detail liputan..."
          className={textareaCls}
        />
        {errors.description ? (
          <p className={errorCls}>{errors.description}</p>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="project-event-date" className={labelCls}>
            Tanggal Acara
          </label>
          <input
            id="project-event-date"
            type="date"
            value={eventDate}
            onChange={(e) => {
              setEventDate(e.target.value);
              if (errors.event_date) {
                setErrors((p) => ({ ...p, event_date: undefined }));
              }
            }}
            disabled={mediaBusy}
            className={inputCls}
          />
          {errors.event_date ? (
            <p className={errorCls}>{errors.event_date}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="project-location" className={labelCls}>
            Lokasi
          </label>
          <input
            id="project-location"
            type="text"
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              if (errors.location) {
                setErrors((p) => ({ ...p, location: undefined }));
              }
            }}
            disabled={mediaBusy}
            placeholder="Contoh: Yogyakarta"
            className={inputCls}
          />
          {errors.location ? <p className={errorCls}>{errors.location}</p> : null}
        </div>

        <div>
          <label htmlFor="project-sort-order" className={labelCls}>
            Urutan Tampil
          </label>
          <input
            id="project-sort-order"
            type="number"
            min={0}
            step={1}
            value={sortOrder}
            onChange={(e) => {
              setSortOrder(e.target.value);
              if (errors.sort_order) {
                setErrors((p) => ({ ...p, sort_order: undefined }));
              }
            }}
            disabled={mediaBusy}
            className={numberInputCls}
          />
          {errors.sort_order ? (
            <p className={errorCls}>{errors.sort_order}</p>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] border border-border bg-surface-subtle/60 px-3.5 py-2.5 text-sm text-ink">
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
            disabled={mediaBusy}
            className="h-4 w-4 accent-primary"
          />
          <span>Terbitkan ke daftar publik (is_published)</span>
        </label>

        <label className="flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] border border-border bg-surface-subtle/60 px-3.5 py-2.5 text-sm text-ink">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            disabled={mediaBusy}
            className="h-4 w-4 accent-primary"
          />
          <span>Tandai sebagai Proyek Pilihan (is_featured)</span>
        </label>
      </div>

      <div className="grid grid-cols-1 gap-5 border-t border-border pt-5 sm:grid-cols-2">
        <div className="space-y-3 rounded-[var(--radius-sm)] border border-border bg-surface-subtle/40 p-4">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="project-cover-input" className={labelCls}>
              Sampul Proyek (auto &le; 3 MB)
            </label>
            {coverFile ? (
              <button
                type="button"
                onClick={() => {
                  setCoverFile(null);
                  setCoverPreviewUrl(null);
                  setCoverError(null);
                }}
                disabled={mediaBusy}
                className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink disabled:opacity-50"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Batalkan Pilihan</span>
              </button>
            ) : editingItem?.cover_image_url ? (
              <button
                type="button"
                onClick={() => onDeleteExistingCover(editingItem)}
                disabled={mediaBusy}
                className="inline-flex items-center gap-1 text-xs font-medium text-danger hover:underline disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isDeletingCover ? 'Menghapus...' : 'Hapus Sampul'}</span>
              </button>
            ) : null}
          </div>

          {activeCoverUrl ? (
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-sm)] border border-border bg-surface">
              <Image
                src={activeCoverUrl}
                alt={title || 'Pratinjau sampul proyek'}
                fill
                unoptimized
                sizes="(min-width: 640px) 320px, 90vw"
                className="object-cover object-center"
              />
            </div>
          ) : (
            <div className="flex aspect-[16/10] items-center justify-center rounded-[var(--radius-sm)] border border-dashed border-border-strong bg-surface text-xs text-ink-muted">
              Belum ada sampul dipilih
            </div>
          )}

          <input
            id="project-cover-input"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleCoverSelect}
            disabled={mediaBusy}
            className="block w-full cursor-pointer text-xs text-ink-muted file:mr-3 file:cursor-pointer file:rounded-[var(--radius-sm)] file:border file:border-border-strong file:bg-surface file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-ink"
          />

          <p className={helperTextCls}>
            {coverFile
              ? `Terpilih: ${coverFile.name} (${formatFileSize(coverFile.size)})`
              : 'Mendukung JPG, PNG, WebP (maks. 40 MB mentah, otomatis dikompresi <= 3 MB).'}
          </p>

          <label
            className={`flex items-center gap-2 text-xs ${
              canToggleCoverWatermark
                ? 'cursor-pointer text-ink-muted'
                : 'cursor-not-allowed text-ink-muted/65'
            }`}
          >
            <input
              type="checkbox"
              checked={coverWatermark}
              onChange={(e) => setCoverWatermark(e.target.checked)}
              disabled={mediaBusy || !canToggleCoverWatermark}
              className="h-3.5 w-3.5 accent-primary"
            />
            <span>Terapkan watermark halus (&copy; Brian Chandra)</span>
          </label>
          {!canToggleCoverWatermark ? (
            <p className={helperTextCls}>
              Pilih foto sampul baru bila ingin mengubah watermark pada gambar
              sampul.
            </p>
          ) : null}

          {coverError ? <p className={errorCls}>{coverError}</p> : null}
        </div>

        <div className="space-y-3 rounded-[var(--radius-sm)] border border-border bg-surface-subtle/40 p-4">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="project-video-input" className={labelCls}>
              Video Highlight (auto &le; 5 MB)
            </label>
            {videoFile ? (
              <button
                type="button"
                onClick={() => {
                  setVideoFile(null);
                  setVideoPreviewUrl(null);
                  setVideoError(null);
                }}
                disabled={mediaBusy}
                className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink disabled:opacity-50"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Batalkan Pilihan</span>
              </button>
            ) : editingItem?.video_url ? (
              <button
                type="button"
                onClick={() => onDeleteExistingVideo(editingItem)}
                disabled={mediaBusy}
                className="inline-flex items-center gap-1 text-xs font-medium text-danger hover:underline disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isDeletingVideo ? 'Menghapus...' : 'Hapus Video'}</span>
              </button>
            ) : null}
          </div>

          {activeVideoUrl ? (
            <div className="overflow-hidden rounded-[var(--radius-sm)] border border-border bg-[#0b111e]">
              <video
                key={activeVideoUrl}
                controls
                playsInline
                preload="metadata"
                className="aspect-video w-full object-contain"
              >
                <source src={activeVideoUrl} type={activeVideoMime} />
                Peramban tidak mendukung pratinjau video ini.
              </video>
            </div>
          ) : (
            <div className="flex aspect-video flex-col items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border border-dashed border-border-strong bg-surface text-xs text-ink-muted">
              <Film className="h-5 w-5" aria-hidden="true" />
              <span>Maks. 1 video (MP4 / WebM / MOV)</span>
            </div>
          )}

          <input
            id="project-video-input"
            type="file"
            accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
            onChange={handleVideoSelect}
            disabled={mediaBusy}
            className="block w-full cursor-pointer text-xs text-ink-muted file:mr-3 file:cursor-pointer file:rounded-[var(--radius-sm)] file:border file:border-border-strong file:bg-surface file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-ink"
          />

          <p className={helperTextCls}>
            {videoFile
              ? needsVideoCompression(videoFile)
                ? `Terpilih: ${videoFile.name} (${formatFileSize(videoFile.size)}) — melebihi 5 MB, akan dikompresi otomatis ke MP4 <= 5 MB saat disimpan.`
                : `Terpilih: ${videoFile.name} (${formatFileSize(videoFile.size)}) — siap diunggah langsung via presigned URL.`
              : 'Mendukung MP4, WebM, MOV hingga 500 MB. Video > 5 MB otomatis dikompresi di browser menjadi <= 5 MB (file besar > 100 MB membutuhkan waktu proses lebih lama).'}
          </p>
          {videoError ? <p className={errorCls}>{videoError}</p> : null}
        </div>
      </div>

      {isSubmitting && uploadStatus ? (
        <div
          role="status"
          aria-live="polite"
          className="space-y-2.5 rounded-[var(--radius-sm)] border border-primary/30 bg-primary-soft/45 p-3.5 text-xs text-ink"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-medium">
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-primary-ink" aria-hidden="true" />
              <span>{uploadStatus}</span>
            </div>
            <button
              type="button"
              onClick={onCancelUpload}
              className="shrink-0 rounded-[var(--radius-sm)] border border-border bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-muted transition-colors hover:text-ink"
            >
              Batalkan Proses
            </button>
          </div>
          {compressionPercent !== null ? (
            <progress
              value={compressionPercent}
              max={100}
              aria-label="Progres kompresi video"
              className="h-2 w-full overflow-hidden rounded-full accent-primary"
            />
          ) : null}
        </div>
      ) : null}

      <div className="flex justify-end gap-3 border-t border-border pt-4">
        <button
          type="button"
          onClick={onClose}
          disabled={mediaBusy}
          className={buttonSecondaryCls}
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={mediaBusy}
          className={buttonPrimaryCls}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Memproses...</span>
            </>
          ) : editingItem ? (
            <span>Simpan Perubahan</span>
          ) : (
            <span>Buat Proyek</span>
          )}
        </button>
      </div>
    </form>
  );
}

export function ProjectFormModal({
  isOpen,
  onClose,
  editingItem,
  defaultSortOrder,
  isSubmitting,
  isDeletingCover,
  isDeletingVideo,
  uploadStatus,
  compressionPercent,
  serverError,
  onCancelUpload,
  onDeleteExistingCover,
  onDeleteExistingVideo,
  onSubmitValues,
}: ProjectFormModalProps) {
  const modalBusy = isSubmitting || isDeletingCover || isDeletingVideo;

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!modalBusy) onClose();
      }}
      title={editingItem ? 'Ubah Proyek & Media Utama' : 'Tambah Proyek Baru'}
      description="Kelola detail proyek, sampul (auto <= 3 MB), dan maksimal 1 video highlight (auto <= 5 MB)."
      size="lg"
      closeOnBackdrop={!modalBusy}
      closeOnEscape={!modalBusy}
    >
      <ProjectFormBody
        key={editingItem?.id ?? `new-${defaultSortOrder}`}
        editingItem={editingItem}
        defaultSortOrder={defaultSortOrder}
        isSubmitting={isSubmitting}
        isDeletingCover={isDeletingCover}
        isDeletingVideo={isDeletingVideo}
        uploadStatus={uploadStatus}
        compressionPercent={compressionPercent}
        serverError={serverError}
        onClose={onClose}
        onCancelUpload={onCancelUpload}
        onDeleteExistingCover={onDeleteExistingCover}
        onDeleteExistingVideo={onDeleteExistingVideo}
        onSubmitValues={onSubmitValues}
      />
    </Modal>
  );
}
