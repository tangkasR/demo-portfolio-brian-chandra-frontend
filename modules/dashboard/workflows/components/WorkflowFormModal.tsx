'use client';

import { useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { Modal } from '@/components/Modal';
import { StatusBanner } from '@/components/StatusFeedback';
import {
  workflowFormSchema,
  type AdminWorkflow,
  type WorkflowFormValues,
} from '@/modules/dashboard/workflows/workflows.schema';
import {
  buttonPrimaryCls,
  buttonSecondaryCls,
  errorCls,
  inputCls,
  labelCls,
  numberInputCls,
  textareaCls,
} from '@/utils/form-styles';

interface WorkflowFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingItem: AdminWorkflow | null;
  defaultStepNumber: number;
  isSubmitting: boolean;
  serverError: string | null;
  onSubmitValues: (values: WorkflowFormValues) => void;
}

function WorkflowFormBody({
  editingItem,
  defaultStepNumber,
  isSubmitting,
  serverError,
  onClose,
  onSubmitValues,
}: Omit<WorkflowFormModalProps, 'isOpen'>) {
  const [stepNumber, setStepNumber] = useState(
    String(editingItem?.step_number ?? defaultStepNumber),
  );
  const [title, setTitle] = useState(editingItem?.title ?? '');
  const [description, setDescription] = useState(editingItem?.description ?? '');
  const [errors, setErrors] = useState<
    Partial<Record<'step_number' | 'title' | 'description', string>>
  >({});

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsed = workflowFormSchema.safeParse({
      step_number: stepNumber,
      title,
      description,
    });

    if (!parsed.success) {
      const nextErrors: Partial<
        Record<'step_number' | 'title' | 'description', string>
      > = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (
          (key === 'step_number' || key === 'title' || key === 'description') &&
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div>
          <label htmlFor="workflow-step-number" className={labelCls}>
            Langkah Ke
          </label>
          <input
            id="workflow-step-number"
            type="number"
            min={1}
            step={1}
            value={stepNumber}
            onChange={(e) => {
              setStepNumber(e.target.value);
              if (errors.step_number) {
                setErrors((p) => ({ ...p, step_number: undefined }));
              }
            }}
            disabled={isSubmitting}
            className={numberInputCls}
          />
          {errors.step_number ? (
            <p className={errorCls}>{errors.step_number}</p>
          ) : null}
        </div>

        <div className="sm:col-span-3">
          <label htmlFor="workflow-title" className={labelCls}>
            Judul Tahapan
          </label>
          <input
            id="workflow-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title) setErrors((p) => ({ ...p, title: undefined }));
            }}
            disabled={isSubmitting}
            placeholder="Contoh: Konsultasi & Booking"
            className={inputCls}
          />
          {errors.title ? <p className={errorCls}>{errors.title}</p> : null}
        </div>
      </div>

      <div>
        <label htmlFor="workflow-description" className={labelCls}>
          Deskripsi Tahapan
        </label>
        <textarea
          id="workflow-description"
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            if (errors.description) {
              setErrors((p) => ({ ...p, description: undefined }));
            }
          }}
          disabled={isSubmitting}
          placeholder="Jelaskan apa yang dilakukan pada tahapan ini..."
          className={textareaCls}
        />
        {errors.description ? (
          <p className={errorCls}>{errors.description}</p>
        ) : null}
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
            <span>Tambah Tahapan</span>
          )}
        </button>
      </div>
    </form>
  );
}

export function WorkflowFormModal({
  isOpen,
  onClose,
  editingItem,
  defaultStepNumber,
  isSubmitting,
  serverError,
  onSubmitValues,
}: WorkflowFormModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!isSubmitting) onClose();
      }}
      title={editingItem ? 'Ubah Tahapan Alur Kerja' : 'Tambah Tahapan Baru'}
      description="Susun langkah proses kerja studio secara berurutan."
      closeOnBackdrop={!isSubmitting}
      closeOnEscape={!isSubmitting}
    >
      <WorkflowFormBody
        key={editingItem?.id ?? `new-${defaultStepNumber}`}
        editingItem={editingItem}
        defaultStepNumber={defaultStepNumber}
        isSubmitting={isSubmitting}
        serverError={serverError}
        onClose={onClose}
        onSubmitValues={onSubmitValues}
      />
    </Modal>
  );
}
