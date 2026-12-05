'use client';

import { SpotlightCard, TiltMediaFrame } from '@/components/InteractiveSurface';
import { SkeletonImage } from '@/components/SkeletonImage';
import { EditorialCameraCanvas } from '@/modules/public/home/components/EditorialCameraCanvas';
import { LookbookHeader } from '@/modules/public/home/components/LookbookHeader';
import {
  SectionEmptyState,
  SectionErrorNotice,
  SectionLoadingSkeleton,
} from '@/modules/public/home/components/SectionState';
import type { PublicService } from '@/modules/public/home/home.schema';

interface ServicesSectionProps {
  brandName: string;
  services: PublicService[];
  isLoading: boolean;
  errorMessage?: string | null;
  onRetry?: () => void;
}

export function ServicesSection({
  brandName,
  services,
  isLoading,
  errorMessage,
  onRetry,
}: ServicesSectionProps) {
  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-surface-subtle text-ink">
      <EditorialCameraCanvas variant="services" />

      <LookbookHeader brandName={brandName} sectionTitle="Layanan" />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center px-6 pt-2 pb-16 sm:px-12 sm:py-8 md:pb-10 lg:px-16">
        {isLoading ? (
          <SectionLoadingSkeleton variant="split" />
        ) : errorMessage ? (
          <div className="w-full">
            <SectionErrorNotice message={errorMessage} onRetry={onRetry} />
          </div>
        ) : (
          <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="space-y-3">
                <h2 className="font-serif text-[clamp(2.3rem,5vw,4.35rem)] leading-[0.98] font-normal tracking-[-0.025em] text-ink book-title-reveal">
                  Layanan &amp;{' '}
                  <span className="italic text-primary-ink">Liputan</span>
                </h2>
                <p className="max-w-[50ch] text-xs leading-relaxed text-ink-muted sm:text-sm book-reveal book-reveal-delay-1">
                  Pilihan paket dokumentasi dan pendampingan visual terkurasi
                  untuk beragam skala acara maupun perayaan pribadi.
                </p>
              </div>

              {services.length === 0 ? (
                <SectionEmptyState message="Daftar layanan belum tersedia saat ini." />
              ) : (
                <ol className="space-y-4 book-reveal book-reveal-delay-1">
                  {services.map((service, idx) => (
                    <SpotlightCard
                      as="li"
                      key={service.id}
                      className="group rounded-[var(--radius-md)] border border-transparent p-3.5 transition-colors hover:border-border-strong/80 hover:bg-surface/65"
                    >
                      <div className="relative z-10 space-y-2">
                        <span
                          aria-hidden="true"
                          className="block font-serif text-3xl italic leading-none tabular-nums text-border-strong transition-colors duration-200 group-hover:text-accent sm:text-4xl"
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="space-y-1.5 border-t border-border-strong pt-3 transition-colors duration-200 group-hover:border-primary/50">
                          <h3 className="font-serif text-xl font-normal tracking-tight text-ink transition-transform duration-200 group-hover:translate-x-0.5 sm:text-2xl">
                            {service.title}
                          </h3>
                          <p className="text-xs leading-relaxed text-ink-muted sm:text-sm">
                            {service.description ||
                              'Liputan dokumentasi terkurasi sesuai kebutuhan acara Anda.'}
                          </p>
                        </div>
                      </div>
                    </SpotlightCard>
                  ))}
                </ol>
              )}
            </div>

            <div className="lg:col-span-5 book-reveal-scale book-reveal-delay-2">
              <TiltMediaFrame
                showCorners
                className="relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-sm)] bg-canvas lg:aspect-[3/4]"
              >
                <SkeletonImage
                  src="/images/editorial-services.webp"
                  alt="Komposisi meja resepsi dengan pencahayaan biru senja editorial"
                  fill
                  sizes="(min-width: 1024px) 38vw, 100vw"
                  className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                />
              </TiltMediaFrame>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
