'use client';

import { ApiError } from '@/lib/api-client';
import {
  MAX_RAW_VIDEO_INPUT_BYTES,
  MAX_VIDEO_BYTES,
  ensureMatchingExtension,
  formatFileSize,
  validateVideoFile,
} from '@/utils/media-processor';

export interface VideoCompressionProgress {
  phase: 'loading_engine' | 'compressing' | 'retrying' | 'done';
  percent: number;
  message: string;
}

export interface CompressedVideoResult {
  file: File;
  wasCompressed: boolean;
  originalSizeBytes: number;
  finalSizeBytes: number;
  durationSeconds: number | null;
}

const FFMPEG_CORE_BASES = [
  'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/umd',
  'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd',
] as const;

const FFMPEG_WORKER_SOURCE = `
let core = null;

self.onmessage = async (event) => {
  const { id, type, data } = event.data;
  const transfer = [];
  try {
    let result;
    if (type === 'LOAD') {
      importScripts(data.coreURL);
      const factory = self.createFFmpegCore;
      if (!factory) {
        throw new Error('createFFmpegCore tidak ditemukan setelah memuat core.');
      }
      const encodedCfg = btoa(JSON.stringify({ wasmURL: data.wasmURL }));
      core = await factory({
        mainScriptUrlOrBlob: data.coreURL + '#' + encodedCfg,
      });
      core.setProgress((progressData) => {
        self.postMessage({ type: 'PROGRESS', data: progressData });
      });
      result = true;
    } else if (!core) {
      throw new Error('Mesin kompresor video belum siap.');
    } else if (type === 'MOUNT_FILE') {
      const workerFs = core.FS && core.FS.filesystems ? core.FS.filesystems.WORKERFS : null;
      if (!workerFs) {
        result = { mounted: false, path: null };
      } else {
        try {
          try {
            core.FS.mkdir(data.mountPoint);
          } catch {
            // Abaikan jika direktori sudah ada.
          }
          core.FS.mount(workerFs, { files: [data.file] }, data.mountPoint);
          result = {
            mounted: true,
            path: data.mountPoint + '/' + data.file.name,
          };
        } catch {
          result = { mounted: false, path: null };
        }
      }
    } else if (type === 'UNMOUNT_DIR') {
      try {
        core.FS.unmount(data.mountPoint);
      } catch {
        // Abaikan jika mount point sudah tidak terpasang.
      }
      try {
        core.FS.rmdir(data.mountPoint);
      } catch {
        // Abaikan jika direktori sudah terhapus.
      }
      result = true;
    } else if (type === 'WRITE_FILE') {
      core.FS.writeFile(data.path, data.bytes);
      result = true;
    } else if (type === 'EXEC') {
      core.setTimeout(-1);
      core.exec(...data.args);
      result = core.ret;
      core.reset();
    } else if (type === 'READ_FILE') {
      const out = core.FS.readFile(data.path);
      transfer.push(out.buffer);
      result = out;
    } else if (type === 'DELETE_FILE') {
      core.FS.unlink(data.path);
      result = true;
    } else {
      throw new Error('Perintah worker tidak dikenal.');
    }

    self.postMessage({ id, type, data: result }, transfer);
  } catch (err) {
    self.postMessage({
      id,
      type: 'ERROR',
      data: err instanceof Error ? err.message : String(err),
    });
  }
};
`;

interface FfmpegWorkerClient {
  mountFile: (
    file: File,
    mountPoint: string,
  ) => Promise<{ mounted: boolean; path: string | null }>;
  unmountDir: (mountPoint: string) => Promise<void>;
  exec: (args: string[]) => Promise<number>;
  writeFile: (path: string, bytes: Uint8Array) => Promise<void>;
  readFile: (path: string) => Promise<Uint8Array>;
  deleteFile: (path: string) => Promise<void>;
  setProgressListener: (cb: ((progress: number) => void) | null) => void;
  terminate: () => void;
}

let cachedClient: FfmpegWorkerClient | null = null;
let cachedLoadPromise: Promise<FfmpegWorkerClient> | null = null;

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw new DOMException('Kompresi video dibatalkan.', 'AbortError');
  }
}

export function resetVideoCompressorCache(): void {
  if (cachedClient) {
    cachedClient.terminate();
  }
  cachedClient = null;
  cachedLoadPromise = null;
}

