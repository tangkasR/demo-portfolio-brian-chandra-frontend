'use client';

import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import Image from 'next/image';
import { Loader2, Save, Trash2, Upload } from 'lucide-react';
import {
  useAdminSession,
  useCurrentMenuTitle,
} from '@/components/AdminSessionProvider';
import {
  AccessDeniedView,
  DashboardListSkeleton,
  StatusBanner,
} from '@/components/StatusFeedback';
import { isApiError } from '@/lib/api-client';
import {
  useAdminProfileQuery,
  useUpsertProfileMutation,
} from '@/modules/dashboard/profile/profile.hooks';
import {
  profileFormSchema,
  type AdminProfile,
  type ProfileFormValues,
} from '@/modules/dashboard/profile/profile.schema';
import {
  buttonDangerSubtleCls,
  buttonPrimaryCls,
  buttonSecondaryCls,
  errorCls,
  helperTextCls,
  inputCls,
  labelCls,
  textareaCls,
} from '@/utils/form-styles';
import { validateImageFile } from '@/utils/image-validation';

function mapProfileToFormValues(profile?: AdminProfile | null): ProfileFormValues {
  return {
    brand_name: profile?.brand_name ?? '',
    full_name: profile?.full_name ?? '',
    tagline: profile?.tagline ?? '',
    tagline_admin: profile?.tagline_admin ?? '',
    bio: profile?.bio ?? '',
    email: profile?.email ?? '',
    phone_whatsapp: profile?.phone_whatsapp ?? '',
    city: profile?.city ?? '',
    instagram_url: profile?.instagram_url ?? '',
    youtube_url: profile?.youtube_url ?? '',
    tiktok_url: profile?.tiktok_url ?? '',
  };
}

