'use client';

import { TiltMediaFrame } from '@/components/InteractiveSurface';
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
          <div className="grid w-full grid-cols-1 items-center gap-6 sm:gap-7 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5 book-reveal-scale book-reveal-delay-1">
              <TiltMediaFrame
                showCorners
                className="relative aspect-[16/9] w-full overflow-hidden rounded-[2px] bg-canvas sm:aspect-[21/9] lg:aspect-auto lg:h-[74dvh]"
              >
                <SkeletonImage
                  src="/images/editorial-services.webp"
                  alt="Komposisi meja resepsi dengan pencahayaan biru senja editorial"
                  fill
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#060a14]/55 to-transparent"
                />
              </TiltMediaFrame>
            </div>

            <div className="space-y-5 lg:col-span-7">
              <div className="space-y-1.5">
                <h2 className="font-serif text-[clamp(2rem,3.8vw,3.35rem)] leading-[0.98] font-normal tracking-[-0.025em] text-ink book-title-reveal">
                  Layanan &amp;{' '}
                  <span className="italic text-primary-ink">Liputan</span>
                </h2>
                <p className="max-w-[52ch] text-xs leading-relaxed text-ink-muted sm:text-sm book-reveal book-reveal-delay-1">
                  Pilihan paket dokumentasi dan pendampingan visual terkurasi
                  untuk beragam skala acara maupun perayaan pribadi.
                </p>
              </div>

              {services.length === 0 ? (
                <SectionEmptyState message="Daftar layanan belum tersedia saat ini." />
              ) : (
                <ul className="grid grid-cols-1 gap-x-7 gap-y-4 sm:grid-cols-2 book-reveal book-reveal-delay-1">
                  {services.map((service) => (
                    <li
                      key={service.id}
                      className="group relative border-t border-border/80 pt-3 transition-colors duration-300 hover:border-accent"
                    >
                      <span
                        aria-hidden="true"
                        className="mb-2 block h-px w-5 bg-accent/70 transition-all duration-300 group-hover:w-10 group-hover:bg-accent"
                      />
                      <h3 className="font-serif text-lg leading-snug font-normal tracking-tight text-ink transition-colors duration-200 group-hover:text-primary-ink sm:text-[19px]">
                        {service.title}
                      </h3>
                      <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-ink-muted">
                        {service.description ||
                          'Liputan dokumentasi terkurasi sesuai kebutuhan acara Anda.'}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
