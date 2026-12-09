'use client';

import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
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
import { ServiceFormModal } from '@/modules/dashboard/services/components/ServiceFormModal';
import {
  useAdminServicesQuery,
  useCreateServiceMutation,
  useDeleteServiceMutation,
  useUpdateServiceMutation,
} from '@/modules/dashboard/services/services.hooks';
import type {
  AdminService,
  ServiceFormValues,
} from '@/modules/dashboard/services/services.schema';
import {
  buttonDangerSubtleCls,
  buttonPrimaryCls,
  buttonSecondaryCls,
} from '@/utils/form-styles';

function ServicesPageContent({
  canCreate,
  canUpdate,
  canDelete,
}: {
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const pageTitle = useCurrentMenuTitle('Layanan Fotografi');
  const { data: services = [], isLoading, isError, error, refetch } =
    useAdminServicesQuery();
  const createMutation = useCreateServiceMutation();
  const updateMutation = useUpdateServiceMutation();
  const deleteMutation = useDeleteServiceMutation();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AdminService | null>(null);
  const [deletingItem, setDeletingItem] = useState<AdminService | null>(null);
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

  const openEditModal = (item: AdminService) => {
    setEditingItem(item);
    setModalError(null);
    setModalOpen(true);
  };

  const handleSubmitForm = (values: ServiceFormValues) => {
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
              message: `Layanan "${values.title}" berhasil diperbarui.`,
            });
          },
          onError: (err) => {
            setModalError(
              isApiError(err) ? err.message : 'Gagal memperbarui layanan.',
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
          message: `Layanan "${values.title}" berhasil ditambahkan.`,
        });
      },
      onError: (err) => {
        setModalError(
          isApiError(err) ? err.message : 'Gagal menambahkan layanan.',
        );
      },
    });
  };

  const handleConfirmDelete = () => {
    if (!deletingItem) return;

    const deletedTitle = deletingItem.title;
    deleteMutation.mutate(deletingItem.id, {
      onSuccess: () => {
        setDeletingItem(null);
        setFeedback({
          variant: 'success',
          message: `Layanan "${deletedTitle}" berhasil dihapus.`,
        });
      },
      onError: (err) => {
        setDeletingItem(null);
        setFeedback({
          variant: 'error',
          message: isApiError(err) ? err.message : 'Gagal menghapus layanan.',
        });
      },
    });
  };

  const nextSortOrder =
    services.length > 0
      ? Math.max(...services.map((s) => s.sort_order)) + 1
      : 1;

  if (isError && isApiError(error) && error.status === 403) {
    return <AccessDeniedView requiredPermission="services:read" />;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            {pageTitle}
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Kelola daftar layanan yang tampil pada halaman publik dan portofolio
            klien.
          </p>
        </div>

        {canCreate ? (
          <button
            type="button"
            onClick={openCreateModal}
            className={`${buttonPrimaryCls} w-full shrink-0 sm:w-auto`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Layanan</span>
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
              isApiError(error) ? error.message : 'Gagal memuat daftar layanan.'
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
      ) : services.length === 0 ? (
        <DashboardEmptyState
          title="Belum ada layanan"
          description="Tambahkan layanan fotografi pertama Anda agar pengunjung dapat melihat cakupan pekerjaan studio."
          action={
            canCreate ? (
              <button
                type="button"
                onClick={openCreateModal}
                className={buttonPrimaryCls}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Tambah Layanan</span>
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="divide-y divide-border rounded-[var(--radius-md)] border border-border bg-surface">
          {services.map((service) => (
            <div
              key={service.id}
              className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:px-5 sm:py-4"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded bg-surface-subtle px-2 py-0.5 text-xs font-medium tabular-nums text-ink-muted">
                    Urutan {service.sort_order}
                  </span>
                  <h2 className="text-base font-semibold text-ink">
                    {service.title}
                  </h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      service.is_active
                        ? 'bg-success-soft text-success'
                        : 'bg-surface-subtle text-ink-muted'
                    }`}
                  >
                    {service.is_active ? 'Aktif' : 'Nonaktif'}
                  </span>
                </div>
                {service.description ? (
                  <p className="max-w-2xl text-sm text-ink-muted">
                    {service.description}
                  </p>
                ) : null}
              </div>

              {canUpdate || canDelete ? (
                <div className="grid w-full shrink-0 grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center">
                  {canUpdate ? (
                    <button
                      type="button"
                      onClick={() => openEditModal(service)}
                      className={buttonSecondaryCls}
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ubah</span>
                    </button>
                  ) : null}
                  {canDelete ? (
                    <button
                      type="button"
                      onClick={() => setDeletingItem(service)}
                      className={buttonDangerSubtleCls}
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

      <ServiceFormModal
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
        title="Hapus Layanan"
        itemName={deletingItem?.title ?? ''}
        isDeleting={deleteMutation.isPending}
      />
    </div>
  );
}

export function ServicesPage() {
  const { can } = useAdminSession();

  if (!can('services:read')) {
    return <AccessDeniedView requiredPermission="services:read" />;
  }

  return (
    <ServicesPageContent
      canCreate={can('services:create')}
      canUpdate={can('services:update')}
      canDelete={can('services:delete')}
    />
  );
}