function ProfileFormEditor({
  profile,
  canUpdate,
}: {
  profile?: AdminProfile | null;
  canUpdate: boolean;
}) {
  const upsertMutation = useUpsertProfileMutation();

  const [values, setValues] = useState<ProfileFormValues>(() =>
    mapProfileToFormValues(profile),
  );
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof ProfileFormValues, string>>
  >({});
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<
    'save' | 'upload_image' | 'remove_image' | null
  >(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFieldChange = (field: keyof ProfileFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (feedback) {
      setFeedback(null);
    }
  };

  const validateProfileFields = (): ProfileFormValues | null => {
    const parsed = profileFormSchema.safeParse(values);
    if (!parsed.success) {
      const nextErrors: Partial<Record<keyof ProfileFormValues, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ProfileFormValues | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return null;
    }

    setFieldErrors({});
    return parsed.data;
  };

  const handleFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = '';
    if (!file) {
      return;
    }

    const validationError = validateImageFile(file);
    if (validationError) {
      setImageError(validationError);
      setSelectedFile(null);
      setPreviewUrl(null);
      return;
    }

    setImageError(null);
    setFeedback(null);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleUploadImage = () => {
    if (!selectedFile) {
      setImageError('Pilih berkas gambar terlebih dahulu.');
      return;
    }

    const validValues = validateProfileFields();
    if (!validValues) {
      setFeedback({
        variant: 'error',
        message:
          'Lengkapi Nama Lengkap, Biografi Singkat, dan Email Kontak sebelum mengunggah foto profil.',
      });
      return;
    }

    setPendingAction('upload_image');
    upsertMutation.mutate(
      { values: validValues, imageFile: selectedFile },
      {
        onSuccess: () => {
          setPendingAction(null);
          setSelectedFile(null);
          setPreviewUrl(null);
          setImageError(null);
          setFeedback({
            variant: 'success',
            message: 'Foto profil berhasil diunggah dan disimpan.',
          });
        },
        onError: (err) => {
          setPendingAction(null);
          setImageError(
            isApiError(err)
              ? err.message
              : 'Gagal mengunggah foto profil. Silakan coba lagi.',
          );
        },
      },
    );
  };

  const handleRemoveExistingImage = () => {
    const validValues = validateProfileFields();
    if (!validValues) {
      setFeedback({
        variant: 'error',
        message:
          'Lengkapi isian profil wajib terlebih dahulu sebelum menghapus foto profil.',
      });
      return;
    }

    setPendingAction('remove_image');
    upsertMutation.mutate(
      { values: validValues, removeProfileImage: true },
      {
        onSuccess: () => {
          setPendingAction(null);
          setSelectedFile(null);
          setPreviewUrl(null);
          setImageError(null);
          setFeedback({
            variant: 'success',
            message: 'Foto profil berhasil dihapus.',
          });
        },
        onError: (err) => {
          setPendingAction(null);
          setImageError(
            isApiError(err) ? err.message : 'Gagal menghapus foto profil.',
          );
        },
      },
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validValues = validateProfileFields();
    if (!validValues) {
      setFeedback({
        variant: 'error',
        message: 'Periksa kembali isian formulir yang masih belum valid.',
      });
      return;
    }

    setPendingAction('save');
    upsertMutation.mutate(
      {
        values: validValues,
        imageFile: selectedFile,
      },
      {
        onSuccess: () => {
          setPendingAction(null);
          if (selectedFile) {
            setSelectedFile(null);
            setPreviewUrl(null);
            setImageError(null);
          }
          setFeedback({
            variant: 'success',
            message: selectedFile
              ? 'Informasi profil studio dan foto profil berhasil disimpan.'
              : 'Informasi profil studio berhasil disimpan.',
          });
        },
        onError: (err) => {
          setPendingAction(null);
          setFeedback({
            variant: 'error',
            message: isApiError(err)
              ? err.message
              : 'Gagal menyimpan informasi profil.',
          });
        },
      },
    );
  };

  const isMutating = upsertMutation.isPending;
  const displayedImageUrl = previewUrl || profile?.profile_image_url || null;

  return (
    <div className="space-y-6">
      {!canUpdate ? (
        <StatusBanner
          variant="warning"
          message="Anda membuka profil dalam mode baca saja. Izin profile:update diperlukan untuk mengubah data atau mengunggah foto profil."
        />
      ) : null}

      {feedback ? (
        <StatusBanner
          variant={feedback.variant}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-label="Foto profil fotografer"
          className="space-y-4 rounded-[var(--radius-md)] border border-border bg-surface p-4 sm:p-6 lg:col-span-4"
        >
          <div>
            <h2 className="text-base font-semibold text-ink">Foto Profil</h2>
            <p className="mt-1 text-xs text-ink-muted">
              Ditampilkan pada bagian Tentang Fotografer di halaman publik dan
              portofolio klien.
            </p>
          </div>

          <div className="relative mx-auto aspect-[4/5] w-full max-w-xs overflow-hidden rounded-[var(--radius-md)] border border-border bg-surface-subtle lg:max-w-none">
            {displayedImageUrl ? (
              <Image
                src={displayedImageUrl}
                alt={`Foto profil ${values.full_name || 'Brian Chandra'}`}
                fill
                unoptimized
                sizes="(min-width: 1024px) 28vw, 100vw"
                className="object-cover object-center"
              />
            ) : (
              <div className="flex h-full items-center justify-center px-6 text-center text-xs text-ink-muted">
                Belum ada foto profil yang diunggah.
              </div>
            )}
          </div>

          {canUpdate ? (
            <div className="space-y-3">
              <label htmlFor="profile-image-input" className={labelCls}>
                Pilih foto baru (JPG, PNG, WebP — otomatis &le; 3 MB)
              </label>
              <input
                id="profile-image-input"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileSelect}
                disabled={isMutating}
                className="block w-full cursor-pointer text-xs text-ink-muted file:mr-3 file:cursor-pointer file:rounded-[var(--radius-sm)] file:border file:border-border-strong file:bg-surface-subtle file:px-3 file:py-2 file:text-xs file:font-medium file:text-ink hover:file:bg-border/40"
              />
              {imageError ? <p className={errorCls}>{imageError}</p> : null}

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleUploadImage}
                  disabled={!selectedFile || isMutating}
                  className={`${buttonPrimaryCls} w-full`}
                >
                  {isMutating && pendingAction === 'upload_image' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Mengunggah Foto...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" aria-hidden="true" />
                      <span>Unggah Foto Profil</span>
                    </>
                  )}
                </button>

                {selectedFile ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFile(null);
                      setPreviewUrl(null);
                      setImageError(null);
                    }}
                    disabled={isMutating}
                    className={`${buttonSecondaryCls} w-full`}
                  >
                    Batalkan Pilihan
                  </button>
                ) : profile?.profile_image_url ? (
                  <button
                    type="button"
                    onClick={handleRemoveExistingImage}
                    disabled={isMutating}
                    className={`${buttonDangerSubtleCls} w-full`}
                  >
                    {isMutating && pendingAction === 'remove_image' ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Menghapus Foto...</span>
                      </>
                    ) : (
                      <>
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        <span>Hapus Foto Profil</span>
                      </>
                    )}
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}
        </section>

        <section
          aria-label="Formulir informasi personal"
          className="rounded-[var(--radius-md)] border border-border bg-surface p-4 sm:p-6 lg:col-span-8"
        >
          <fieldset disabled={!canUpdate || isMutating} className="space-y-5">
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="brand_name" className={labelCls}>
                  Nama Brand (Opsional)
                </label>
                <input
                  id="brand_name"
                  name="brand_name"
                  type="text"
                  value={values.brand_name}
                  onChange={(e) => handleFieldChange('brand_name', e.target.value)}
                  disabled={isMutating}
                  placeholder="Contoh: Brian"
                  className={inputCls}
                />
                {fieldErrors.brand_name ? (
                  <p className={errorCls}>{fieldErrors.brand_name}</p>
                ) : null}
              </div>

              <div>
                <label htmlFor="full_name" className={labelCls}>
                  Nama Lengkap *
                </label>
                <input
                  id="full_name"
                  name="full_name"
                  type="text"
                  value={values.full_name}
                  onChange={(e) => handleFieldChange('full_name', e.target.value)}
                  disabled={isMutating}
                  placeholder="Contoh: Brian Chandra"
                  className={inputCls}
                />
                {fieldErrors.full_name ? (
                  <p className={errorCls}>{fieldErrors.full_name}</p>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="tagline" className={labelCls}>
                  Tagline Publik
                </label>
                <input
                  id="tagline"
                  name="tagline"
                  type="text"
                  value={values.tagline}
                  onChange={(e) => handleFieldChange('tagline', e.target.value)}
                  disabled={isMutating}
                  placeholder="Contoh: Event & Wedding Photographer"
                  className={inputCls}
                />
                <p className={helperTextCls}>
                  Ditampilkan pada header &amp; halaman pembuka portofolio publik.
                </p>
                {fieldErrors.tagline ? (
                  <p className={errorCls}>{fieldErrors.tagline}</p>
                ) : null}
              </div>

              <div>
                <label htmlFor="tagline_admin" className={labelCls}>
                  Tagline Admin
                </label>
                <input
                  id="tagline_admin"
                  name="tagline_admin"
                  type="text"
                  value={values.tagline_admin}
                  onChange={(e) =>
                    handleFieldChange('tagline_admin', e.target.value)
                  }
                  disabled={isMutating}
                  placeholder="Contoh: Studio Portfolio & Client Gallery CMS"
                  className={inputCls}
                />
                <p className={helperTextCls}>
                  Ditampilkan di bawah nama brand pada bilah samping &amp; login
                  dasbor admin.
                </p>
                {fieldErrors.tagline_admin ? (
                  <p className={errorCls}>{fieldErrors.tagline_admin}</p>
                ) : null}
              </div>
            </div>

            <div>
              <label htmlFor="bio" className={labelCls}>
                Biografi Singkat *
              </label>
              <textarea
                id="bio"
                name="bio"
                value={values.bio}
                onChange={(e) => handleFieldChange('bio', e.target.value)}
                disabled={isMutating}
                placeholder="Ceritakan pendekatan editorial fotografi Anda..."
                className={textareaCls}
              />
              {fieldErrors.bio ? (
                <p className={errorCls}>{fieldErrors.bio}</p>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div>
                <label htmlFor="email" className={labelCls}>
                  Email Kontak *
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={values.email}
                  onChange={(e) => handleFieldChange('email', e.target.value)}
                  disabled={isMutating}
                  placeholder="nama@domain.com"
                  className={inputCls}
                />
                {fieldErrors.email ? (
                  <p className={errorCls}>{fieldErrors.email}</p>
                ) : null}
              </div>

              <div>
                <label htmlFor="phone_whatsapp" className={labelCls}>
                  Nomor WhatsApp
                </label>
                <input
                  id="phone_whatsapp"
                  name="phone_whatsapp"
                  type="tel"
                  value={values.phone_whatsapp}
                  onChange={(e) =>
                    handleFieldChange('phone_whatsapp', e.target.value)
                  }
                  disabled={isMutating}
                  placeholder="6281234567890"
                  className={inputCls}
                />
                <p className={helperTextCls}>Gunakan kode negara, mis. 62812...</p>
                {fieldErrors.phone_whatsapp ? (
                  <p className={errorCls}>{fieldErrors.phone_whatsapp}</p>
                ) : null}
              </div>

              <div>
                <label htmlFor="city" className={labelCls}>
                  Kota / Lokasi
                </label>
                <input
                  id="city"
                  name="city"
                  type="text"
                  value={values.city}
                  onChange={(e) => handleFieldChange('city', e.target.value)}
                  disabled={isMutating}
                  placeholder="Yogyakarta"
                  className={inputCls}
                />
                {fieldErrors.city ? (
                  <p className={errorCls}>{fieldErrors.city}</p>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 border-t border-border pt-5 sm:grid-cols-3">
              <div>
                <label htmlFor="instagram_url" className={labelCls}>
                  Tautan Instagram
                </label>
                <input
                  id="instagram_url"
                  name="instagram_url"
                  type="url"
                  value={values.instagram_url}
                  onChange={(e) =>
                    handleFieldChange('instagram_url', e.target.value)
                  }
                  disabled={isMutating}
                  placeholder="https://instagram.com/..."
                  className={inputCls}
                />
                {fieldErrors.instagram_url ? (
                  <p className={errorCls}>{fieldErrors.instagram_url}</p>
                ) : null}
              </div>

              <div>
                <label htmlFor="youtube_url" className={labelCls}>
                  Tautan YouTube
                </label>
                <input
                  id="youtube_url"
                  name="youtube_url"
                  type="url"
                  value={values.youtube_url}
                  onChange={(e) => handleFieldChange('youtube_url', e.target.value)}
                  disabled={isMutating}
                  placeholder="https://youtube.com/..."
                  className={inputCls}
                />
                {fieldErrors.youtube_url ? (
                  <p className={errorCls}>{fieldErrors.youtube_url}</p>
                ) : null}
              </div>

              <div>
                <label htmlFor="tiktok_url" className={labelCls}>
                  Tautan TikTok
                </label>
                <input
                  id="tiktok_url"
                  name="tiktok_url"
                  type="url"
                  value={values.tiktok_url}
                  onChange={(e) => handleFieldChange('tiktok_url', e.target.value)}
                  disabled={isMutating}
                  placeholder="https://tiktok.com/@..."
                  className={inputCls}
                />
                {fieldErrors.tiktok_url ? (
                  <p className={errorCls}>{fieldErrors.tiktok_url}</p>
                ) : null}
              </div>
            </div>

            {canUpdate ? (
              <div className="flex justify-end border-t border-border pt-5">
                <button
                  type="submit"
                  disabled={isMutating}
                  className={`${buttonPrimaryCls} w-full sm:w-auto`}
                >
                  {isMutating && pendingAction === 'save' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Menyimpan Profil...</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" aria-hidden="true" />
                      <span>Simpan Perubahan Profil</span>
                    </>
                  )}
                </button>
              </div>
            ) : null}
          </form>
          </fieldset>
        </section>
      </div>
    </div>
  );
}

function ProfilePageContent({ canUpdate }: { canUpdate: boolean }) {
  const pageTitle = useCurrentMenuTitle('Profil Fotografer');
  const { data, isLoading, isError, error, refetch } = useAdminProfileQuery();

  if (isError && isApiError(error) && error.status === 403) {
    return <AccessDeniedView requiredPermission="profile:read" />;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="border-b border-border pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          {pageTitle}
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          Perbarui identitas personal, kontak pemesanan, tautan media sosial,
          dan foto profil studio.
        </p>
      </header>

      {isLoading ? (
        <DashboardListSkeleton rows={5} />
      ) : isError ? (
        <div className="space-y-4">
          <StatusBanner
            variant="error"
            message={
              isApiError(error)
                ? error.message
                : 'Gagal memuat data profil studio.'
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
      ) : (
        <ProfileFormEditor
          key={data?.updated_at || data?.full_name || 'profile-form'}
          profile={data}
          canUpdate={canUpdate}
        />
      )}
    </div>
  );
}

export function ProfilePage() {
  const { can } = useAdminSession();

  if (!can('profile:read')) {
    return <AccessDeniedView requiredPermission="profile:read" />;
  }

  return <ProfilePageContent canUpdate={can('profile:update')} />;
}
