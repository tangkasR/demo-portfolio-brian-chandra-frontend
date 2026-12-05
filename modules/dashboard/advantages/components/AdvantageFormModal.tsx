'use client';

import { useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { Modal } from '@/components/Modal';
import { StatusBanner } from '@/components/StatusFeedback';
import {
  advantageFormSchema,
  type AdminAdvantage,
  type AdvantageFormValues,
} from '@/modules/dashboard/advantages/advantages.schema';
import {
  buttonPrimaryCls,
  buttonSecondaryCls,
  errorCls,
  inputCls,
  labelCls,
  numberInputCls,
  textareaCls,
} from '@/utils/form-styles';

interface AdvantageFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingItem: AdminAdvantage | null;
  defaultSortOrder: number;
  isSubmitting: boolean;
  serverError: string | null;
  onSubmitValues: (values: AdvantageFormValues) => void;
}

function AdvantageFormBody({
  editingItem,
  defaultSortOrder,
  isSubmitting,
  serverError,
  onClose,
  onSubmitValues,
}: Omit<AdvantageFormModalProps, 'isOpen'>) {
  const [pointText, setPointText] = useState(editingItem?.point_text ?? '');
  const [description, setDescription] = useState(editingItem?.description ?? '');
  const [sortOrder, setSortOrder] = useState(
    String(editingItem?.sort_order ?? defaultSortOrder),
  );
  const [isActive, setIsActive] = useState(editingItem?.is_active ?? true);
  const [errors, setErrors] = useState<
    Partial<Record<'point_text' | 'description' | 'sort_order', string>>
  >({});

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsed = advantageFormSchema.safeParse({
      point_text: pointText,
      description,
      sort_order: sortOrder,
      is_active: isActive,
    });

    if (!parsed.success) {
      const nextErrors: Partial<
        Record<'point_text' | 'description' | 'sort_order', string>
      > = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (
          (key === 'point_text' ||
            key === 'description' ||
            key === 'sort_order') &&
          !nextErrors[key]
        ) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onSubmitValues(parsed.data);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {serverError ? <StatusBanner variant="error" message={serverError} /> : null}

      <div>
        <label htmlFor="advantage-point" className={labelCls}>
          Poin Keunggulan
        </label>
        <input
          id="advantage-point"
          type="text"
          value={pointText}
          onChange={(e) => {
            setPointText(e.target.value);
            if (errors.point_text) {
              setErrors((p) => ({ ...p, point_text: undefined }));
            }
          }}
          disabled={isSubmitting}
          placeholder="Contoh: Pengerjaan tepat waktu dengan kurasi foto rapi"
          className={inputCls}
        />
        {errors.point_text ? (
          <p className={errorCls}>{errors.point_text}</p>
        ) : null}
      </div>

      <div>
        <label htmlFor="advantage-description" className={labelCls}>
          Penjelasan
        </label>
        <textarea
          id="advantage-description"
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            if (errors.description) {
              setErrors((p) => ({ ...p, description: undefined }));
            }
          }}
          disabled={isSubmitting}
          placeholder="Jelaskan nilai tambah bagi klien..."
          className={textareaCls}
        />
        {errors.description ? (
          <p className={errorCls}>{errors.description}</p>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-end">
        <div>
          <label htmlFor="advantage-sort-order" className={labelCls}>
            Urutan Tampil
          </label>
          <input
            id="advantage-sort-order"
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
              <span>Menyimpan...</span>
            </>
          ) : editingItem ? (
            <span>Simpan Perubahan</span>
          ) : (
            <span>Tambah Keunggulan</span>
          )}
        </button>
      </div>
    </form>
  );
}

export function AdvantageFormModal({
  isOpen,
  onClose,
  editingItem,
  defaultSortOrder,
  isSubmitting,
  serverError,
  onSubmitValues,
}: AdvantageFormModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!isSubmitting) onClose();
      }}
      title={editingItem ? 'Ubah Keunggulan' : 'Tambah Keunggulan Baru'}
      description="Atur poin keunggulan yang tampil pada Section 3 lookbook."
      closeOnBackdrop={!isSubmitting}
      closeOnEscape={!isSubmitting}
    >
      <AdvantageFormBody
        key={editingItem?.id ?? `new-${defaultSortOrder}`}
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
