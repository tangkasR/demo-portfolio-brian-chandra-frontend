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
import { WorkflowFormModal } from '@/modules/dashboard/workflows/components/WorkflowFormModal';
import {
  useAdminWorkflowsQuery,
  useCreateWorkflowMutation,
  useDeleteWorkflowMutation,
  useUpdateWorkflowMutation,
} from '@/modules/dashboard/workflows/workflows.hooks';
import type {
  AdminWorkflow,
  WorkflowFormValues,
} from '@/modules/dashboard/workflows/workflows.schema';
import {
  buttonDangerSubtleCls,
  buttonPrimaryCls,
  buttonSecondaryCls,
} from '@/utils/form-styles';

function WorkflowsPageContent({
  canCreate,
  canUpdate,
  canDelete,
}: {
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const pageTitle = useCurrentMenuTitle('Alur Kerja Studio');
  const { data: workflows = [], isLoading, isError, error, refetch } =
    useAdminWorkflowsQuery();
  const createMutation = useCreateWorkflowMutation();
  const updateMutation = useUpdateWorkflowMutation();
  const deleteMutation = useDeleteWorkflowMutation();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AdminWorkflow | null>(null);
  const [deletingItem, setDeletingItem] = useState<AdminWorkflow | null>(null);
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

  const openEditModal = (item: AdminWorkflow) => {
    setEditingItem(item);
    setModalError(null);
    setModalOpen(true);
  };

  const handleSubmitForm = (values: WorkflowFormValues) => {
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
              message: `Tahapan "${values.title}" berhasil diperbarui.`,
            });
          },
          onError: (err) => {
            setModalError(
              isApiError(err) ? err.message : 'Gagal memperbarui tahapan.',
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
          message: `Tahapan "${values.title}" berhasil ditambahkan.`,
        });
      },
      onError: (err) => {
        setModalError(
          isApiError(err) ? err.message : 'Gagal menambahkan tahapan.',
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
          message: `Tahapan "${deletedTitle}" berhasil dihapus.`,
        });
      },
      onError: (err) => {
        setDeletingItem(null);
        setFeedback({
          variant: 'error',
          message: isApiError(err) ? err.message : 'Gagal menghapus tahapan.',
        });
      },
    });
  };

  const nextStepNumber =
    workflows.length > 0
      ? Math.max(...workflows.map((w) => w.step_number)) + 1
      : 1;

  if (isError && isApiError(error) && error.status === 403) {
    return <AccessDeniedView requiredPermission="workflows:read" />;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            {pageTitle}
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Kelola urutan tahapan kerja dari konsultasi awal hingga penyerahan
            galeri akhir.
          </p>
        </div>

        {canCreate ? (
          <button
            type="button"
            onClick={openCreateModal}
            className={`${buttonPrimaryCls} w-full shrink-0 sm:w-auto`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Tahapan</span>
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
                : 'Gagal memuat daftar alur kerja.'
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
      ) : workflows.length === 0 ? (
        <DashboardEmptyState
          title="Belum ada tahapan alur kerja"
          description="Tambahkan langkah-langkah alur kerja untuk mendokumentasikan proses produksi studio."
          action={
            canCreate ? (
              <button
                type="button"
                onClick={openCreateModal}
                className={buttonPrimaryCls}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Tambah Tahapan</span>
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="divide-y divide-border rounded-[var(--radius-md)] border border-border bg-surface">
          {workflows.map((step) => (
            <div
              key={step.id}
              className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:px-5 sm:py-4"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded bg-primary-soft px-2.5 py-0.5 text-xs font-semibold tabular-nums text-primary-ink">
                    Langkah {step.step_number}
                  </span>
                  <h2 className="text-base font-semibold text-ink">
                    {step.title}
                  </h2>
                </div>
                {step.description ? (
                  <p className="max-w-2xl text-sm text-ink-muted">
                    {step.description}
                  </p>
                ) : null}
              </div>

              {canUpdate || canDelete ? (
                <div className="grid w-full shrink-0 grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center">
                  {canUpdate ? (
                    <button
                      type="button"
                      onClick={() => openEditModal(step)}
                      className={buttonSecondaryCls}
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ubah</span>
                    </button>
                  ) : null}
                  {canDelete ? (
                    <button
                      type="button"
                      onClick={() => setDeletingItem(step)}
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

      <WorkflowFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editingItem={editingItem}
        defaultStepNumber={nextStepNumber}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        serverError={modalError}
        onSubmitValues={handleSubmitForm}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
        title="Hapus Tahapan Alur Kerja"
        itemName={deletingItem?.title ?? ''}
        isDeleting={deleteMutation.isPending}
      />
    </div>
  );
}

export function WorkflowsPage() {
  const { can } = useAdminSession();

  if (!can('workflows:read')) {
    return <AccessDeniedView requiredPermission="workflows:read" />;
  }

  return (
    <WorkflowsPageContent
      canCreate={can('workflows:create')}
      canUpdate={can('workflows:update')}
      canDelete={can('workflows:delete')}
    />
  );
}
