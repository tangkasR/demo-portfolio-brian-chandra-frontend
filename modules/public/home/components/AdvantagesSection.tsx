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

function getGridLayoutClass(count: number): string {
  if (count <= 1) {
    return 'grid-cols-1';
  }
  if (count === 2 || count === 4) {
    return 'grid-cols-1 sm:grid-cols-2';
  }
  if (count === 5) {
    return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-6';
  }
  return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
}

function getCardSpanClass(count: number, idx: number): string {
  if (count === 5) {
    if (idx < 3) {
      return 'lg:col-span-2';
    }
    return idx === 4 ? 'sm:col-span-2 lg:col-span-3' : 'lg:col-span-3';
  }

  const isLast = idx === count - 1;
  if (!isLast || count <= 2) {
    return '';
  }

  if (count % 2 === 1 && count % 3 === 1) {
    return 'sm:col-span-2 lg:col-span-3';
  }
  if (count % 2 === 1) {
    return 'sm:col-span-2 lg:col-span-1';
  }
  if (count % 3 === 1) {
    return 'lg:col-span-3';
  }
  return '';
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

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-start px-5 pt-3 pb-24 sm:px-10 sm:pt-7 sm:pb-10 md:pb-8 lg:px-14 lg:pt-[5dvh]">
        {isLoading ? (
          <SectionLoadingSkeleton variant="cards" rows={4} />
        ) : errorMessage ? (
          <div className="w-full">
            <SectionErrorNotice message={errorMessage} onRetry={onRetry} />
          </div>
        ) : (
          <div className="w-full space-y-5 sm:space-y-6">
            <div className="book-reveal-scale">
              <TiltMediaFrame
                showCorners
                className="relative h-[190px] w-full overflow-hidden rounded-[2px] bg-surface-subtle sm:h-[215px] lg:h-[30dvh]"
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
              <ul
                className={`pbc-dim-list grid gap-3 sm:gap-3.5 book-reveal book-reveal-delay-1 ${getGridLayoutClass(
                  advantages.length,
                )}`}
              >
                {advantages.map((item, idx) => (
                  <SpotlightCard
                    as="li"
                    variant="lumen"
                    key={item.id}
                    className={`group flex flex-col justify-between rounded-[var(--radius-md)] px-5 py-4 sm:px-5 sm:py-4.5 ${getCardSpanClass(
                      advantages.length,
                      idx,
                    )}`}
                  >
                    <span
                      aria-hidden="true"
                      className="pbc-viewfinder-corner pointer-events-none absolute top-2.5 right-2.5 z-10 h-2.5 w-2.5 border-t border-r border-accent/70"
                    />
                    <span
                      aria-hidden="true"
                      className="pbc-viewfinder-corner pointer-events-none absolute bottom-2.5 left-2.5 z-10 h-2.5 w-2.5 border-b border-l border-accent/70"
                    />

                    <div className="relative z-10 space-y-2">
                      <div className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="relative mt-1.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-accent/15 transition-[transform,background-color] duration-300 group-hover:scale-110 group-hover:bg-accent/25"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-accent/80 transition-[transform,background-color,box-shadow] duration-300 group-hover:scale-110 group-hover:bg-accent group-hover:shadow-[0_0_10px_var(--pbc-accent)]" />
                        </span>
                        <h3 className="pbc-lumen-title font-serif text-[19px] leading-[1.2] font-normal tracking-[-0.015em] text-ink sm:text-[21px]">
                          {item.point_text}
                        </h3>
                      </div>

                      {item.description ? (
                        <p className="pbc-lumen-desc whitespace-pre-line text-[13px] leading-[1.62] text-ink-muted sm:text-[13.5px] sm:leading-[1.65]">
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
