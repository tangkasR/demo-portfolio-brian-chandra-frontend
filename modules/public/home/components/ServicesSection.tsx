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

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center px-5 pt-1 pb-24 sm:px-10 sm:py-4 md:pb-8 lg:px-14">
        {isLoading ? (
          <SectionLoadingSkeleton variant="split" />
        ) : errorMessage ? (
          <div className="w-full">
            <SectionErrorNotice message={errorMessage} onRetry={onRetry} />
          </div>
        ) : (
          <div className="grid w-full grid-cols-1 items-center gap-5 sm:gap-6 lg:grid-cols-12 lg:gap-10">
            <div className="space-y-4 lg:col-span-8">
              <div className="space-y-1.5">
                <h2 className="font-serif text-[clamp(1.85rem,3.5vw,3.1rem)] leading-[1.0] font-normal tracking-[-0.025em] text-ink book-title-reveal">
                  Layanan &amp;{' '}
                  <span className="italic text-primary-ink">Liputan</span>
                </h2>
                <p className="max-w-[52ch] text-xs leading-relaxed text-ink-muted sm:text-[13px] book-reveal book-reveal-delay-1">
                  Pilihan paket dokumentasi dan pendampingan visual terkurasi
                  untuk beragam skala acara maupun perayaan pribadi.
                </p>
              </div>

              {services.length === 0 ? (
                <SectionEmptyState message="Daftar layanan belum tersedia saat ini." />
              ) : (
                <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 book-reveal book-reveal-delay-1">
                  {services.map((service) => (
                    <SpotlightCard
                      as="li"
                      key={service.id}
                      className="group relative overflow-hidden rounded-[var(--radius-md)] border border-border/80 bg-surface/65 px-3.5 py-2.5 backdrop-blur-xs transition-[border-color,background-color,transform] duration-200 hover:-translate-y-0.5 hover:border-primary/45 hover:bg-surface/95 sm:px-4 sm:py-3"
                    >
                      <div className="relative z-10">
                        <div className="mb-2 flex items-center gap-2" aria-hidden="true">
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent transition-transform duration-200 group-hover:scale-125" />
                          <span className="h-px flex-1 bg-gradient-to-r from-border-strong/80 via-border/40 to-transparent transition-colors duration-200 group-hover:from-primary/50" />
                        </div>
                        <h3 className="font-serif text-[17px] leading-snug font-normal tracking-tight text-ink transition-colors duration-200 group-hover:text-primary-ink sm:text-lg">
                          {service.title}
                        </h3>
                        <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-ink-muted">
                          {service.description ||
                            'Liputan dokumentasi terkurasi sesuai kebutuhan acara Anda.'}
                        </p>
                      </div>
                    </SpotlightCard>
                  ))}
                </ul>
              )}
            </div>

            <div className="lg:col-span-4 book-reveal-scale book-reveal-delay-2">
              <TiltMediaFrame
                showCorners
                className="relative aspect-[21/9] w-full overflow-hidden rounded-[var(--radius-sm)] bg-canvas sm:aspect-[16/9] lg:aspect-[4/5] lg:max-h-[60dvh]"
              >
                <SkeletonImage
                  src="/images/editorial-services.webp"
                  alt="Komposisi meja resepsi dengan pencahayaan biru senja editorial"
                  fill
                  sizes="(min-width: 1024px) 32vw, 100vw"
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
