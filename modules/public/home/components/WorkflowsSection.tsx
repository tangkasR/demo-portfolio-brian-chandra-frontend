'use client';

import { useState } from 'react';
import { TiltMediaFrame } from '@/components/InteractiveSurface';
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

function StepAnnotation({
  step,
  isHighlighted,
  align = 'left',
}: {
  step: PublicWorkflow;
  isHighlighted: boolean;
  align?: 'left' | 'center';
}) {
  return (
    <div className={align === 'center' ? 'text-center' : 'text-left'}>
      <h3
        className={`font-serif text-base font-normal tracking-tight transition-[color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:text-lg ${
          isHighlighted ? '-translate-y-0.5 text-primary-ink' : 'text-ink'
        }`}
      >
        {step.title}
      </h3>
      {step.description ? (
        <p className="mt-1 line-clamp-3 whitespace-pre-line text-xs leading-snug text-ink-muted">
          {step.description}
        </p>
      ) : null}
    </div>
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

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-start px-5 pt-3 pb-24 sm:px-10 sm:pt-8 sm:pb-10 md:pb-8 lg:px-14 lg:pt-[6dvh]">
        {isLoading ? (
          <SectionLoadingSkeleton variant="timeline" rows={4} />
        ) : errorMessage ? (
          <div className="w-full">
            <SectionErrorNotice message={errorMessage} onRetry={onRetry} />
          </div>
        ) : (
          <div className="w-full space-y-6 sm:space-y-8">
            <div className="grid grid-cols-1 items-end gap-4 lg:grid-cols-12 lg:gap-8">
              <div className="space-y-1.5 lg:col-span-7">
                <h2 className="font-serif text-[clamp(2rem,3.6vw,3.15rem)] leading-[0.98] font-normal tracking-[-0.025em] text-ink book-title-reveal">
                  Alur Kerja{' '}
                  <span className="italic text-primary-ink">Terstruktur</span>
                </h2>
                <p className="max-w-[52ch] text-xs leading-relaxed text-ink-muted sm:text-sm book-reveal book-reveal-delay-1">
                  Rangkaian tahapan dari konsultasi konsep hingga kurasi galeri
                  akhir agar setiap proyek berjalan tenang dan tepat waktu.
                </p>
              </div>

              <div className="lg:col-span-5 book-reveal-scale book-reveal-delay-1">
                <TiltMediaFrame
                  showCorners
                  className="relative aspect-[16/9] w-full overflow-hidden rounded-[2px] bg-surface-subtle sm:aspect-[21/9] lg:aspect-[16/8]"
                >
                  <SkeletonImage
                    src="/images/workflow.jpeg"
                    alt="Proses kurasi cetakan fotografi di meja studio"
                    fill
                    priority
                    wrapperClassName="!absolute inset-0"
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
                {/* Desktop: horizontal alternating architectural blueprint tree */}
                <div className="hidden lg:block">
                  <div className="mb-2 flex items-center justify-between text-xs font-serif italic text-ink-muted">
                    <span>Konsultasi Awal</span>
                    <span className="text-primary-ink">
                      Galeri Siap Diserahkan
                    </span>
                  </div>

                  <ol
                    aria-label="Tahapan alur kerja fotografi"
                    className="pbc-dim-list flex w-full items-stretch"
                  >
                    {workflows.map((step, idx) => {
                      const isFirst = idx === 0;
                      const isLast = idx === workflows.length - 1;
                      const isTopBranch = idx % 2 === 0;
                      const isHighlighted = hoveredStepId === step.id;
                      const formattedNumber = String(step.step_number).padStart(
                        2,
                        '0',
                      );

                      return (
                        <li
                          key={step.id}
                          onMouseEnter={() => setHoveredStepId(step.id)}
                          onMouseLeave={() => setHoveredStepId(null)}
                          className="grid min-w-0 flex-1 grid-rows-[1fr_auto_1fr] px-1.5"
                        >
                          <div className="flex flex-col items-center justify-end">
                            {isTopBranch ? (
                              <>
                                <div className="pb-2">
                                  <StepAnnotation
                                    step={step}
                                    isHighlighted={isHighlighted}
                                    align="center"
                                  />
                                </div>
                                <span
                                  aria-hidden="true"
                                  className={`h-5 w-px transition-colors duration-200 ${
                                    isHighlighted
                                      ? 'bg-accent'
                                      : 'bg-border-strong'
                                  }`}
                                />
                              </>
                            ) : null}
                          </div>

                          <div className="flex items-center">
                            <span
                              aria-hidden="true"
                              className={`h-px flex-1 ${
                                isFirst ? 'bg-border/45' : 'bg-border-strong'
                              }`}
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
                              className={`h-px flex-1 ${
                                isLast ? 'bg-border/45' : 'bg-border-strong'
                              }`}
                            />
                          </div>

                          <div className="flex flex-col items-center justify-start">
                            {!isTopBranch ? (
                              <>
                                <span
                                  aria-hidden="true"
                                  className={`h-5 w-px transition-colors duration-200 ${
                                    isHighlighted
                                      ? 'bg-accent'
                                      : 'bg-border-strong'
                                  }`}
                                />
                                <div className="pt-2">
                                  <StepAnnotation
                                    step={step}
                                    isHighlighted={isHighlighted}
                                    align="center"
                                  />
                                </div>
                              </>
                            ) : null}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </div>

                {/* Mobile & Tablet: clean unboxed vertical spine */}
                <div className="lg:hidden">
                  <div className="flex flex-col items-start">
                    <span className="font-serif text-xs italic text-ink-muted">
                      Konsultasi Awal
                    </span>
                    <div
                      className="ml-3.5 mt-1.5 h-3 w-px bg-border-strong"
                      aria-hidden="true"
                    />
                  </div>

                  <ol
                    aria-label="Tahapan alur kerja fotografi"
                    className="pbc-dim-list w-full"
                  >
                    {workflows.map((step, idx) => {
                      const isLast = idx === workflows.length - 1;
                      const isHighlighted = hoveredStepId === step.id;
                      const formattedNumber = String(step.step_number).padStart(
                        2,
                        '0',
                      );

                      return (
                        <li
                          key={step.id}
                          onMouseEnter={() => setHoveredStepId(step.id)}
                          onMouseLeave={() => setHoveredStepId(null)}
                          className="flex items-stretch"
                        >
                          <div className="flex w-7 shrink-0 flex-col items-center">
                            <span
                              className="h-2 w-px bg-border-strong"
                              aria-hidden="true"
                            />
                            <span
                              className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-serif text-[11px] italic tabular-nums transition-[border-color,background-color,color,transform] duration-200 ${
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

                          <div className="min-w-0 flex-1 pt-1 pb-4 pl-3.5">
                            <StepAnnotation
                              step={step}
                              isHighlighted={isHighlighted}
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ol>

                  <div className="flex flex-col items-start">
                    <div
                      className="ml-3.5 mb-1.5 h-3 w-px bg-border"
                      aria-hidden="true"
                    />
                    <span className="font-serif text-xs italic text-primary-ink">
                      Galeri Siap Diserahkan
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
