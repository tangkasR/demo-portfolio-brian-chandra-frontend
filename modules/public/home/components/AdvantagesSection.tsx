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

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center px-6 pt-2 pb-16 sm:px-12 sm:py-8 md:pb-10 lg:px-16">
        {isLoading ? (
          <SectionLoadingSkeleton variant="cards" rows={4} />
        ) : errorMessage ? (
          <div className="w-full">
            <SectionErrorNotice message={errorMessage} onRetry={onRetry} />
          </div>
        ) : (
          <div className="grid w-full grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-7 lg:col-span-8">
              <div className="space-y-3">
                <h2 className="font-serif text-[clamp(2.3rem,5vw,4.35rem)] leading-[0.98] font-normal tracking-[-0.025em] text-ink book-title-reveal">
                  Pendekatan{' '}
                  <span className="italic text-primary-ink">di Balik Lensa</span>
                </h2>
                <p className="max-w-[50ch] text-xs leading-relaxed text-ink-muted sm:text-sm book-reveal book-reveal-delay-1">
                  Dalam setiap proyek, setiap keputusan visual berpijak pada
                  ketepatan cahaya, ritme alami, serta rasa hormat pada momen
                  yang sedang berlangsung.
                </p>
              </div>

              {advantages.length === 0 ? (
                <SectionEmptyState message="Daftar keunggulan belum tersedia saat ini." />
              ) : (
                <ol className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 book-reveal book-reveal-delay-1">
                  {advantages.map((item, idx) => (
                    <SpotlightCard
                      as="li"
                      key={item.id}
                      className="group rounded-[var(--radius-md)] border border-transparent p-3.5 transition-colors hover:border-border-strong/80 hover:bg-surface/65 sm:even:mt-8"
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
                            {item.point_text}
                          </h3>
                          {item.description ? (
                            <p className="text-xs leading-relaxed text-ink-muted sm:text-sm">
                              {item.description}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </SpotlightCard>
                  ))}
                </ol>
              )}
            </div>

            <div className="lg:col-span-4 lg:mt-14 book-reveal-scale book-reveal-delay-2">
              <figure className="space-y-3">
                <TiltMediaFrame
                  showCorners
                  className="relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-sm)] bg-surface-subtle lg:aspect-[3/4]"
                >
                  <SkeletonImage
                    src="/images/frame-photo.jpg"
                    alt="Momen candid pasangan yang diabadikan secara natural"
                    fill
                    sizes="(min-width: 1024px) 30vw, 100vw"
                    className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                  />
                </TiltMediaFrame>
                <figcaption className="flex items-center justify-between text-xs text-ink-muted">
                  <span className="font-serif italic text-ink">
                    Observasi &amp; Ketepatan Rasa
                  </span>
                  <span className="tabular-nums">35mm</span>
                </figcaption>
              </figure>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
