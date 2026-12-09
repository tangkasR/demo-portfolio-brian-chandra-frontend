'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Layers, Pencil, Plus, Trash2 } from 'lucide-react';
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
import { GearFormModal } from '@/modules/dashboard/gears/components/GearFormModal';
import { GearItemFormModal } from '@/modules/dashboard/gears/components/GearItemFormModal';
import {
  useAdminGearsQuery,
  useCreateGearCategoryMutation,
  useCreateGearItemMutation,
  useDeleteGearCategoryMutation,
  useDeleteGearItemMutation,
  useUpdateGearCategoryMutation,
  useUpdateGearItemMutation,
} from '@/modules/dashboard/gears/gears.hooks';
import type {
  AdminGear,
  AdminGearItem,
  GearCategoryFormValues,
  GearItemFormValues,
} from '@/modules/dashboard/gears/gears.schema';
import {
  buttonDangerSubtleCls,
  buttonPrimaryCls,
  buttonSecondaryCls,
} from '@/utils/form-styles';

type DeleteTarget =
  | { kind: 'category'; category: AdminGear }
  | { kind: 'item'; category: AdminGear; item: AdminGearItem };

function GearsPageContent({
  canCreateCategory,
  canCreateItem,
  canUpdate,
  canDelete,
}: {
  canCreateCategory: boolean;
  canCreateItem: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const pageTitle = useCurrentMenuTitle('Perangkat Produksi');
  const { data: gears = [], isLoading, isError, error, refetch } =
    useAdminGearsQuery();

  const createCategoryMutation = useCreateGearCategoryMutation();
  const updateCategoryMutation = useUpdateGearCategoryMutation();
  const deleteCategoryMutation = useDeleteGearCategoryMutation();

  const createItemMutation = useCreateGearItemMutation();
  const updateItemMutation = useUpdateGearItemMutation();
  const deleteItemMutation = useDeleteGearItemMutation();

  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<AdminGear | null>(null);
  const [categoryModalError, setCategoryModalError] = useState<string | null>(
    null,
  );

  const [itemModalCategory, setItemModalCategory] = useState<AdminGear | null>(
    null,
  );
  const [editingGearItem, setEditingGearItem] = useState<AdminGearItem | null>(
    null,
  );
  const [itemModalError, setItemModalError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error' | 'warning';
    message: string;
  } | null>(null);

  const openCreateCategory = () => {
    setEditingCategory(null);
    setCategoryModalError(null);
    setCategoryModalOpen(true);
  };

  const openEditCategory = (category: AdminGear) => {
    setEditingCategory(category);
    setCategoryModalError(null);
    setCategoryModalOpen(true);
  };

  const openCreateItem = (category: AdminGear) => {
    setItemModalCategory(category);
    setEditingGearItem(null);
    setItemModalError(null);
  };

  const openEditItem = (category: AdminGear, item: AdminGearItem) => {
    setItemModalCategory(category);
    setEditingGearItem(item);
    setItemModalError(null);
  };

  const handleSubmitCategory = async (values: GearCategoryFormValues) => {
    setCategoryModalError(null);

    try {
      if (editingCategory) {
        await updateCategoryMutation.mutateAsync({
          id: editingCategory.id,
          values,
        });
      } else {
        await createCategoryMutation.mutateAsync(values);
      }

      setCategoryModalOpen(false);
      setEditingCategory(null);
      setFeedback({
        variant: 'success',
        message: editingCategory
          ? `Kategori "${values.title}" berhasil diperbarui.`
          : `Kategori "${values.title}" berhasil ditambahkan.`,
      });
    } catch (err) {
      setCategoryModalError(
        isApiError(err) ? err.message : 'Gagal menyimpan data kategori perangkat.',
      );
    }
  };

  const handleSubmitItem = async ({
    values,
    imageFile,
  }: {
    values: GearItemFormValues;
    imageFile: File | null;
  }) => {
    if (!itemModalCategory) return;
    setItemModalError(null);

    try {
      if (editingGearItem) {
        await updateItemMutation.mutateAsync({
          gearId: itemModalCategory.id,
          itemId: editingGearItem.id,
          values,
          imageFile,
        });
      } else {
        if (!imageFile) {
          setItemModalError(
            'Foto item perangkat wajib dipilih saat menambahkan item baru.',
          );
          return;
        }
        await createItemMutation.mutateAsync({
          gearId: itemModalCategory.id,
          values,
          imageFile,
        });
      }

      const categoryTitle = itemModalCategory.title;
      setItemModalCategory(null);
      setEditingGearItem(null);
      setFeedback({
        variant: 'success',
        message: editingGearItem
          ? `Item "${values.name}" pada kategori "${categoryTitle}" berhasil diperbarui.`
          : `Item "${values.name}" berhasil ditambahkan ke kategori "${categoryTitle}".`,
      });
    } catch (err) {
      setItemModalError(
        isApiError(err) ? err.message : 'Gagal menyimpan data item perangkat.',
      );
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;

    if (deleteTarget.kind === 'category') {
      const deletedTitle = deleteTarget.category.title;
      deleteCategoryMutation.mutate(deleteTarget.category.id, {
        onSuccess: () => {
          setDeleteTarget(null);
          setFeedback({
            variant: 'success',
            message: `Kategori "${deletedTitle}" beserta seluruh itemnya berhasil dihapus.`,
          });
        },
        onError: (err) => {
          setDeleteTarget(null);
          setFeedback({
            variant: 'error',
            message: isApiError(err) ? err.message : 'Gagal menghapus kategori.',
          });
        },
      });
      return;
    }

    const deletedItemName = deleteTarget.item.name;
    deleteItemMutation.mutate(
      {
        gearId: deleteTarget.category.id,
        itemId: deleteTarget.item.id,
      },
      {
        onSuccess: () => {
          setDeleteTarget(null);
          setFeedback({
            variant: 'success',
            message: `Item perangkat "${deletedItemName}" berhasil dihapus.`,
          });
        },
        onError: (err) => {
          setDeleteTarget(null);
          setFeedback({
            variant: 'error',
            message: isApiError(err)
              ? err.message
              : 'Gagal menghapus item perangkat.',
          });
        },
      },
    );
  };

  const nextCategorySortOrder =
    gears.length > 0 ? Math.max(...gears.map((g) => g.sort_order)) + 1 : 1;

  const nextItemSortOrder = itemModalCategory
    ? itemModalCategory.items.length > 0
      ? Math.max(...itemModalCategory.items.map((item) => item.sort_order)) + 1
      : 1
    : 1;

  const isCategorySubmitting =
    createCategoryMutation.isPending || updateCategoryMutation.isPending;
  const isItemSubmitting =
    createItemMutation.isPending || updateItemMutation.isPending;
  const isDeleting =
    deleteCategoryMutation.isPending || deleteItemMutation.isPending;

  if (isError && isApiError(error) && error.status === 403) {
    return <AccessDeniedView requiredPermission="gears:read" />;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            {pageTitle}
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Kelola kategori peralatan (mis. Camera, Lensa) beserta daftar item
            dan foto produk di dalamnya.
          </p>
        </div>

        {canCreateCategory ? (
          <button
            type="button"
            onClick={openCreateCategory}
            className={`${buttonPrimaryCls} w-full shrink-0 sm:w-auto`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Kategori</span>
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
                : 'Gagal memuat daftar kategori perangkat.'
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
          title="Belum ada kategori perangkat"
          description="Buat kategori pertama (misalnya Camera atau Lensa), lalu tambahkan unit perangkat beserta fotonya."
          action={
            canCreateCategory ? (
              <button
                type="button"
                onClick={openCreateCategory}
                className={buttonPrimaryCls}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Tambah Kategori</span>
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-5">
          {gears.map((category) => (
            <section
              key={category.id}
              aria-label={`Kategori ${category.title}`}
              className="overflow-hidden rounded-[var(--radius-md)] border border-border bg-surface"
            >
              <div className="flex flex-col justify-between gap-4 border-b border-border bg-surface-subtle/50 p-4 sm:px-5 sm:py-4 md:flex-row md:items-center">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded bg-surface px-2 py-0.5 text-xs font-medium tabular-nums text-ink-muted border border-border">
                      Urutan {category.sort_order}
                    </span>
                    <h2 className="text-base font-semibold text-ink">
                      {category.title}
                    </h2>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        category.is_active
                          ? 'bg-success-soft text-success'
                          : 'bg-surface-subtle text-ink-muted'
                      }`}
                    >
                      {category.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-medium tabular-nums text-primary-ink">
                      <Layers className="h-3 w-3" aria-hidden="true" />
                      <span>{category.items.length} item</span>
                    </span>
                  </div>
                  {category.description ? (
                    <p className="max-w-2xl text-sm text-ink-muted">
                      {category.description}
                    </p>
                  ) : null}
                </div>

                {canCreateItem || canUpdate || canDelete ? (
                  <div className="grid w-full shrink-0 grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
                    {canCreateItem ? (
                      <button
                        type="button"
                        onClick={() => openCreateItem(category)}
                        className={`${buttonPrimaryCls} col-span-2 sm:col-span-1`}
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        <span>Tambah Item</span>
                      </button>
                    ) : null}
                    {canUpdate ? (
                      <button
                        type="button"
                        onClick={() => openEditCategory(category)}
                        className={buttonSecondaryCls}
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Ubah</span>
                      </button>
                    ) : null}
                    {canDelete ? (
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({ kind: 'category', category })
                        }
                        className={buttonDangerSubtleCls}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Hapus</span>
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>

              {category.items.length === 0 ? (
                <div className="flex flex-col items-start justify-between gap-3 p-4 text-xs text-ink-muted sm:flex-row sm:items-center sm:px-5">
                  <span>
                    Belum ada unit perangkat di kategori &ldquo;{category.title}&rdquo;.
                  </span>
                  {canCreateItem ? (
                    <button
                      type="button"
                      onClick={() => openCreateItem(category)}
                      className={buttonSecondaryCls}
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Tambah Item Pertama</span>
                    </button>
                  ) : null}
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {category.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-4 p-4 sm:px-5 sm:py-4 md:flex-row md:items-center"
                    >
                      <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center">
                        <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-border bg-surface-subtle sm:w-36">
                          {item.image_url ? (
                            <Image
                              src={item.image_url}
                              alt={item.name}
                              fill
                              unoptimized
                              sizes="144px"
                              className="object-cover object-center"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center px-2 text-center text-xs text-ink-muted">
                              Tanpa foto
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded bg-surface-subtle px-2 py-0.5 text-xs font-medium tabular-nums text-ink-muted">
                              #{item.sort_order}
                            </span>
                            <h3 className="text-sm font-semibold text-ink">
                              {item.name}
                            </h3>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                item.is_active
                                  ? 'bg-success-soft text-success'
                                  : 'bg-surface-subtle text-ink-muted'
                              }`}
                            >
                              {item.is_active ? 'Aktif' : 'Nonaktif'}
                            </span>
                            {item.has_watermark ? (
                              <span className="rounded-full bg-surface-subtle px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                                Watermark
                              </span>
                            ) : null}
                          </div>
                          {item.description ? (
                            <p className="max-w-xl text-xs leading-relaxed text-ink-muted sm:text-sm">
                              {item.description}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      {canUpdate || canDelete ? (
                        <div className="grid w-full shrink-0 grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center">
                          {canUpdate ? (
                            <button
                              type="button"
                              onClick={() => openEditItem(category, item)}
                              className={buttonSecondaryCls}
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Ubah / Foto</span>
                            </button>
                          ) : null}
                          {canDelete ? (
                            <button
                              type="button"
                              onClick={() =>
                                setDeleteTarget({
                                  kind: 'item',
                                  category,
                                  item,
                                })
                              }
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
            </section>
          ))}
        </div>
      )}

      <GearFormModal
        isOpen={categoryModalOpen}
        onClose={() => setCategoryModalOpen(false)}
        editingItem={editingCategory}
        defaultSortOrder={nextCategorySortOrder}
        isSubmitting={isCategorySubmitting}
        serverError={categoryModalError}
        onSubmitValues={(values) => void handleSubmitCategory(values)}
      />

      <GearItemFormModal
        isOpen={Boolean(itemModalCategory)}
        onClose={() => {
          setItemModalCategory(null);
          setEditingGearItem(null);
        }}
        categoryTitle={itemModalCategory?.title ?? ''}
        editingItem={editingGearItem}
        defaultSortOrder={nextItemSortOrder}
        isSubmitting={isItemSubmitting}
        serverError={itemModalError}
        onSubmitValues={(payload) => void handleSubmitItem(payload)}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title={
          deleteTarget?.kind === 'category'
            ? 'Hapus Kategori Perangkat'
            : 'Hapus Item Perangkat'
        }
        itemName={
          deleteTarget
            ? deleteTarget.kind === 'category'
              ? `${deleteTarget.category.title} (termasuk ${deleteTarget.category.items.length} item di dalamnya)`
              : `${deleteTarget.item.name} — ${deleteTarget.category.title}`
            : ''
        }
        isDeleting={isDeleting}
      />
    </div>
  );
}

export function GearsPage() {
  const { can, canAny } = useAdminSession();

  if (!can('gears:read')) {
    return <AccessDeniedView requiredPermission="gears:read" />;
  }

  return (
    <GearsPageContent
      canCreateCategory={can('gears:create')}
      canCreateItem={canAny('gears:create', 'gears:update')}
      canUpdate={can('gears:update')}
      canDelete={can('gears:delete')}
    />
  );
}
