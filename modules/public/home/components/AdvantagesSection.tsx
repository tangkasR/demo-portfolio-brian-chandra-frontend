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
import type { PublicAdvantage } from '@/modules/public/home/home.schema';

interface AdvantagesSectionProps {
  brandName: string;
  advantages: PublicAdvantage[];
  isLoading: boolean;
  errorMessage?: string | null;
  onRetry?: () => void;
}

export function AdvantagesSection({
  brandName,
  advantages,
  isLoading,
  errorMessage,
  onRetry,
}: AdvantagesSectionProps) {
  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-canvas text-ink">
      <EditorialCameraCanvas variant="advantages" />

      <LookbookHeader brandName={brandName} sectionTitle="Keunggulan" />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-start px-5 pt-3 pb-24 sm:px-10 sm:pt-8 sm:pb-10 md:pb-8 lg:px-14 lg:pt-[6dvh]">
        {isLoading ? (
          <SectionLoadingSkeleton variant="cards" rows={4} />
        ) : errorMessage ? (
          <div className="w-full">
            <SectionErrorNotice message={errorMessage} onRetry={onRetry} />
          </div>
        ) : (
          <div className="w-full space-y-6 sm:space-y-7">
            <div className="book-reveal-scale">
              <TiltMediaFrame
                showCorners
                className="relative h-[195px] w-full overflow-hidden rounded-[2px] bg-surface-subtle sm:h-[225px] lg:h-[34dvh]"
              >
                <SkeletonImage
                  src="/images/frame-photo.jpg"
                  alt="Momen candid pasangan yang diabadikan secara natural"
                  fill
                  priority
                  wrapperClassName="!absolute inset-0"
                  sizes="(min-width: 1024px) 85vw, 100vw"
                  className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060a14]/90 via-[#060a14]/35 to-transparent"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col justify-between gap-2 px-5 pb-4 sm:flex-row sm:items-end sm:px-7 sm:pb-5">
                  <h2 className="font-serif text-[clamp(1.75rem,3.6vw,3.15rem)] leading-[0.98] font-normal tracking-[-0.025em] text-[#f8fafc] book-title-reveal">
                    Pendekatan{' '}
                    <span className="italic text-[#e2c799]">di Balik Lensa</span>
                  </h2>
                  <p className="hidden max-w-sm text-right text-xs leading-relaxed text-[#e2e8f0]/85 md:block book-reveal book-reveal-delay-1">
                    Ketepatan cahaya, ritme alami, dan rasa hormat pada setiap
                    momen yang sedang berlangsung.
                  </p>
                </div>
              </TiltMediaFrame>
            </div>

            {advantages.length === 0 ? (
              <SectionEmptyState message="Daftar keunggulan belum tersedia saat ini." />
            ) : (
              <ul className="pbc-dim-list grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-3.5 book-reveal book-reveal-delay-1">
                {advantages.map((item) => (
                  <SpotlightCard
                    as="li"
                    variant="lumen"
                    key={item.id}
                    className="group rounded-[var(--radius-md)] px-4 py-3"
                  >
                    <div className="relative z-10 space-y-1">
                      <h3 className="pbc-lumen-title font-serif text-base leading-snug font-normal tracking-tight text-ink sm:text-[17px]">
                        {item.point_text}
                      </h3>
                      {item.description ? (
                        <p className="pbc-lumen-desc line-clamp-3 text-xs leading-relaxed text-ink-muted">
                          {item.description}
                        </p>
                      ) : null}
                    </div>
                  </SpotlightCard>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
