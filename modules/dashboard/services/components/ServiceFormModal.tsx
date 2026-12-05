'use client';

import { useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { Modal } from '@/components/Modal';
import { StatusBanner } from '@/components/StatusFeedback';
import {
  serviceFormSchema,
  type AdminService,
  type ServiceFormValues,
} from '@/modules/dashboard/services/services.schema';
import {
  buttonPrimaryCls,
  buttonSecondaryCls,
  errorCls,
  inputCls,
  labelCls,
  numberInputCls,
  textareaCls,
} from '@/utils/form-styles';

interface ServiceFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingItem: AdminService | null;
  defaultSortOrder: number;
  isSubmitting: boolean;
  serverError: string | null;
  onSubmitValues: (values: ServiceFormValues) => void;
}

function ServiceFormBody({
  editingItem,
  defaultSortOrder,
  isSubmitting,
  serverError,
  onClose,
  onSubmitValues,
}: Omit<ServiceFormModalProps, 'isOpen'>) {
  const [title, setTitle] = useState(editingItem?.title ?? '');
  const [description, setDescription] = useState(editingItem?.description ?? '');
  const [sortOrder, setSortOrder] = useState(
    String(editingItem?.sort_order ?? defaultSortOrder),
  );
  const [isActive, setIsActive] = useState(editingItem?.is_active ?? true);
  const [errors, setErrors] = useState<
    Partial<Record<'title' | 'description' | 'sort_order', string>>
  >({});

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsed = serviceFormSchema.safeParse({
      title,
      description,
      sort_order: sortOrder,
      is_active: isActive,
    });

    if (!parsed.success) {
      const nextErrors: Partial<
        Record<'title' | 'description' | 'sort_order', string>
      > = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (
          (key === 'title' || key === 'description' || key === 'sort_order') &&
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
        <label htmlFor="service-title" className={labelCls}>
          Nama Layanan
        </label>
        <input
          id="service-title"
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) setErrors((p) => ({ ...p, title: undefined }));
          }}
          disabled={isSubmitting}
          placeholder="Contoh: Wedding Photography"
          className={inputCls}
        />
        {errors.title ? <p className={errorCls}>{errors.title}</p> : null}
      </div>

      <div>
        <label htmlFor="service-description" className={labelCls}>
          Deskripsi
        </label>
        <textarea
          id="service-description"
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            if (errors.description) {
              setErrors((p) => ({ ...p, description: undefined }));
            }
          }}
          disabled={isSubmitting}
          placeholder="Jelaskan cakupan liputan layanan..."
          className={textareaCls}
        />
        {errors.description ? (
          <p className={errorCls}>{errors.description}</p>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-end">
        <div>
          <label htmlFor="service-sort-order" className={labelCls}>
            Urutan Tampil
          </label>
          <input
            id="service-sort-order"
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
            <span>Tambah Layanan</span>
          )}
        </button>
      </div>
    </form>
  );
}

export function ServiceFormModal({
  isOpen,
  onClose,
  editingItem,
  defaultSortOrder,
  isSubmitting,
  serverError,
  onSubmitValues,
}: ServiceFormModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!isSubmitting) onClose();
      }}
      title={editingItem ? 'Ubah Layanan' : 'Tambah Layanan Baru'}
      description="Atur informasi layanan yang tampil pada Section 2 lookbook."
      closeOnBackdrop={!isSubmitting}
      closeOnEscape={!isSubmitting}
    >
      <ServiceFormBody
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
