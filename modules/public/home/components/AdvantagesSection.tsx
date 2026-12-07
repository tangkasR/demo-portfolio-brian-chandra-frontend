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

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center px-5 pt-1 pb-24 sm:px-10 sm:py-4 md:pb-8 lg:px-14">
        {isLoading ? (
          <SectionLoadingSkeleton variant="cards" rows={4} />
        ) : errorMessage ? (
          <div className="w-full">
            <SectionErrorNotice message={errorMessage} onRetry={onRetry} />
          </div>
        ) : (
          <div className="grid w-full grid-cols-1 items-center gap-5 sm:gap-6 lg:grid-cols-12 lg:gap-10">
            <div className="space-y-4 lg:col-span-8">
              <div className="space-y-1.5">
                <h2 className="font-serif text-[clamp(1.85rem,3.5vw,3.1rem)] leading-[1.0] font-normal tracking-[-0.025em] text-ink book-title-reveal">
                  Pendekatan{' '}
                  <span className="italic text-primary-ink">di Balik Lensa</span>
                </h2>
                <p className="max-w-[52ch] text-xs leading-relaxed text-ink-muted sm:text-[13px] book-reveal book-reveal-delay-1">
                  Dalam setiap proyek, setiap keputusan visual berpijak pada
                  ketepatan cahaya, ritme alami, serta rasa hormat pada momen
                  yang sedang berlangsung.
                </p>
              </div>

              {advantages.length === 0 ? (
                <SectionEmptyState message="Daftar keunggulan belum tersedia saat ini." />
              ) : (
                <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 book-reveal book-reveal-delay-1">
                  {advantages.map((item) => (
                    <SpotlightCard
                      as="li"
                      key={item.id}
                      className="group relative overflow-hidden rounded-[var(--radius-md)] border border-border/80 bg-surface-subtle/60 px-3.5 py-2.5 backdrop-blur-xs transition-[border-color,background-color,transform] duration-200 hover:-translate-y-0.5 hover:border-accent/60 hover:bg-surface/95 sm:px-4 sm:py-3"
                    >
                      <div className="relative z-10 flex items-stretch gap-3">
                        <span
                          aria-hidden="true"
                          className="w-0.5 shrink-0 rounded-full bg-border-strong transition-colors duration-200 group-hover:bg-accent"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <h3 className="font-serif text-[16px] leading-snug font-normal tracking-tight text-ink transition-colors duration-200 group-hover:text-primary-ink sm:text-[17px]">
                            {item.point_text}
                          </h3>
                          {item.description ? (
                            <p className="line-clamp-3 text-xs leading-relaxed text-ink-muted">
                              {item.description}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </SpotlightCard>
                  ))}
                </ul>
              )}
            </div>

            <div className="lg:col-span-4 book-reveal-scale book-reveal-delay-2">
              <TiltMediaFrame
                showCorners
                className="relative aspect-[21/9] w-full overflow-hidden rounded-[var(--radius-sm)] bg-surface-subtle sm:aspect-[16/9] lg:aspect-[4/5] lg:max-h-[60dvh]"
              >
                <SkeletonImage
                  src="/images/frame-photo.jpg"
                  alt="Momen candid pasangan yang diabadikan secara natural"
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
