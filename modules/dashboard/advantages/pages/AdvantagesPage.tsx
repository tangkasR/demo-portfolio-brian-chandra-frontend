'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react';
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
import {
  useAdminAdvantagesQuery,
  useCreateAdvantageMutation,
  useDeleteAdvantageMutation,
  useReorderAdvantagesMutation,
  useUpdateAdvantageMutation,
} from '@/modules/dashboard/advantages/advantages.hooks';
import type {
  AdminAdvantage,
  AdvantageFormValues,
} from '@/modules/dashboard/advantages/advantages.schema';
import { AdvantageFormModal } from '@/modules/dashboard/advantages/components/AdvantageFormModal';
import {
  buttonDangerSubtleCls,
  buttonPrimaryCls,
  buttonSecondaryCls,
} from '@/utils/form-styles';

function AdvantagesPageContent({
  canCreate,
  canUpdate,
  canDelete,
}: {
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const pageTitle = useCurrentMenuTitle('Keunggulan Studio');
  const { data: advantages = [], isLoading, isError, error, refetch } =
    useAdminAdvantagesQuery();
  const createMutation = useCreateAdvantageMutation();
  const updateMutation = useUpdateAdvantageMutation();
  const deleteMutation = useDeleteAdvantageMutation();
  const reorderMutation = useReorderAdvantagesMutation();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AdminAdvantage | null>(null);
  const [deletingItem, setDeletingItem] = useState<AdminAdvantage | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  const openCreateModal = () => {
    setEditingItem(null);
    setModalError(null);
    setModalOpen(true);
  };

  const openEditModal = (item: AdminAdvantage) => {
    setEditingItem(item);
    setModalError(null);
    setModalOpen(true);
  };

  const handleMove = (index: number, delta: -1 | 1) => {
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= advantages.length) {
      return;
    }

    const reordered = [...advantages];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    reorderMutation.mutate(reordered, {
      onSuccess: () => {
        setFeedback({
          variant: 'success',
          message: 'Urutan keunggulan berhasil diperbarui.',
        });
      },
      onError: (err) => {
        setFeedback({
          variant: 'error',
          message: isApiError(err)
            ? err.message
            : 'Gagal mengubah urutan keunggulan.',
        });
      },
    });
  };

  const handleSubmitForm = (values: AdvantageFormValues) => {
    setModalError(null);

    if (editingItem) {
      updateMutation.mutate(
        { id: editingItem.id, values },
        {
          onSuccess: () => {
            setModalOpen(false);
            setEditingItem(null);
            setFeedback({
              variant: 'success',
              message: 'Poin keunggulan berhasil diperbarui.',
            });
          },
          onError: (err) => {
            setModalError(
              isApiError(err) ? err.message : 'Gagal memperbarui keunggulan.',
            );
          },
        },
      );
      return;
    }

    createMutation.mutate(values, {
      onSuccess: () => {
        setModalOpen(false);
        setFeedback({
          variant: 'success',
          message: 'Poin keunggulan berhasil ditambahkan.',
        });
      },
      onError: (err) => {
        setModalError(
          isApiError(err) ? err.message : 'Gagal menambahkan keunggulan.',
        );
      },
    });
  };

  const handleConfirmDelete = () => {
    if (!deletingItem) return;

    const deletedLabel = deletingItem.point_text;
    deleteMutation.mutate(deletingItem.id, {
      onSuccess: () => {
        setDeletingItem(null);
        setFeedback({
          variant: 'success',
          message: `Keunggulan "${deletedLabel}" berhasil dihapus.`,
        });
      },
      onError: (err) => {
        setDeletingItem(null);
        setFeedback({
          variant: 'error',
          message: isApiError(err)
            ? err.message
            : 'Gagal menghapus keunggulan.',
        });
      },
    });
  };

  const nextSortOrder =
    advantages.length > 0
      ? Math.max(...advantages.map((a) => a.sort_order)) + 1
      : 1;

  if (isError && isApiError(error) && error.status === 403) {
    return <AccessDeniedView requiredPermission="advantages:read" />;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            {pageTitle}
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Kelola poin keunggulan pendekatan fotografi dan atur urutan
            tampilnya.
          </p>
        </div>

        {canCreate ? (
          <button
            type="button"
            onClick={openCreateModal}
            className={`${buttonPrimaryCls} w-full shrink-0 sm:w-auto`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Keunggulan</span>
          </button>
        ) : null}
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
                : 'Gagal memuat daftar keunggulan.'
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
      ) : advantages.length === 0 ? (
        <DashboardEmptyState
          title="Belum ada poin keunggulan"
          description="Tambahkan poin nilai tambah utama agar calon klien memahami standar layanan studio."
          action={
            canCreate ? (
              <button
                type="button"
                onClick={openCreateModal}
                className={buttonPrimaryCls}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Tambah Keunggulan</span>
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="divide-y divide-border rounded-[var(--radius-md)] border border-border bg-surface">
          {advantages.map((item, idx) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:px-5 sm:py-4"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded bg-surface-subtle px-2 py-0.5 text-xs font-medium tabular-nums text-ink-muted">
                    Urutan {item.sort_order}
                  </span>
                  <h2 className="text-base font-semibold text-ink">
                    {item.point_text}
                  </h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      item.is_active
                        ? 'bg-success-soft text-success'
                        : 'bg-surface-subtle text-ink-muted'
                    }`}
                  >
                    {item.is_active ? 'Aktif' : 'Nonaktif'}
                  </span>
                </div>
                {item.description ? (
                  <p className="max-w-2xl text-sm text-ink-muted">
                    {item.description}
                  </p>
                ) : null}
              </div>

              {canUpdate || canDelete ? (
                <div className="flex w-full shrink-0 flex-wrap items-center gap-2 sm:w-auto">
                  {canUpdate ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleMove(idx, -1)}
                        disabled={idx === 0 || reorderMutation.isPending}
                        aria-label={`Naikkan urutan ${item.point_text}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-border bg-surface text-ink-muted transition-colors hover:bg-surface-subtle hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <ArrowUp className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMove(idx, 1)}
                        disabled={
                          idx === advantages.length - 1 ||
                          reorderMutation.isPending
                        }
                        aria-label={`Turunkan urutan ${item.point_text}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-border bg-surface text-ink-muted transition-colors hover:bg-surface-subtle hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <ArrowDown className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className={`${buttonSecondaryCls} flex-1 sm:flex-none`}
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Ubah</span>
                      </button>
                    </>
                  ) : null}
                  {canDelete ? (
                    <button
                      type="button"
                      onClick={() => setDeletingItem(item)}
                      className={`${buttonDangerSubtleCls} flex-1 sm:flex-none`}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Hapus</span>
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}

      <AdvantageFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editingItem={editingItem}
        defaultSortOrder={nextSortOrder}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        serverError={modalError}
        onSubmitValues={handleSubmitForm}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
        title="Hapus Keunggulan"
        itemName={deletingItem?.point_text ?? ''}
        isDeleting={deleteMutation.isPending}
      />
    </div>
  );
}

export function AdvantagesPage() {
  const { can } = useAdminSession();

  if (!can('advantages:read')) {
    return <AccessDeniedView requiredPermission="advantages:read" />;
  }

  return (
    <AdvantagesPageContent
      canCreate={can('advantages:create')}
      canUpdate={can('advantages:update')}
      canDelete={can('advantages:delete')}
    />
  );
}
