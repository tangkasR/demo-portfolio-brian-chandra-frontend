'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertCircle, Home, RefreshCw } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { buttonPrimaryCls, buttonSecondaryCls } from '@/utils/form-styles';

interface GlobalRouteErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function RouteError({ error, reset }: GlobalRouteErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-dvh flex-col justify-between bg-canvas px-6 py-8 text-ink sm:px-12 lg:px-16">
      <header className="flex items-center justify-between gap-4 border-b border-border pb-5">
        <Link
          href="/"
          className="inline-flex items-center transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <BrandLogo variant="full" size="sm" title="Brian Chandra" />
        </Link>
        <ThemeToggle variant="pill" />
      </header>

      <section className="mx-auto my-auto w-full max-w-2xl rounded-[var(--radius-lg)] border border-border bg-surface p-7 sm:p-10">
        <div className="space-y-5">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-danger/25 bg-danger-soft text-danger">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <h1 className="font-serif text-3xl leading-[1.15] font-normal tracking-tight text-ink sm:text-4xl">
              Terjadi Kendala Saat Memuat Halaman
            </h1>
            <p className="max-w-[56ch] text-sm leading-relaxed text-ink-muted sm:text-base">
              Permintaan Anda sementara tidak dapat diproses. Silakan muat ulang
              halaman atau kembali ke beranda utama.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-border pt-6">
            <button type="button" onClick={reset} className={buttonPrimaryCls}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Coba Muat Ulang</span>
            </button>
            <Link href="/" className={buttonSecondaryCls}>
              <Home className="h-4 w-4" aria-hidden="true" />
              <span>Kembali ke Beranda</span>
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-border pt-5 text-xs text-ink-muted">
        Brian Chandra — Fotografi Acara &amp; Pernikahan
      </footer>
    </main>
  );
}
