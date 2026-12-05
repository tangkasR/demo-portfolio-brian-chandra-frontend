'use client';

import { useState } from 'react';
import { SpotlightCard, TiltMediaFrame } from '@/components/InteractiveSurface';
import { SkeletonImage } from '@/components/SkeletonImage';
import { EditorialCameraCanvas } from '@/modules/public/home/components/EditorialCameraCanvas';
import { LookbookHeader } from '@/modules/public/home/components/LookbookHeader';
import {
  SectionEmptyState,
  SectionErrorNotice,
  SectionLoadingSkeleton,
} from '@/modules/public/home/components/SectionState';
import type { PublicWorkflow } from '@/modules/public/home/home.schema';

interface WorkflowsSectionProps {
  brandName: string;
  workflows: PublicWorkflow[];
  isLoading: boolean;
  errorMessage?: string | null;
  onRetry?: () => void;
}

function BlueprintStep({
  step,
  align,
  isHighlighted,
  onFocus,
  onBlur,
}: {
  step: PublicWorkflow;
  align: 'left' | 'right';
  isHighlighted: boolean;
  onFocus: () => void;
  onBlur: () => void;
}) {
  const alignCls = align === 'right' ? 'md:text-right' : 'text-left';

  return (
    <SpotlightCard
      as="article"
      onMouseEnter={onFocus}
      onMouseLeave={onBlur}
      className={`w-full max-w-md rounded-[var(--radius-md)] border px-3.5 py-2.5 transition-[border-color,background-color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
        isHighlighted
          ? 'border-accent/55 bg-surface/75'
          : 'border-transparent hover:border-border-strong/70 hover:bg-surface/45'
      } ${align === 'right' ? 'md:hover:-translate-x-1' : 'hover:translate-x-1'} ${alignCls}`}
    >
      <div className="relative z-10 space-y-1.5">
        <p className="text-[11px] font-medium tracking-wide text-accent-ink tabular-nums">
          Tahap {String(step.step_number).padStart(2, '0')}
        </p>
        <h3 className="font-serif text-xl font-normal tracking-tight text-ink sm:text-2xl">
          {step.title}
        </h3>
        {step.description ? (
          <p className="whitespace-pre-line text-xs leading-relaxed text-ink-muted sm:text-sm">
            {step.description}
          </p>
        ) : null}
      </div>
    </SpotlightCard>
  );
}

