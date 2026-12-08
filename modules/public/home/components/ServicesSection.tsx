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

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-start px-5 pt-3 pb-24 sm:px-10 sm:pt-7 sm:pb-10 md:pb-8 lg:px-14 lg:pt-[5.5dvh]">
        {isLoading ? (
          <SectionLoadingSkeleton variant="split" />
        ) : errorMessage ? (
          <div className="w-full">
            <SectionErrorNotice message={errorMessage} onRetry={onRetry} />
          </div>
        ) : (
          <div className="grid w-full grid-cols-1 items-start gap-6 sm:gap-7 lg:grid-cols-12 lg:gap-10 xl:gap-12">
            <div className="lg:col-span-4 book-reveal-scale book-reveal-delay-1">
              <TiltMediaFrame
                showCorners
                className="relative aspect-[16/9] w-full overflow-hidden rounded-[2px] bg-canvas sm:aspect-[2/1] lg:aspect-auto lg:h-[70dvh]"
              >
                <div className="absolute inset-0 lg:hidden">
                  <SkeletonImage
                    src="/images/services-option-horizontal.jpeg"
                    alt="Dokumentasi layanan fotografi dan liputan acara Brian Chandra"
                    fill
                    priority
                    wrapperClassName="!absolute inset-0"
                    sizes="(max-width: 1023px) 100vw, 1px"
                    className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                  />
                </div>
                <div className="absolute inset-0 hidden lg:block">
                  <SkeletonImage
                    src="/images/services-option-vertikal.jpeg"
                    alt="Dokumentasi layanan fotografi dan liputan acara Brian Chandra"
                    fill
                    priority
                    wrapperClassName="!absolute inset-0"
                    sizes="(min-width: 1024px) 32vw, 1px"
                    className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#060a14]/55 to-transparent"
                />
              </TiltMediaFrame>
            </div>

            <div className="space-y-5 lg:col-span-8">
              <div className="space-y-2">
                <h2 className="font-serif text-[clamp(2rem,3.8vw,3.35rem)] leading-[0.98] font-normal tracking-[-0.025em] text-ink book-title-reveal">
                  Layanan &amp;{' '}
                  <span className="italic text-primary-ink">Liputan</span>
                </h2>
                <p className="max-w-[56ch] text-[13.5px] leading-relaxed text-ink-muted sm:text-sm book-reveal book-reveal-delay-1">
                  Pilihan paket dokumentasi dan pendampingan visual terkurasi
                  untuk beragam skala acara maupun perayaan pribadi.
                </p>
              </div>

              {services.length === 0 ? (
                <SectionEmptyState message="Daftar layanan belum tersedia saat ini." />
              ) : (
                <ul
                  className={`pbc-dim-list grid grid-cols-1 gap-3.5 book-reveal book-reveal-delay-1 ${
                    services.length >= 4 ? 'sm:grid-cols-2 sm:gap-4' : ''
                  }`}
                >
                  {services.map((service) => (
                    <SpotlightCard
                      as="li"
                      variant="lumen"
                      key={service.id}
                      className={`group rounded-[var(--radius-md)] px-4 py-4 sm:px-5 sm:py-4.5 ${
                        services.length >= 4 ? 'sm:last:odd:col-span-2' : ''
                      }`}
                    >
                      <div className="relative z-10 space-y-2">
                        <div className="flex items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent/75 transition-[transform,background-color,box-shadow] duration-300 group-hover:scale-125 group-hover:bg-accent group-hover:shadow-[0_0_10px_var(--pbc-accent)]"
                          />
                          <h3 className="pbc-lumen-title font-serif text-[19px] leading-[1.22] font-normal tracking-[-0.01em] text-ink sm:text-[21px]">
                            {service.title}
                          </h3>
                        </div>
                        <p className="pbc-lumen-desc whitespace-pre-line text-[13.5px] leading-[1.62] text-ink-muted sm:text-sm sm:leading-[1.65]">
                          {service.description ||
                            'Liputan dokumentasi terkurasi sesuai kebutuhan acara Anda.'}
                        </p>
                      </div>
                    </SpotlightCard>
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
