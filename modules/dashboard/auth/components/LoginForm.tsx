'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2, LockKeyhole } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { isApiError } from '@/lib/api-client';
import { clearAdminToken } from '@/lib/auth';
import { useLoginMutation } from '@/modules/dashboard/auth/auth.hooks';
import {
  loginSchema,
  type LoginFormValues,
} from '@/modules/dashboard/auth/auth.schema';
import { useAdminProfileQuery } from '@/modules/dashboard/profile/profile.hooks';
import {
  buttonPrimaryCls,
  errorCls,
  inputCls,
  labelCls,
} from '@/utils/form-styles';

export type LoginNoticeReason = 'expired' | 'unavailable' | null;

interface LoginFormProps {
  initialReason?: LoginNoticeReason;
}

export function LoginForm({ initialReason = null }: LoginFormProps) {
  const router = useRouter();
  const loginMutation = useLoginMutation();
  const { data: studioProfile } = useAdminProfileQuery();

  const brandTitle =
    studioProfile?.brand_name && studioProfile.brand_name !== 'Brian'
      ? studioProfile.brand_name
      : studioProfile?.full_name || 'Brian Chandra';
  const brandTagline = studioProfile?.tagline_admin?.trim() || null;

  const [values, setValues] = useState<LoginFormValues>({
    username: '',
    password: '',
  });
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof LoginFormValues, string>>
  >({});
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (initialReason === 'expired') {
      clearAdminToken();
    }
  }, [initialReason]);

  const noticeText =
    initialReason === 'expired'
      ? 'Sesi admin Anda telah berakhir atau tidak lagi valid. Silakan masuk kembali.'
      : initialReason === 'unavailable'
        ? 'Tidak dapat memverifikasi sesi saat ini. Silakan masuk ulang.'
        : null;

  const submitError = loginMutation.error
    ? isApiError(loginMutation.error)
      ? loginMutation.error.message
      : 'Terjadi kendala saat masuk. Silakan coba lagi.'
    : null;

  const handleFieldChange = (field: keyof LoginFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (loginMutation.isError) {
      loginMutation.reset();
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsed = loginSchema.safeParse(values);
    if (!parsed.success) {
      const nextErrors: Partial<Record<keyof LoginFormValues, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === 'username' || key === 'password') {
          if (!nextErrors[key]) {
            nextErrors[key] = issue.message;
          }
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    loginMutation.mutate(parsed.data, {
      onSuccess: () => {
        router.replace('/dashboard');
        router.refresh();
      },
    });
  };

  return (
    <div className="grid min-h-dvh grid-cols-1 bg-canvas lg:grid-cols-12">
      <aside className="relative flex min-h-[300px] flex-col justify-between overflow-hidden border-b border-border bg-[#0b111e] lg:col-span-7 lg:min-h-dvh lg:border-r lg:border-b-0">
        <Image
          src="/images/login-showcase.jpg"
          alt="Kamera dan lensa studio fotografi Brian Chandra dalam pencahayaan biru netral"
          fill
          priority
          sizes="(min-width: 1024px) 58vw, 100vw"
          className="object-cover object-center"
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0b111e]/95 via-[#0b111e]/45 to-[#0b111e]/40"
        />

        <div className="relative z-10 flex items-center justify-between px-7 py-7 sm:px-12 sm:py-9">
          <Link
            href="/"
            className="inline-flex items-center transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4b483]"
          >
            <BrandLogo
              variant="full"
              tone="on-dark"
              size="md"
              title={brandTitle}
              subtitle={brandTagline}
              wrapText
            />
          </Link>
        </div>

        <div className="relative z-10 max-w-xl space-y-5 px-7 pt-16 pb-8 sm:px-12 sm:pb-12">
          <div className="h-px w-12 bg-[#d4b483]" aria-hidden="true" />
          <h1 className="font-serif text-3xl leading-[1.14] font-normal tracking-tight text-[#f8fafc] sm:text-5xl">
            Ruang kurasi arsip fotografi, proyek, dan tautan klien pribadi.
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-[#f1f5f9]/80">
            Kelola informasi studio, katalog acara dan pernikahan, media proyek,
            serta kontrol akses tautan klien dalam satu panel terpadu.
          </p>
        </div>
      </aside>

      <main className="flex flex-col justify-between px-6 py-7 sm:px-12 sm:py-9 lg:col-span-5">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-ink-muted transition-colors hover:text-primary-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Halaman Publik</span>
          </Link>
          <ThemeToggle variant="pill" />
        </div>

        <div className="mx-auto my-10 w-full max-w-md rounded-[var(--radius-lg)] border border-border bg-surface p-7 shadow-[0_12px_32px_rgba(15,23,42,0.06)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.35)] sm:p-9">
          <div className="space-y-1.5">
            <h2 className="text-2xl font-semibold tracking-tight text-ink">
              Masuk ke Dasbor Studio
            </h2>
            <p className="text-sm text-ink-muted">
              Masukkan nama pengguna dan kata sandi pengelola untuk melanjutkan.
            </p>
          </div>

          {noticeText ? (
            <div
              role="status"
              className="mt-6 flex items-start gap-2.5 rounded-[var(--radius-sm)] border border-warning/35 bg-warning-soft px-3.5 py-3 text-xs leading-relaxed text-warning"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{noticeText}</span>
            </div>
          ) : null}

          {submitError ? (
            <div
              role="alert"
              className="mt-6 flex items-start gap-2.5 rounded-[var(--radius-sm)] border border-danger/35 bg-danger-soft px-3.5 py-3 text-xs leading-relaxed text-danger"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <div>
              <label htmlFor="username" className={labelCls}>
                Nama pengguna
              </label>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                value={values.username}
                onChange={(e) => handleFieldChange('username', e.target.value)}
                disabled={loginMutation.isPending}
                aria-invalid={Boolean(fieldErrors.username)}
                aria-describedby={
                  fieldErrors.username ? 'username-error' : undefined
                }
                placeholder="Masukkan nama pengguna"
                className={inputCls}
              />
              {fieldErrors.username ? (
                <p id="username-error" className={errorCls}>
                  {fieldErrors.username}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="password" className={labelCls}>
                Kata sandi
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={values.password}
                  onChange={(e) => handleFieldChange('password', e.target.value)}
                  disabled={loginMutation.isPending}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={
                    fieldErrors.password ? 'password-error' : undefined
                  }
                  placeholder="Masukkan kata sandi"
                  className={`${inputCls} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  disabled={loginMutation.isPending}
                  aria-label={
                    showPassword
                      ? 'Sembunyikan kata sandi'
                      : 'Tampilkan kata sandi'
                  }
                  className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-ink-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {fieldErrors.password ? (
                <p id="password-error" className={errorCls}>
                  {fieldErrors.password}
                </p>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={loginMutation.isPending}
              className={`${buttonPrimaryCls} w-full`}
            >
              {loginMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Memeriksa kredensial...</span>
                </>
              ) : (
                <>
                  <LockKeyhole className="h-4 w-4" aria-hidden="true" />
                  <span>Masuk ke Dasbor</span>
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-ink-muted lg:text-left">
          Akses terbatas khusus pengelola studio Brian Chandra.
        </p>
      </main>
    </div>
  );
}