export function WorkflowsSection({
  brandName,
  workflows,
  isLoading,
  errorMessage,
  onRetry,
}: WorkflowsSectionProps) {
  const [hoveredStepId, setHoveredStepId] = useState<string | null>(null);

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-canvas text-ink">
      <EditorialCameraCanvas variant="workflows" />

      <LookbookHeader brandName={brandName} sectionTitle="Alur Kerja" />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center px-6 pt-2 pb-16 sm:px-12 sm:py-8 md:pb-10 lg:px-16">
        {isLoading ? (
          <SectionLoadingSkeleton variant="timeline" rows={4} />
        ) : errorMessage ? (
          <div className="w-full">
            <SectionErrorNotice message={errorMessage} onRetry={onRetry} />
          </div>
        ) : (
          <div className="w-full space-y-8 sm:space-y-10">
            <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12 lg:gap-12">
              <div className="space-y-3 lg:col-span-7">
                <h2 className="font-serif text-[clamp(2.3rem,5vw,4.3rem)] leading-[0.98] font-normal tracking-[-0.025em] text-ink book-title-reveal">
                  Alur Kerja{' '}
                  <span className="italic text-primary-ink">Terstruktur</span>
                </h2>
                <p className="max-w-[50ch] text-xs leading-relaxed text-ink-muted sm:text-sm book-reveal book-reveal-delay-1">
                  Rangkaian tahapan dari konsultasi konsep hingga kurasi galeri
                  akhir agar setiap proyek berjalan tenang dan tepat waktu.
                </p>
              </div>

              <div className="lg:col-span-5 book-reveal-scale book-reveal-delay-1">
                <TiltMediaFrame
                  showCorners
                  className="relative aspect-[21/9] w-full overflow-hidden rounded-[var(--radius-sm)] bg-surface-subtle"
                >
                  <SkeletonImage
                    src="/images/workflow-editorial.webp"
                    alt="Proses kurasi cetakan fotografi di meja studio"
                    fill
                    sizes="(min-width: 1024px) 38vw, 100vw"
                    className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                  />
                </TiltMediaFrame>
              </div>
            </div>

            {workflows.length === 0 ? (
              <SectionEmptyState message="Tahapan alur kerja studio belum tersedia saat ini." />
            ) : (
              <div className="w-full book-reveal book-reveal-delay-2">
                <div className="flex flex-col items-start md:items-center">
                  <span className="font-serif text-xs italic text-ink-muted">
                    Konsultasi Awal
                  </span>
                  <div
                    className="ml-4.5 mt-2 h-5 w-px bg-border-strong md:ml-0 md:h-6"
                    aria-hidden="true"
                  />
                </div>

                <ol aria-label="Tahapan alur kerja fotografi" className="w-full">
                  {workflows.map((step, idx) => {
                    const isLast = idx === workflows.length - 1;
                    const isLeftBranch = idx % 2 === 0;
                    const isHighlighted = hoveredStepId === step.id;
                    const formattedNumber = String(step.step_number).padStart(
                      2,
                      '0',
                    );

                    return (
                      <li key={step.id}>
                        <div className="flex items-stretch md:hidden">
                          <div className="flex w-9 shrink-0 flex-col items-center">
                            <span
                              className="h-3 w-px bg-border-strong"
                              aria-hidden="true"
                            />
                            <span
                              className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-serif text-xs italic tabular-nums transition-[border-color,background-color,color,transform] duration-200 ${
                                isHighlighted
                                  ? 'scale-110 border-accent bg-accent-soft text-accent-ink'
                                  : 'border-ink/35 bg-canvas text-ink'
                              }`}
                            >
                              {formattedNumber}
                            </span>
                            <span
                              aria-hidden="true"
                              className={`w-px flex-1 ${
                                isLast ? 'bg-border' : 'bg-border-strong'
                              }`}
                            />
                          </div>

                          <div className="flex min-w-0 flex-1 items-start pt-2 pb-5 pl-3">
                            <BlueprintStep
                              step={step}
                              align="left"
                              isHighlighted={isHighlighted}
                              onFocus={() => setHoveredStepId(step.id)}
                              onBlur={() => setHoveredStepId(null)}
                            />
                          </div>
                        </div>

                        <div className="hidden md:grid md:grid-cols-[1fr_auto_1fr] md:items-stretch">
                          <div className="flex items-center justify-end py-2.5">
                            {isLeftBranch ? (
                              <div className="flex w-full items-center justify-end gap-4">
                                <BlueprintStep
                                  step={step}
                                  align="right"
                                  isHighlighted={isHighlighted}
                                  onFocus={() => setHoveredStepId(step.id)}
                                  onBlur={() => setHoveredStepId(null)}
                                />
                                <span
                                  aria-hidden="true"
                                  className={`h-px shrink-0 transition-[width,background-color] duration-200 ${
                                    isHighlighted
                                      ? 'w-11 bg-accent'
                                      : 'w-8 bg-border-strong'
                                  }`}
                                />
                              </div>
                            ) : null}
                          </div>

                          <div className="flex flex-col items-center">
                            <span
                              aria-hidden="true"
                              className="w-px flex-1 bg-border-strong"
                            />
                            <span
                              className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-serif text-sm italic tabular-nums transition-[border-color,background-color,color,transform] duration-200 ${
                                isHighlighted
                                  ? 'scale-110 border-accent bg-accent-soft text-accent-ink'
                                  : 'border-ink/35 bg-canvas text-ink'
                              }`}
                            >
                              {formattedNumber}
                            </span>
                            <span
                              aria-hidden="true"
                              className={`w-px flex-1 ${
                                isLast ? 'bg-border' : 'bg-border-strong'
                              }`}
                            />
                          </div>

                          <div className="flex items-center justify-start py-2.5">
                            {!isLeftBranch ? (
                              <div className="flex w-full items-center justify-start gap-4">
                                <span
                                  aria-hidden="true"
                                  className={`h-px shrink-0 transition-[width,background-color] duration-200 ${
                                    isHighlighted
                                      ? 'w-11 bg-accent'
                                      : 'w-8 bg-border-strong'
                                  }`}
                                />
                                <BlueprintStep
                                  step={step}
                                  align="left"
                                  isHighlighted={isHighlighted}
                                  onFocus={() => setHoveredStepId(step.id)}
                                  onBlur={() => setHoveredStepId(null)}
                                />
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>

                <div className="flex flex-col items-start md:items-center">
                  <div
                    className="ml-4.5 mb-2 h-5 w-px bg-border md:ml-0"
                    aria-hidden="true"
                  />
                  <span className="font-serif text-xs italic text-primary-ink">
                    Galeri Siap Diserahkan
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