async function fetchAsBlobUrl(url: string, mimeType: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} saat mengunduh ${url}`);
  }
  const buffer = await response.arrayBuffer();
  return URL.createObjectURL(new Blob([buffer], { type: mimeType }));
}

function createWorkerClient(
  coreURL: string,
  wasmURL: string,
): Promise<FfmpegWorkerClient> {
  const workerBlobUrl = URL.createObjectURL(
    new Blob([FFMPEG_WORKER_SOURCE], { type: 'text/javascript' }),
  );
  const worker = new Worker(workerBlobUrl);
  URL.revokeObjectURL(workerBlobUrl);

  let nextId = 1;
  let progressListener: ((progress: number) => void) | null = null;
  const pending = new Map<
    number,
    { resolve: (value: unknown) => void; reject: (reason?: unknown) => void }
  >();

  worker.onmessage = (event: MessageEvent) => {
    const { id, type, data } = event.data as {
      id?: number;
      type: string;
      data: unknown;
    };

    if (type === 'PROGRESS') {
      if (progressListener && data && typeof data === 'object') {
        const value = (data as { progress?: unknown }).progress;
        if (typeof value === 'number') {
          progressListener(value);
        }
      }
      return;
    }

    if (id === undefined) return;
    const deferred = pending.get(id);
    if (!deferred) return;
    pending.delete(id);

    if (type === 'ERROR') {
      deferred.reject(new Error(typeof data === 'string' ? data : 'Worker error'));
    } else {
      deferred.resolve(data);
    }
  };

  worker.onerror = (err) => {
    for (const deferred of pending.values()) {
      deferred.reject(
        new Error(err.message || 'Terjadi kesalahan pada worker kompresor video.'),
      );
    }
    pending.clear();
  };

  const send = <T>(
    type: string,
    data: unknown,
    transfer: Transferable[] = [],
  ): Promise<T> => {
    const id = nextId++;
    return new Promise<T>((resolve, reject) => {
      pending.set(id, {
        resolve: (v) => resolve(v as T),
        reject,
      });
      worker.postMessage({ id, type, data }, transfer);
    });
  };

  const client: FfmpegWorkerClient = {
    mountFile: (file, mountPoint) =>
      send<{ mounted: boolean; path: string | null }>('MOUNT_FILE', {
        file,
        mountPoint,
      }),
    unmountDir: (mountPoint) => send<void>('UNMOUNT_DIR', { mountPoint }),
    exec: (args) => send<number>('EXEC', { args }),
    writeFile: (path, bytes) =>
      send<void>('WRITE_FILE', { path, bytes }, [bytes.buffer]),
    readFile: (path) => send<Uint8Array>('READ_FILE', { path }),
    deleteFile: (path) => send<void>('DELETE_FILE', { path }),
    setProgressListener: (cb) => {
      progressListener = cb;
    },
    terminate: () => {
      for (const deferred of pending.values()) {
        deferred.reject(new DOMException('Kompresi video dibatalkan.', 'AbortError'));
      }
      pending.clear();
      worker.terminate();
      URL.revokeObjectURL(coreURL);
      URL.revokeObjectURL(wasmURL);
    },
  };

  return send<boolean>('LOAD', { coreURL, wasmURL }).then(() => client);
}

async function getLoadedFfmpeg(): Promise<FfmpegWorkerClient> {
  if (cachedClient) {
    return cachedClient;
  }

  if (cachedLoadPromise) {
    return cachedLoadPromise;
  }

  cachedLoadPromise = (async () => {
    let lastError: unknown = null;

    for (const baseUrl of FFMPEG_CORE_BASES) {
      let coreURL: string | null = null;
      let wasmURL: string | null = null;
      try {
        [coreURL, wasmURL] = await Promise.all([
          fetchAsBlobUrl(`${baseUrl}/ffmpeg-core.js`, 'text/javascript'),
          fetchAsBlobUrl(`${baseUrl}/ffmpeg-core.wasm`, 'application/wasm'),
        ]);

        const client = await createWorkerClient(coreURL, wasmURL);
        cachedClient = client;
        return client;
      } catch (err) {
        if (coreURL) URL.revokeObjectURL(coreURL);
        if (wasmURL) URL.revokeObjectURL(wasmURL);
        lastError = err;
      }
    }

    cachedLoadPromise = null;
    throw new ApiError({
      status: 0,
      code: 'VIDEO_COMPRESSOR_LOAD_FAILED',
      message:
        lastError instanceof Error
          ? `Gagal memuat mesin kompresor video di browser (${lastError.message}). Periksa koneksi internet Anda.`
          : 'Gagal memuat mesin kompresor video di browser. Periksa koneksi internet Anda.',
    });
  })();

  return cachedLoadPromise;
}

/**
 * Membaca durasi video (detik) menggunakan elemen <video> browser tanpa mengunggah ke server.
 */
export function readVideoDurationSeconds(file: File): Promise<number | null> {
  if (typeof document === 'undefined' || typeof URL === 'undefined') {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;

    let settled = false;
    const finish = (duration: number | null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timerId);
      video.removeAttribute('src');
      video.load();
      URL.revokeObjectURL(objectUrl);
      resolve(duration);
    };

    const timerId = window.setTimeout(() => finish(null), 6000);

    video.onloadedmetadata = () => {
      const value = video.duration;
      finish(Number.isFinite(value) && value > 0 ? value : null);
    };
    video.onerror = () => finish(null);
    video.src = objectUrl;
  });
}

function computeTargetBitrates(
  durationSeconds: number,
  targetBytes: number,
): { videoKbps: number; audioKbps: number } {
  const safeDuration = Math.max(durationSeconds, 2);
  const totalKbps = Math.floor((targetBytes * 8) / safeDuration / 1000);
  const audioKbps = totalKbps >= 320 ? 64 : totalKbps >= 180 ? 48 : 32;
  const videoKbps = Math.max(85, Math.min(2400, totalKbps - audioKbps));
  return { videoKbps, audioKbps };
}

function getInputExtension(filename: string): string {
  const match = /\.(mp4|webm|mov)$/i.exec(filename);
  return match ? match[0].toLowerCase() : '.mp4';
}

/**
 * Mengompres video > 5 MB di sisi browser menggunakan Web Worker + FFmpeg WASM single-thread
 * dengan pembacaan zero-copy WORKERFS agar berkas hingga 500 MB tidak memenuhi RAM WASM,
 * menghasilkan .mp4 <= 5.242.880 byte. Video <= 5 MB dikembalikan langsung tanpa kompresi ulang.
 */
export async function compressVideoForUpload(
  file: File,
  options: {
    targetMaxBytes?: number;
    onProgress?: (progress: VideoCompressionProgress) => void;
    signal?: AbortSignal;
  } = {},
): Promise<CompressedVideoResult> {
  const validationError = validateVideoFile(file);
  if (validationError) {
    throw new ApiError({
      status: 400,
      code: 'INVALID_VIDEO_FILE',
      message: validationError,
    });
  }

  if (file.size > MAX_RAW_VIDEO_INPUT_BYTES) {
    throw new ApiError({
      status: 413,
      code: 'RAW_VIDEO_TOO_LARGE',
      message: `Ukuran video mentah (${formatFileSize(file.size)}) melebihi batas maksimal 500 MB.`,
    });
  }

  const targetMaxBytes = options.targetMaxBytes ?? MAX_VIDEO_BYTES;
  const durationSeconds = await readVideoDurationSeconds(file);

  if (file.size <= targetMaxBytes) {
    options.onProgress?.({
      phase: 'done',
      percent: 100,
      message: 'Ukuran video sudah memenuhi batas maksimal 5 MB.',
    });
    return {
      file,
      wasCompressed: false,
      originalSizeBytes: file.size,
      finalSizeBytes: file.size,
      durationSeconds,
    };
  }

  throwIfAborted(options.signal);

  options.onProgress?.({
    phase: 'loading_engine',
    percent: 4,
    message: 'Memuat mesin kompresor video di browser...',
  });

  const ffmpeg = await getLoadedFfmpeg();
  throwIfAborted(options.signal);

  const runToken = Date.now().toString(36);
  const mountPoint = `/work-${runToken}`;
  const memInputName = `in-${runToken}${getInputExtension(file.name)}`;
  const outputPass1 = `out1-${runToken}.mp4`;
  const outputPass2 = `out2-${runToken}.mp4`;

  let mountedViaWorkerFs = false;
  let resolvedInputPath = memInputName;

  let currentPhase: 'compressing' | 'retrying' = 'compressing';
  let currentLabel = 'Mengompres video agar muat di bawah 5 MB...';

  ffmpeg.setProgressListener((progress) => {
    const clamped = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
    const percent = Math.max(8, Math.min(96, Math.round(8 + clamped * 88)));
    options.onProgress?.({
      phase: currentPhase,
      percent,
      message: `${currentLabel} (${percent}%)`,
    });
  });

  const handleAbort = () => {
    resetVideoCompressorCache();
  };

  options.signal?.addEventListener('abort', handleAbort, { once: true });

  try {
    const mountResult = await ffmpeg.mountFile(file, mountPoint);
    if (mountResult.mounted && mountResult.path) {
      mountedViaWorkerFs = true;
      resolvedInputPath = mountResult.path;
    } else {
      const rawBytes = new Uint8Array(await file.arrayBuffer());
      await ffmpeg.writeFile(memInputName, rawBytes);
    }

    throwIfAborted(options.signal);

    const effectiveDuration = durationSeconds ?? 25;
    const pass1Bitrate = computeTargetBitrates(effectiveDuration, 4_400_000);

    options.onProgress?.({
      phase: 'compressing',
      percent: 10,
      message: 'Mengompres video agar muat di bawah 5 MB...',
    });

    const pass1Exit = await ffmpeg.exec([
      '-i',
      resolvedInputPath,
      '-vf',
      "scale='min(720,iw)':-2",
      '-c:v',
      'libx264',
      '-preset',
      'veryfast',
      '-b:v',
      `${pass1Bitrate.videoKbps}k`,
      '-maxrate',
      `${Math.round(pass1Bitrate.videoKbps * 1.15)}k`,
      '-bufsize',
      `${Math.round(pass1Bitrate.videoKbps * 2)}k`,
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      '-c:a',
      'aac',
      '-b:a',
      `${pass1Bitrate.audioKbps}k`,
      '-ac',
      '1',
      '-y',
      outputPass1,
    ]);

    throwIfAborted(options.signal);

    if (pass1Exit !== 0) {
      throw new ApiError({
        status: 500,
        code: 'VIDEO_COMPRESSION_FAILED',
        message: 'Gagal mengompresi video. Coba unggah berkas berformat MP4 standar.',
      });
    }

    let finalData = await ffmpeg.readFile(outputPass1);

    if (finalData.byteLength > targetMaxBytes) {
      currentPhase = 'retrying';
      currentLabel = 'Menyesuaikan ulang resolusi video agar <= 5 MB...';
      options.onProgress?.({
        phase: 'retrying',
        percent: 12,
        message: currentLabel,
      });

      const scaleFactor = (4_150_000 / finalData.byteLength) * 0.92;
      const retryVideoKbps = Math.max(
        65,
        Math.floor(pass1Bitrate.videoKbps * scaleFactor),
      );
      const retryAudioKbps = 32;

      const pass2Exit = await ffmpeg.exec([
        '-i',
        resolvedInputPath,
        '-vf',
        "scale='min(480,iw)':-2",
        '-r',
        '24',
        '-c:v',
        'libx264',
        '-preset',
        'veryfast',
        '-b:v',
        `${retryVideoKbps}k`,
        '-maxrate',
        `${Math.round(retryVideoKbps * 1.12)}k`,
        '-bufsize',
        `${Math.round(retryVideoKbps * 2)}k`,
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        '-c:a',
        'aac',
        '-b:a',
        `${retryAudioKbps}k`,
        '-ac',
        '1',
        '-y',
        outputPass2,
      ]);

      throwIfAborted(options.signal);

      if (pass2Exit === 0) {
        finalData = await ffmpeg.readFile(outputPass2);
      }
    }

    if (finalData.byteLength <= 0 || finalData.byteLength > targetMaxBytes) {
      throw new ApiError({
        status: 413,
        code: 'VIDEO_TOO_LARGE_AFTER_COMPRESSION',
        message: `Hasil kompresi video (${formatFileSize(finalData.byteLength)}) masih melebihi 5 MB karena durasi terlalu panjang. Potong durasi video (disarankan <= 45 detik) lalu coba lagi.`,
      });
    }

    const copiedBuffer = new ArrayBuffer(finalData.byteLength);
    new Uint8Array(copiedBuffer).set(finalData);
    const compressedFile = new File(
      [copiedBuffer],
      ensureMatchingExtension(file.name, 'video/mp4'),
      {
        type: 'video/mp4',
        lastModified: Date.now(),
      },
    );

    options.onProgress?.({
      phase: 'done',
      percent: 100,
      message: `Kompresi selesai: ${formatFileSize(file.size)} → ${formatFileSize(compressedFile.size)}.`,
    });

    return {
      file: compressedFile,
      wasCompressed: true,
      originalSizeBytes: file.size,
      finalSizeBytes: compressedFile.size,
      durationSeconds,
    };
  } finally {
    options.signal?.removeEventListener('abort', handleAbort);
    ffmpeg.setProgressListener(null);

    if (cachedClient === ffmpeg) {
      if (mountedViaWorkerFs) {
        try {
          await ffmpeg.unmountDir(mountPoint);
        } catch {
          // Abaikan error unmount saat cleanup.
        }
      } else {
        try {
          await ffmpeg.deleteFile(memInputName);
        } catch {
          // Abaikan jika file sementara belum dibuat.
        }
      }

      for (const tempName of [outputPass1, outputPass2]) {
        try {
          await ffmpeg.deleteFile(tempName);
        } catch {
          // Abaikan jika file sementara belum dibuat.
        }
      }
    }
  }
}
