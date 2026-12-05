'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import {
  ConfirmDeleteModal,
  DashboardEmptyState,
  DashboardListSkeleton,
  StatusBanner,
} from '@/components/StatusFeedback';
import { isApiError } from '@/lib/api-client';
import { GearFormModal } from '@/modules/dashboard/gears/components/GearFormModal';
import {
  useAdminGearsQuery,
  useCreateGearMutation,
  useDeleteGearMutation,
  useUpdateGearMutation,
  useUploadGearImageMutation,
} from '@/modules/dashboard/gears/gears.hooks';
import type {
  AdminGear,
  GearFormValues,
} from '@/modules/dashboard/gears/gears.schema';
import {
  buttonDangerSubtleCls,
  buttonPrimaryCls,
  buttonSecondaryCls,
} from '@/utils/form-styles';

export function GearsPage() {
  const { data: gears = [], isLoading, isError, error, refetch } =
    useAdminGearsQuery();
  const createMutation = useCreateGearMutation();
  const updateMutation = useUpdateGearMutation();
  const uploadMutation = useUploadGearImageMutation();
  const deleteMutation = useDeleteGearMutation();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AdminGear | null>(null);
  const [deletingItem, setDeletingItem] = useState<AdminGear | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error' | 'warning';
    message: string;
  } | null>(null);

  const openCreateModal = () => {
    setEditingItem(null);
    setModalError(null);
    setModalOpen(true);
  };

  const openEditModal = (item: AdminGear) => {
    setEditingItem(item);
    setModalError(null);
    setModalOpen(true);
  };

  const handleSubmitForm = async ({
    values,
    imageFile,
  }: {
    values: GearFormValues;
    imageFile: File | null;
  }) => {
    setModalError(null);

    try {
      const savedGear = editingItem
        ? await updateMutation.mutateAsync({ id: editingItem.id, values })
        : await createMutation.mutateAsync(values);

      if (imageFile) {
        try {
          await uploadMutation.mutateAsync({ id: savedGear.id, file: imageFile });
        } catch (uploadErr) {
          setModalOpen(false);
          setEditingItem(null);
          setFeedback({
            variant: 'warning',
            message: `Perangkat "${savedGear.title}" tersimpan, namun foto gagal diunggah: ${
              isApiError(uploadErr)
                ? uploadErr.message
                : 'terjadi kendala saat mengunggah gambar.'
            }`,
          });
          return;
        }
      }

      setModalOpen(false);
      setEditingItem(null);
      setFeedback({
        variant: 'success',
        message: editingItem
          ? `Perangkat "${values.title}" berhasil diperbarui.`
          : `Perangkat "${values.title}" berhasil ditambahkan.`,
      });
    } catch (err) {
      setModalError(
        isApiError(err) ? err.message : 'Gagal menyimpan data perangkat.',
      );
    }
  };

  const handleConfirmDelete = () => {
    if (!deletingItem) return;

    const deletedTitle = deletingItem.title;
    deleteMutation.mutate(deletingItem.id, {
      onSuccess: () => {
        setDeletingItem(null);
        setFeedback({
          variant: 'success',
          message: `Perangkat "${deletedTitle}" berhasil dihapus.`,
        });
      },
      onError: (err) => {
        setDeletingItem(null);
        setFeedback({
          variant: 'error',
          message: isApiError(err) ? err.message : 'Gagal menghapus perangkat.',
        });
      },
    });
  };

  const nextSortOrder =
    gears.length > 0 ? Math.max(...gears.map((g) => g.sort_order)) + 1 : 1;

  const isSubmitting =
    createMutation.isPending ||
    updateMutation.isPending ||
    uploadMutation.isPending;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Perangkat Produksi
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Kelola kamera, lensa, dan perlengkapan produksi beserta foto
            pratinjau.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className={`${buttonPrimaryCls} w-full shrink-0 sm:w-auto`}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah Perangkat</span>
        </button>
      </header>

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
              isApiError(error)
                ? error.message
                : 'Gagal memuat daftar perangkat.'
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
      ) : gears.length === 0 ? (
        <DashboardEmptyState
          title="Belum ada perangkat"
          description="Tambahkan kamera atau lensa utama yang digunakan studio untuk dipajang pada Section 4."
          action={
            <button
              type="button"
              onClick={openCreateModal}
              className={buttonPrimaryCls}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Tambah Perangkat</span>
            </button>
          }
        />
      ) : (
        <div className="divide-y divide-border rounded-[var(--radius-md)] border border-border bg-surface">
          {gears.map((gear) => (
            <div
              key={gear.id}
              className="flex flex-col justify-between gap-4 p-4 sm:px-5 sm:py-4 md:flex-row md:items-center"
            >
              <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-border bg-surface-subtle sm:w-40">
                  {gear.image_url ? (
                    <Image
                      src={gear.image_url}
                      alt={gear.title}
                      fill
                      unoptimized
                      sizes="160px"
                      className="object-cover object-center"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center px-2 text-center text-xs text-ink-muted">
                      Tanpa foto
                    </div>
                  )}
                </div>

                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded bg-surface-subtle px-2 py-0.5 text-xs font-medium tabular-nums text-ink-muted">
                      Urutan {gear.sort_order}
                    </span>
                    <h2 className="text-base font-semibold text-ink">
                      {gear.title}
                    </h2>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        gear.is_active
                          ? 'bg-success-soft text-success'
                          : 'bg-surface-subtle text-ink-muted'
                      }`}
                    >
                      {gear.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>
                  {gear.description ? (
                    <p className="max-w-xl text-sm text-ink-muted">
                      {gear.description}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="grid w-full shrink-0 grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center">
                <button
                  type="button"
                  onClick={() => openEditModal(gear)}
                  className={buttonSecondaryCls}
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ubah / Foto</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeletingItem(gear)}
                  className={buttonDangerSubtleCls}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hapus</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <GearFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editingItem={editingItem}
        defaultSortOrder={nextSortOrder}
        isSubmitting={isSubmitting}
        serverError={modalError}
        onSubmitValues={(payload) => void handleSubmitForm(payload)}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
        title="Hapus Perangkat"
        itemName={deletingItem?.title ?? ''}
        isDeleting={deleteMutation.isPending}
      />
    </div>
  );
}
