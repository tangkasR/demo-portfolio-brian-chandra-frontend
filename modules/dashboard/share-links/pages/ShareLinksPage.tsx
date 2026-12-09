'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Eye,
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
import { ShareLinkDetailModal } from '@/modules/dashboard/share-links/components/ShareLinkDetailModal';
import { ShareLinkFormModal } from '@/modules/dashboard/share-links/components/ShareLinkFormModal';
import {
  useAdminShareLinksQuery,
  useCreateShareLinkMutation,
  useDeleteShareLinkMutation,
  useUpdateShareLinkMutation,
} from '@/modules/dashboard/share-links/share-links.hooks';
import {
  formatIndonesianDateTime,
  type AdminShareLink,
  type ShareLinkFormValues,
} from '@/modules/dashboard/share-links/share-links.schema';
import {
  buttonDangerSubtleCls,
  buttonPrimaryCls,
  buttonSecondaryCls,
} from '@/utils/form-styles';

function ShareLinksPageContent({
  canCreate,
  canUpdate,
  canDelete,
}: {
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const pageTitle = useCurrentMenuTitle('Tautan Klien & Pemantauan IP');
  const { data: links = [], dataUpdatedAt, isLoading, isError, error, refetch } =
    useAdminShareLinksQuery();
  const createMutation = useCreateShareLinkMutation();
  const updateMutation = useUpdateShareLinkMutation();
  const deleteMutation = useDeleteShareLinkMutation();

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AdminShareLink | null>(null);
  const [detailLinkId, setDetailLinkId] = useState<string | null>(null);
  const [deletingItem, setDeletingItem] = useState<AdminShareLink | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  const openCreateModal = () => {
    setEditingItem(null);
    setModalError(null);
    setFormModalOpen(true);
  };

  const openEditModal = (item: AdminShareLink) => {
    setEditingItem(item);
    setModalError(null);
    setFormModalOpen(true);
  };

  const handleCopyLink = async (item: AdminShareLink) => {
    const url =
      typeof window !== 'undefined'
        ? `${window.location.origin}/portfolio/${item.token}`
        : `/portfolio/${item.token}`;

    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(item.id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === item.id ? null : prev));
      }, 2000);
    } catch {
      setFeedback({
        variant: 'error',
        message: 'Gagal menyalin tautan ke papan klip browser.',
      });
    }
  };

  const handleSubmitForm = (values: ShareLinkFormValues) => {
    setModalError(null);

    if (editingItem) {
      updateMutation.mutate(
        {
          id: editingItem.id,
          values,
          previousExpiresAt: editingItem.expires_at,
        },
        {
          onSuccess: () => {
            setFormModalOpen(false);
            setEditingItem(null);
            setFeedback({
              variant: 'success',
              message: `Tautan untuk "${values.client_name}" berhasil diperbarui.`,
            });
          },
          onError: (err) => {
            setModalError(
              isApiError(err) ? err.message : 'Gagal memperbarui tautan klien.',
            );
          },
        },
      );
      return;
    }

    createMutation.mutate(values, {
      onSuccess: () => {
        setFormModalOpen(false);
        setFeedback({
          variant: 'success',
          message: `Tautan baru untuk "${values.client_name}" berhasil dibuat.`,
        });
      },
      onError: (err) => {
        setModalError(
          isApiError(err) ? err.message : 'Gagal membuat tautan klien.',
        );
      },
    });
  };

  const handleConfirmDelete = () => {
    if (!deletingItem) return;
    const clientName = deletingItem.client_name;

    deleteMutation.mutate(deletingItem.id, {
      onSuccess: () => {
        setDeletingItem(null);
        setFeedback({
          variant: 'success',
          message: `Tautan klien "${clientName}" berhasil dihapus.`,
        });
      },
      onError: (err) => {
        setDeletingItem(null);
        setFeedback({
          variant: 'error',
          message: isApiError(err) ? err.message : 'Gagal menghapus tautan.',
        });
      },
    });
  };

  if (isError && isApiError(error) && error.status === 403) {
    return <AccessDeniedView requiredPermission="share_links:read" />;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            {pageTitle}
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Buat tautan pribadi /portfolio/[token] untuk klien, pantau aktivitas
            multi-IP, serta atur blokir dan kedaluwarsa per-IP.
          </p>
        </div>

        {canCreate ? (
          <button
            type="button"
            onClick={openCreateModal}
            className={`${buttonPrimaryCls} w-full shrink-0 sm:w-auto`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Buat Tautan Klien</span>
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
                : 'Gagal memuat daftar tautan klien.'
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
      ) : links.length === 0 ? (
        <DashboardEmptyState
          title="Belum ada tautan klien"
          description="Buat tautan akses khusus agar klien dapat membuka galeri proyek lengkap serta video highlight secara pribadi."
          action={
            canCreate ? (
              <button
                type="button"
                onClick={openCreateModal}
                className={buttonPrimaryCls}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Buat Tautan Klien</span>
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="divide-y divide-border rounded-[var(--radius-md)] border border-border bg-surface">
          {links.map((item) => {
            const isExpired =
              Boolean(item.expires_at) &&
              dataUpdatedAt > 0 &&
              Date.parse(item.expires_at ?? '') < dataUpdatedAt;

            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 p-4 sm:px-5 sm:py-5 lg:flex-row lg:items-center"
              >
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-ink">
                      {item.client_name}
                    </h2>

                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        !item.is_active || isExpired
                          ? 'bg-danger-soft text-danger'
                          : 'bg-success-soft text-success'
                      }`}
                    >
                      {!item.is_active
                        ? 'Nonaktif'
                        : isExpired
                          ? 'Kedaluwarsa'
                          : 'Aktif'}
                    </span>

                    <span className="rounded bg-surface-subtle px-2 py-0.5 text-xs font-medium text-ink-muted">
                      {item.ip_policy === 'strict'
                        ? 'Kebijakan: Strict'
                        : 'Kebijakan: Monitor'}
                    </span>

                    {item.has_multi_ip_warning ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-warning/40 bg-warning-soft px-2.5 py-0.5 text-xs font-semibold text-warning">
                        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                        <span>Multi-IP ({item.unique_ip_count} IP)</span>
                      </span>
                    ) : null}
                  </div>

                  {item.notes ? (
                    <p className="max-w-2xl text-sm text-ink-muted">
                      {item.notes}
                    </p>
                  ) : null}

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-muted">
                    <code className="max-w-full break-all rounded bg-surface-subtle px-2 py-0.5 font-mono text-[11px] text-ink">
                      /portfolio/{item.token}
                    </code>
                    <span className="tabular-nums">
                      {item.allowed_project_ids.length === 0
                        ? 'Semua proyek publik'
                        : `${item.allowed_project_ids.length} proyek dipilih`}
                    </span>
                    <span className="tabular-nums">
                      {item.unique_ip_count} IP unik
                      {item.total_access_count > 0
                        ? ` • ${item.total_access_count} akses`
                        : ''}
                    </span>
                    <span>
                      Kedaluwarsa: {formatIndonesianDateTime(item.expires_at)}
                    </span>
                  </div>
                </div>

                <div className="grid w-full shrink-0 grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
                  <button
                    type="button"
                    onClick={() => void handleCopyLink(item)}
                    className={buttonSecondaryCls}
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check
                          className="h-4 w-4 text-success"
                          aria-hidden="true"
                        />
                        <span>Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        <span>Salin Tautan</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setDetailLinkId(item.id)}
                    className={buttonSecondaryCls}
                  >
                    <Eye className="h-4 w-4 text-primary-ink" aria-hidden="true" />
                    <span>Pantau IP</span>
                  </button>

                  {canUpdate ? (
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className={buttonSecondaryCls}
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ubah</span>
                    </button>
                  ) : null}

                  {canDelete ? (
                    <button
                      type="button"
                      onClick={() => setDeletingItem(item)}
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
      )}

      <ShareLinkFormModal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        editingItem={editingItem}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        serverError={modalError}
        onSubmitValues={handleSubmitForm}
      />

      <ShareLinkDetailModal
        key={detailLinkId ?? 'share-detail-closed'}
        linkId={detailLinkId}
        canManageIps={canUpdate}
        onClose={() => setDetailLinkId(null)}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
        title="Hapus Tautan Klien"
        itemName={deletingItem?.client_name ?? ''}
        isDeleting={deleteMutation.isPending}
      />
    </div>
  );
}

export function ShareLinksPage() {
  const { can } = useAdminSession();

  if (!can('share_links:read')) {
    return <AccessDeniedView requiredPermission="share_links:read" />;
  }

  return (
    <ShareLinksPageContent
      canCreate={can('share_links:create')}
      canUpdate={can('share_links:update')}
      canDelete={can('share_links:delete')}
    />
  );
}
