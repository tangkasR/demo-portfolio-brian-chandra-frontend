'use client';

import { Calendar, Film, MapPin } from 'lucide-react';
import { SpotlightCard, TiltMediaFrame } from '@/components/InteractiveSurface';
import { SkeletonImage } from '@/components/SkeletonImage';
import { EditorialCameraCanvas } from '@/modules/public/home/components/EditorialCameraCanvas';
import { LookbookHeader } from '@/modules/public/home/components/LookbookHeader';
import { formatIndonesianDate } from '@/modules/public/home/home.utils';
import type { ShareProject } from '@/modules/public/share/share.schema';

interface ProjectDetailVideoSectionProps {
  brandName: string;
  project: ShareProject;
}

export function ProjectDetailVideoSection({
  brandName,
  project,
}: ProjectDetailVideoSectionProps) {
  const formattedDate = formatIndonesianDate(project.event_date);

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-canvas text-ink">
      <EditorialCameraCanvas variant="projects" />

      <LookbookHeader brandName={brandName} sectionTitle="Detail & Video" />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center px-5 pt-2 pb-24 sm:px-10 sm:py-5 md:pb-10 lg:px-14">
        <div className="grid w-full grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-12">
          <div className="order-2 space-y-5 lg:order-1 lg:col-span-4">
            <h2 className="font-serif text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.02] font-normal tracking-[-0.02em] text-ink book-title-reveal">
              {project.title}
            </h2>

            {formattedDate || project.location ? (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-muted book-reveal book-reveal-delay-1">
                {formattedDate ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar
                      className="h-3.5 w-3.5 text-primary-ink"
                      aria-hidden="true"
                    />
                    <span>{formattedDate}</span>
                  </span>
                ) : null}
                {project.location ? (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin
                      className="h-3.5 w-3.5 text-accent-ink"
                      aria-hidden="true"
                    />
                    <span>{project.location}</span>
                  </span>
                ) : null}
              </div>
            ) : null}

            <p className="max-w-[44ch] whitespace-pre-line border-t border-border pt-4 text-xs leading-relaxed text-ink-muted sm:text-sm book-reveal book-reveal-delay-2">
              {project.description ||
                'Dokumentasi liputan acara pilihan dalam rangkaian kurasi portofolio pribadi.'}
            </p>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-8 book-reveal-scale book-reveal-delay-1">
            {project.video_url ? (
              <div className="space-y-3">
                <SpotlightCard
                  as="div"
                  className="overflow-hidden rounded-[var(--radius-sm)] border border-border-strong bg-[#060911]"
                >
                  <video
                    controls
                    playsInline
                    preload="metadata"
                    poster={project.cover_image_url || undefined}
                    className="relative z-10 aspect-video max-h-[58dvh] w-full object-contain"
                  >
                    <source
                      src={project.video_url}
                      type={project.video_mime_type || undefined}
                    />
                    Peramban Anda belum mendukung pemutaran video ini.
                  </video>
                </SpotlightCard>
                <p className="flex items-center gap-2 text-xs text-ink-muted">
                  <Film
                    className="h-3.5 w-3.5 text-primary-ink"
                    aria-hidden="true"
                  />
                  <span>Video highlight — {project.title}</span>
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <TiltMediaFrame
                  showCorners
                  className="relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-sm)] bg-surface-subtle"
                >
                  {project.cover_image_url ? (
                    <SkeletonImage
                      src={project.cover_image_url}
                      alt={project.title}
                      fill
                      priority
                      unoptimized
                      sizes="(min-width: 1024px) 60vw, 100vw"
                      className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025]"
                    />
                  ) : (
                    <SkeletonImage
                      src="/images/project-cover-fallback.webp"
                      alt={project.title}
                      fill
                      priority
                      sizes="(min-width: 1024px) 60vw, 100vw"
                      className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025]"
                    />
                  )}
                </TiltMediaFrame>
                <p className="text-xs text-ink-muted">
                  Proyek ini berfokus pada dokumentasi fotografi tanpa video
                  highlight.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
