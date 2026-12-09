'use client';

import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, KeyRound, Loader2 } from 'lucide-react';
import { Modal } from '@/components/Modal';
import { StatusBanner } from '@/components/StatusFeedback';
import {
  resetPasswordFormSchema,
  type AdminUserRecord,
} from '@/modules/dashboard/users/users.schema';
import {
  buttonPrimaryCls,
  buttonSecondaryCls,
  errorCls,
  inputCls,
  labelCls,
} from '@/utils/form-styles';

interface ResetPasswordModalProps {
  user: AdminUserRecord | null;
  onClose: () => void;
  isSubmitting: boolean;
  serverError: string | null;
  onSubmitPassword: (newPassword: string) => void;
}

export function ResetPasswordModal({
  user,
  onClose,
  isSubmitting,
  serverError,
  onSubmitPassword,
}: ResetPasswordModalProps) {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    new_password?: string;
    confirm_password?: string;
  }>({});

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsed = resetPasswordFormSchema.safeParse({
      new_password: newPassword,
      confirm_password: confirmPassword,
    });

    if (!parsed.success) {
      const next: { new_password?: string; confirm_password?: string } = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === 'new_password' && !next.new_password) {
          next.new_password = issue.message;
        }
        if (key === 'confirm_password' && !next.confirm_password) {
          next.confirm_password = issue.message;
        }
      }
      setFieldErrors(next);
      return;
    }

    setFieldErrors({});
    onSubmitPassword(parsed.data.new_password);
  };

  return (
    <Modal
      isOpen={Boolean(user)}
      onClose={() => {
        if (!isSubmitting) onClose();
      }}
      closeOnBackdrop={!isSubmitting}
      closeOnEscape={!isSubmitting}
      size="sm"
      title={`Atur Ulang Kata Sandi — ${user?.username ?? ''}`}
      description="Setelah kata sandi direset, seluruh sesi login aktif pengguna ini akan langsung dicabut."
      footer={
        <>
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
            form="reset-password-form"
            disabled={isSubmitting}
            className={buttonPrimaryCls}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Menyimpan...</span>
              </>
            ) : (
              <>
                <KeyRound className="h-4 w-4" aria-hidden="true" />
                <span>Reset Kata Sandi</span>
              </>
            )}
          </button>
        </>
      }
    >
      <form
        id="reset-password-form"
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4"
      >
        {serverError ? <StatusBanner variant="error" message={serverError} /> : null}

        <div>
          <label htmlFor="reset-new-password" className={labelCls}>
            Kata Sandi Baru *
          </label>
          <div className="relative">
            <input
              id="reset-new-password"
              type={showPassword ? 'text' : 'password'}
              value={newPassword}
              disabled={isSubmitting}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (fieldErrors.new_password) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    new_password: undefined,
                  }));
                }
              }}
              placeholder="Minimal 8 karakter"
              className={`${inputCls} pr-10`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                showPassword
                  ? 'Sembunyikan kata sandi'
                  : 'Tampilkan kata sandi'
              }
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-ink-muted hover:text-ink"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {fieldErrors.new_password ? (
            <p className={errorCls}>{fieldErrors.new_password}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="reset-confirm-password" className={labelCls}>
            Ulangi Kata Sandi Baru *
          </label>
          <input
            id="reset-confirm-password"
            type={showPassword ? 'text' : 'password'}
            value={confirmPassword}
            disabled={isSubmitting}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (fieldErrors.confirm_password) {
                setFieldErrors((prev) => ({
                  ...prev,
                  confirm_password: undefined,
                }));
              }
            }}
            placeholder="Ketik ulang kata sandi baru"
            className={inputCls}
          />
          {fieldErrors.confirm_password ? (
            <p className={errorCls}>{fieldErrors.confirm_password}</p>
          ) : null}
        </div>
      </form>
    </Modal>
  );
}
