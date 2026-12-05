import { apiRequest, isApiError } from '@/lib/api-client';
import {
  fetchPublicAdvantages,
  fetchPublicGears,
  fetchPublicProfile,
  fetchPublicServices,
  fetchPublicWorkflows,
} from '@/modules/public/home/home.api';
import {
  sharePayloadSchema,
  type ShareAccessStatus,
  type SharedPortfolioData,
} from '@/modules/public/share/share.schema';

/**
 * Mengambil data portofolio klien langsung dari browser pengunjung ke backend Go
 * agar alamat IP asli pengunjung tercatat untuk validasi dan audit keamanan.
 */
export async function fetchSharedPortfolio(
  token: string,
  signal?: AbortSignal,
): Promise<SharedPortfolioData> {
  const normalizedToken = token.trim();

  const shareData = await apiRequest(
    `/api/share/${encodeURIComponent(normalizedToken)}`,
    {
      method: 'GET',
      cache: 'no-store',
      signal,
      schema: sharePayloadSchema,
    },
  );

  const [profile, services, advantages, gears, workflows] = await Promise.all([
    shareData.profile ? Promise.resolve(shareData.profile) : fetchPublicProfile(signal),
    shareData.services ? Promise.resolve(shareData.services) : fetchPublicServices(signal),
    shareData.advantages
      ? Promise.resolve(shareData.advantages)
      : fetchPublicAdvantages(signal),
    shareData.gears ? Promise.resolve(shareData.gears) : fetchPublicGears(signal),
    shareData.workflows
      ? Promise.resolve(shareData.workflows)
      : fetchPublicWorkflows(signal),
  ]);

  return {
    meta: shareData.meta,
    profile,
    services,
    advantages,
    gears,
    workflows,
    projects: shareData.projects,
  };
}

export function resolveShareErrorStatus(error: unknown): ShareAccessStatus {
  if (!isApiError(error)) {
    return {
      kind: 'unknown',
      title: 'Portofolio Tidak Dapat Dimuat',
      description:
        'Terjadi kendala saat membuka tautan portofolio ini. Silakan muat ulang halaman atau hubungi Brian secara langsung.',
      canRetry: true,
    };
  }

  if (error.reason === 'expired' || error.status === 410) {
    return {
      kind: 'expired',
      title: 'Tautan Portofolio Telah Kedaluwarsa',
      description:
        'Masa berlaku tautan pribadi ini telah berakhir. Silakan hubungi Brian untuk meminta tautan akses yang baru.',
      canRetry: false,
    };
  }

  if (error.reason === 'ip_blocked') {
    return {
      kind: 'ip_blocked',
      title: 'Akses Alamat IP Dibatasi',
      description:
        'Tautan pribadi ini terdeteksi membatasi akses dari jaringan atau alamat IP Anda saat ini. Hubungi Brian bila Anda memerlukan pembukaan akses.',
      canRetry: false,
    };
  }

  if (error.reason === 'revoked') {
    return {
      kind: 'revoked',
      title: 'Tautan Akses Dinonaktifkan',
      description:
        'Tautan portofolio ini sudah tidak aktif atau telah dicabut oleh pengelola studio.',
      canRetry: false,
    };
  }

  if (error.reason === 'forbidden' || error.status === 403) {
    return {
      kind: 'forbidden',
      title: 'Akses Portofolio Ditolak',
      description:
        'Anda tidak memiliki izin untuk membuka tautan portofolio pribadi ini dari jaringan saat ini.',
      canRetry: false,
    };
  }

  if (error.reason === 'unauthorized' || error.status === 401) {
    return {
      kind: 'unauthorized',
      title: 'Tautan Memerlukan Otorisasi Baru',
      description:
        'Sesi akses tautan tidak sah atau telah berakhir. Silakan minta tautan baru kepada Brian.',
      canRetry: false,
    };
  }

  if (error.reason === 'not_found' || error.status === 404) {
    return {
      kind: 'not_found',
      title: 'Tautan Portofolio Tidak Ditemukan',
      description:
        'Tautan yang Anda buka tidak tersedia, salah ketik, atau sudah dihapus oleh studio.',
      canRetry: false,
    };
  }

  if (error.reason === 'network' || error.status === 0) {
    return {
      kind: 'network',
      title: 'Koneksi Terputus',
      description:
        'Tidak dapat terhubung ke server portofolio. Periksa koneksi internet Anda lalu coba kembali.',
      canRetry: true,
    };
  }

  return {
    kind: 'unknown',
    title: 'Gagal Memuat Portofolio',
    description: error.message,
    canRetry: true,
  };
}
