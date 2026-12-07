'use client';

import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import Image from 'next/image';
import { Loader2 } from 'lucide-react';
import { Modal } from '@/components/Modal';
import { StatusBanner } from '@/components/StatusFeedback';
import {
  gearItemFormSchema,
  type AdminGearItem,
  type GearItemFormValues,
} from '@/modules/dashboard/gears/gears.schema';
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

interface GearItemFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  categoryTitle: string;
  editingItem: AdminGearItem | null;
  defaultSortOrder: number;
  isSubmitting: boolean;
  serverError: string | null;
  onSubmitValues: (input: {
    values: GearItemFormValues;
    imageFile: File | null;
  }) => void;
}

function GearItemFormBody({
  editingItem,
  defaultSortOrder,
  isSubmitting,
  serverError,
  onClose,
  onSubmitValues,
}: Omit<GearItemFormModalProps, 'isOpen' | 'categoryTitle'>) {
  const [name, setName] = useState(editingItem?.name ?? '');
  const [description, setDescription] = useState(editingItem?.description ?? '');
  const [hasWatermark, setHasWatermark] = useState(
    editingItem?.has_watermark ?? false,
  );
  const [sortOrder, setSortOrder] = useState(
    String(editingItem?.sort_order ?? defaultSortOrder),
  );
  const [isActive, setIsActive] = useState(editingItem?.is_active ?? true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [errors, setErrors] = useState<
    Partial<Record<'name' | 'description' | 'sort_order', string>>
  >({});

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = '';
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setImageError(validationError);
      setSelectedFile(null);
      setPreviewUrl(null);
      return;
    }

    setImageError(null);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsed = gearItemFormSchema.safeParse({
      name,
      description,
      has_watermark: hasWatermark,
      sort_order: sortOrder,
      is_active: isActive,
    });

    let missingRequiredImage = false;
    if (!editingItem && !selectedFile) {
      setImageError('Foto item perangkat wajib dipilih saat menambahkan item baru.');
      missingRequiredImage = true;
    }

    if (!parsed.success) {
      const nextErrors: Partial<
        Record<'name' | 'description' | 'sort_order', string>
      > = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (
          (key === 'name' || key === 'description' || key === 'sort_order') &&
          !nextErrors[key]
        ) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    if (missingRequiredImage) {
      return;
    }

    setErrors({});
    setImageError(null);
    onSubmitValues({ values: parsed.data, imageFile: selectedFile });
  };

  const activePreviewUrl = previewUrl || editingItem?.image_url || null;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {serverError ? <StatusBanner variant="error" message={serverError} /> : null}

      <div>
        <label htmlFor="gear-item-name" className={labelCls}>
          Nama Item Perangkat *
        </label>
        <input
          id="gear-item-name"
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
          }}
          disabled={isSubmitting}
          placeholder="Contoh: Sony A7 III, DJI Osmo Pocket 3"
          className={inputCls}
        />
        {errors.name ? <p className={errorCls}>{errors.name}</p> : null}
      </div>

      <div>
        <label htmlFor="gear-item-description" className={labelCls}>
          Deskripsi Item
        </label>
        <textarea
          id="gear-item-description"
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            if (errors.description) {
              setErrors((p) => ({ ...p, description: undefined }));
            }
          }}
          disabled={isSubmitting}
          placeholder="Jelaskan spesifikasi utama atau peran perangkat ini..."
          className={textareaCls}
        />
        {errors.description ? (
          <p className={errorCls}>{errors.description}</p>
        ) : null}
      </div>

      <div className="space-y-2.5 rounded-[var(--radius-sm)] border border-border bg-surface-subtle/50 p-3.5">
        <label htmlFor="gear-item-image-input" className={labelCls}>
          Foto Perangkat {editingItem ? '(Opsional)' : '*'} (JPG, PNG, WebP —
          otomatis &le; 3 MB)
        </label>

        {activePreviewUrl ? (
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[var(--radius-sm)] border border-border bg-surface">
            <Image
              src={activePreviewUrl}
              alt={name || 'Pratinjau foto item perangkat'}
              fill
              unoptimized
              sizes="(min-width: 640px) 460px, 90vw"
              className="object-cover object-center"
            />
          </div>
        ) : null}

        <input
          id="gear-item-image-input"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          disabled={isSubmitting}
          className="block w-full cursor-pointer text-xs text-ink-muted file:mr-3 file:cursor-pointer file:rounded-[var(--radius-sm)] file:border file:border-border-strong file:bg-surface file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-ink hover:file:bg-surface-subtle"
        />
        <p className={helperTextCls}>
          Wajib saat menambah item baru. Saat mengubah, biarkan kosong untuk
          mempertahankan foto saat ini.
        </p>

        <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs text-ink-muted">
          <input
            type="checkbox"
            checked={hasWatermark}
            onChange={(e) => setHasWatermark(e.target.checked)}
            disabled={isSubmitting}
            className="h-3.5 w-3.5 accent-primary"
          />
          <span>Terapkan watermark halus (&copy; Brian Chandra)</span>
        </label>

        {imageError ? <p className={errorCls}>{imageError}</p> : null}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-end">
        <div>
          <label htmlFor="gear-item-sort-order" className={labelCls}>
            Urutan Tampil
          </label>
          <input
            id="gear-item-sort-order"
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
            disabled={isSubmitting}
            className={numberInputCls}
          />
          {errors.sort_order ? (
            <p className={errorCls}>{errors.sort_order}</p>
          ) : null}
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] border border-border bg-surface-subtle/60 px-3.5 py-2.5 text-sm text-ink">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            disabled={isSubmitting}
            className="h-4 w-4 accent-primary"
          />
          <span>Tampilkan di halaman publik</span>
        </label>
      </div>

      <div className="flex justify-end gap-3 border-t border-border pt-4">
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className={buttonSecondaryCls}
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className={buttonPrimaryCls}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Menyimpan &amp; Mengunggah...</span>
            </>
          ) : editingItem ? (
            <span>Simpan Perubahan</span>
          ) : (
            <span>Tambah Item</span>
          )}
        </button>
      </div>
    </form>
  );
}

export function GearItemFormModal({
  isOpen,
  onClose,
  categoryTitle,
  editingItem,
  defaultSortOrder,
  isSubmitting,
  serverError,
  onSubmitValues,
}: GearItemFormModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!isSubmitting) onClose();
      }}
      title={
        editingItem
          ? `Ubah Item — ${categoryTitle}`
          : `Tambah Item ke "${categoryTitle}"`
      }
      description="Foto item akan dioptimalkan otomatis di browser <= 3 MB dan diunggah langsung via presigned URL."
      size="lg"
      closeOnBackdrop={!isSubmitting}
      closeOnEscape={!isSubmitting}
    >
      <GearItemFormBody
        key={editingItem?.id ?? `new-item-${defaultSortOrder}`}
        editingItem={editingItem}
        defaultSortOrder={defaultSortOrder}
        isSubmitting={isSubmitting}
        serverError={serverError}
        onClose={onClose}
        onSubmitValues={onSubmitValues}
      />
    </Modal>
  );
}
