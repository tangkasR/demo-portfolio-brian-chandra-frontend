'use client';

import Image from 'next/image';
import { Calendar, ChevronDown, MapPin } from 'lucide-react';
import { useBookScroll } from '@/components/BookScrollContainer';
import { BrandLogo } from '@/components/BrandLogo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { formatIndonesianDate } from '@/modules/public/home/home.utils';
import type { ShareProject } from '@/modules/public/share/share.schema';

interface ProjectCoverOpeningScreenProps {
  brandName: string;
  tagline?: string | null;
  project: ShareProject;
  projectNumber: number;
  totalProjects: number;
  hasNextProject: boolean;
  onOpenProject: () => void;
}

export function ProjectCoverOpeningScreen({
  brandName,
  tagline,
  project,
  projectNumber,
  totalProjects,
  hasNextProject,
  onOpenProject,
}: ProjectCoverOpeningScreenProps) {
  const { goToSection, nextSection } = useBookScroll();
  const formattedDate = formatIndonesianDate(project.event_date);
  const displayBrand = brandName === 'Brian' ? 'Brian Chandra' : brandName;
  const displaySubtitle = tagline?.trim() || null;

  return (
    <div className="relative flex min-h-dvh flex-col justify-between overflow-hidden bg-[#0b111e] text-[#f8fafc]">
      {project.cover_image_url ? (
        <Image
          src={project.cover_image_url}
          alt={`Sampul proyek ${project.title}`}
          fill
          priority
          unoptimized
          sizes="100vw"
          className="object-cover object-center"
        />
      ) : (
        <Image
          src="/images/studio-backdrop.jpg"
          alt={`Sampul arsitektural proyek ${project.title}`}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060a14]/95 via-[#060a14]/45 to-[#060a14]/45"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3.5 z-[5] border border-[#f8fafc]/12 sm:inset-6"
      />

      <header className="relative z-10 flex items-center justify-between gap-2 px-4 py-4 sm:gap-4 sm:px-10 sm:py-6 lg:px-14">
        <button
          type="button"
          onClick={() => goToSection(0)}
          aria-label={`Kembali ke profil ${displayBrand}`}
          className="inline-flex min-h-10 shrink-0 items-center rounded-[var(--radius-sm)] transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4b483]"
        >
          <span className="inline-flex sm:hidden">
            <BrandLogo
              variant="compact"
              tone="on-dark"
              size="sm"
              title={displayBrand}
              subtitle={displaySubtitle}
            />
          </span>
          <span className="hidden sm:inline-flex">
            <BrandLogo
              variant="full"
              tone="on-dark"
              size="sm"
              title={displayBrand}
              subtitle={displaySubtitle}
            />
          </span>
        </button>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <span className="shrink-0 whitespace-nowrap rounded-full border border-[#f8fafc]/20 bg-[#0b111e]/45 px-2.5 py-1 text-[11px] font-medium tabular-nums text-[#f1f5f9]/90 backdrop-blur-sm sm:px-3 sm:text-xs">
            Proyek {projectNumber} dari {totalProjects}
          </span>
          <ThemeToggle variant="icon" />
        </div>
      </header>

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col justify-end px-6 pb-24 sm:px-12 sm:pb-14 lg:px-16">
        <div className="max-w-3xl space-y-5">
          <div className="h-px w-16 bg-[#d4b483]" aria-hidden="true" />

          <h2 className="font-serif text-[clamp(2.4rem,6.5vw,5.75rem)] leading-[0.94] font-normal tracking-[-0.025em] text-[#f8fafc]">
            {project.title}
          </h2>

          {formattedDate || project.location ? (
            <div className="flex flex-wrap items-center gap-5 text-sm text-[#f1f5f9]/85">
              {formattedDate ? (
                <span className="inline-flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#d4b483]" aria-hidden="true" />
                  <span>{formattedDate}</span>
                </span>
              ) : null}
              {project.location ? (
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#d4b483]" aria-hidden="true" />
                  <span>{project.location}</span>
                </span>
              ) : null}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-5 border-t border-[#f8fafc]/15 pt-5">
            <button
              type="button"
              onClick={onOpenProject}
              className="pbc-btn-sheen inline-flex min-h-11 items-center justify-center rounded-[2px] border border-primary/80 bg-primary px-7 py-3 text-sm font-medium tracking-wide text-primary-foreground transition-[background-color,border-color,transform] duration-150 hover:border-[#d4b483]/60 hover:bg-primary-hover active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4b483]"
            >
              Buka Project
            </button>

            {hasNextProject ? (
              <button
                type="button"
                onClick={nextSection}
                className="inline-flex min-h-10 items-center gap-2 text-xs font-medium text-[#f1f5f9]/80 transition-colors hover:text-[#f8fafc]"
              >
                <span>Lewati ke proyek berikutnya</span>
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
