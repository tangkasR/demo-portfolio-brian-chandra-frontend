'use client';

import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import Image from 'next/image';
import { Loader2, Save, Upload } from 'lucide-react';
import {
  DashboardListSkeleton,
  StatusBanner,
} from '@/components/StatusFeedback';
import { isApiError } from '@/lib/api-client';
import {
  useAdminProfileQuery,
  useUploadProfileImageMutation,
  useUpsertProfileMutation,
} from '@/modules/dashboard/profile/profile.hooks';
import {
  profileFormSchema,
  type AdminProfile,
  type ProfileFormValues,
} from '@/modules/dashboard/profile/profile.schema';
import {
  buttonPrimaryCls,
  buttonSecondaryCls,
  errorCls,
  helperTextCls,
  inputCls,
  labelCls,
  textareaCls,
} from '@/utils/form-styles';
import { validateImageFile } from '@/utils/image-validation';

function mapProfileToFormValues(profile?: AdminProfile): ProfileFormValues {
  return {
    brand_name: profile?.brand_name ?? '',
    full_name: profile?.full_name ?? '',
    tagline: profile?.tagline ?? '',
    bio: profile?.bio ?? '',
    email: profile?.email ?? '',
    phone_whatsapp: profile?.phone_whatsapp ?? '',
    city: profile?.city ?? '',
    instagram_url: profile?.instagram_url ?? '',
    youtube_url: profile?.youtube_url ?? '',
    tiktok_url: profile?.tiktok_url ?? '',
  };
}

function ProfileFormEditor({ profile }: { profile?: AdminProfile }) {
  const upsertMutation = useUpsertProfileMutation();
  const uploadMutation = useUploadProfileImageMutation();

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

    uploadMutation.mutate(selectedFile, {
      onSuccess: () => {
        setSelectedFile(null);
        setPreviewUrl(null);
        setImageError(null);
        setFeedback({
          variant: 'success',
          message: 'Foto profil berhasil diperbarui.',
        });
      },
      onError: (err) => {
        setImageError(
          isApiError(err)
            ? err.message
            : 'Gagal mengunggah foto profil. Silakan coba lagi.',
        );
      },
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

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
      setFeedback({
        variant: 'error',
        message: 'Periksa kembali isian formulir yang masih belum valid.',
      });
      return;
    }

    setFieldErrors({});
    upsertMutation.mutate(parsed.data, {
      onSuccess: () => {
        setFeedback({
          variant: 'success',
          message: 'Informasi profil studio berhasil disimpan.',
        });
      },
      onError: (err) => {
        setFeedback({
          variant: 'error',
          message: isApiError(err)
            ? err.message
            : 'Gagal menyimpan informasi profil.',
        });
      },
    });
  };

  const displayedImageUrl = previewUrl || profile?.profile_image_url || null;

  return (
    <div className="space-y-6">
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

          <div className="space-y-3">
            <label htmlFor="profile-image-input" className={labelCls}>
              Pilih foto baru (JPG, PNG, WebP — maks. 5 MB)
            </label>
            <input
              id="profile-image-input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileSelect}
              disabled={uploadMutation.isPending}
              className="block w-full cursor-pointer text-xs text-ink-muted file:mr-3 file:cursor-pointer file:rounded-[var(--radius-sm)] file:border file:border-border-strong file:bg-surface-subtle file:px-3 file:py-2 file:text-xs file:font-medium file:text-ink hover:file:bg-border/40"
            />
            {imageError ? <p className={errorCls}>{imageError}</p> : null}

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={handleUploadImage}
                disabled={!selectedFile || uploadMutation.isPending}
                className={`${buttonPrimaryCls} w-full`}
              >
                {uploadMutation.isPending ? (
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
                  disabled={uploadMutation.isPending}
                  className={`${buttonSecondaryCls} w-full`}
                >
                  Batalkan Pilihan
                </button>
              ) : null}
            </div>
          </div>
        </section>

        <section
          aria-label="Formulir informasi personal"
          className="rounded-[var(--radius-md)] border border-border bg-surface p-4 sm:p-6 lg:col-span-8"
        >
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="brand_name" className={labelCls}>
                  Nama Brand
                </label>
                <input
                  id="brand_name"
                  name="brand_name"
                  type="text"
                  value={values.brand_name}
                  onChange={(e) => handleFieldChange('brand_name', e.target.value)}
                  disabled={upsertMutation.isPending}
                  placeholder="Contoh: Brian"
                  className={inputCls}
                />
                {fieldErrors.brand_name ? (
                  <p className={errorCls}>{fieldErrors.brand_name}</p>
                ) : null}
              </div>

              <div>
                <label htmlFor="full_name" className={labelCls}>
                  Nama Lengkap
                </label>
                <input
                  id="full_name"
                  name="full_name"
                  type="text"
                  value={values.full_name}
                  onChange={(e) => handleFieldChange('full_name', e.target.value)}
                  disabled={upsertMutation.isPending}
                  placeholder="Contoh: Brian Chandra"
                  className={inputCls}
                />
                {fieldErrors.full_name ? (
                  <p className={errorCls}>{fieldErrors.full_name}</p>
                ) : null}
              </div>
            </div>

            <div>
              <label htmlFor="tagline" className={labelCls}>
                Tagline
              </label>
              <input
                id="tagline"
                name="tagline"
                type="text"
                value={values.tagline}
                onChange={(e) => handleFieldChange('tagline', e.target.value)}
                disabled={upsertMutation.isPending}
                placeholder="Contoh: Event & Wedding Photographer"
                className={inputCls}
              />
              {fieldErrors.tagline ? (
                <p className={errorCls}>{fieldErrors.tagline}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="bio" className={labelCls}>
                Biografi Singkat
              </label>
              <textarea
                id="bio"
                name="bio"
                value={values.bio}
                onChange={(e) => handleFieldChange('bio', e.target.value)}
                disabled={upsertMutation.isPending}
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
                  Email Kontak
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={values.email}
                  onChange={(e) => handleFieldChange('email', e.target.value)}
                  disabled={upsertMutation.isPending}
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
                  disabled={upsertMutation.isPending}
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
                  disabled={upsertMutation.isPending}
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
                  disabled={upsertMutation.isPending}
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
                  disabled={upsertMutation.isPending}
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
                  disabled={upsertMutation.isPending}
                  placeholder="https://tiktok.com/@..."
                  className={inputCls}
                />
                {fieldErrors.tiktok_url ? (
                  <p className={errorCls}>{fieldErrors.tiktok_url}</p>
                ) : null}
              </div>
            </div>

            <div className="flex justify-end border-t border-border pt-5">
              <button
                type="submit"
                disabled={upsertMutation.isPending}
                className={`${buttonPrimaryCls} w-full sm:w-auto`}
              >
                {upsertMutation.isPending ? (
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
          </form>
        </section>
      </div>
    </div>
  );
}

export function ProfilePage() {
  const { data, isLoading, isError, error, refetch } = useAdminProfileQuery();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="border-b border-border pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          Profil Fotografer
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
        />
      )}
    </div>
  );
}
