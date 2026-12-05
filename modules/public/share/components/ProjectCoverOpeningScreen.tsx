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
  project: ShareProject;
  projectNumber: number;
  totalProjects: number;
  hasNextProject: boolean;
  onOpenProject: () => void;
}

export function ProjectCoverOpeningScreen({
  brandName,
  project,
  projectNumber,
  totalProjects,
  hasNextProject,
  onOpenProject,
}: ProjectCoverOpeningScreenProps) {
  const { goToSection, nextSection } = useBookScroll();
  const formattedDate = formatIndonesianDate(project.event_date);
  const displayBrand = brandName === 'Brian' ? 'Brian Chandra' : brandName;

  return (
    <div className="relative flex min-h-dvh flex-col justify-between overflow-hidden bg-[#0b111e] text-[#f8fafc]">
      {project.cover_image_url ? (
        <Image
          src={project.cover_image_url}
          alt={`Sampul proyek ${project.title}`}
          fill
          unoptimized
          sizes="100vw"
          className="object-cover object-center"
        />
      ) : (
        <Image
          src="/images/studio-backdrop.jpg"
          alt={`Sampul arsitektural proyek ${project.title}`}
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b111e]/95 via-[#0b111e]/45 to-[#0b111e]/45"
      />

      <header className="relative z-10 flex items-center justify-between gap-4 px-6 py-6 sm:px-12 lg:px-16">
        <button
          type="button"
          onClick={() => goToSection(0)}
          aria-label={`Kembali ke profil ${displayBrand}`}
          className="inline-flex min-h-10 items-center rounded-[var(--radius-sm)] transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4b483]"
        >
          <BrandLogo
            variant="compact"
            tone="on-dark"
            size="sm"
            className="sm:hidden"
            title={displayBrand}
          />
          <BrandLogo
            variant="full"
            tone="on-dark"
            size="sm"
            className="hidden sm:inline-flex"
            title={displayBrand}
          />
        </button>

        <div className="flex items-center gap-3">
          <span className="rounded-full border border-[#f8fafc]/20 bg-[#0b111e]/45 px-3 py-1 text-xs font-medium tabular-nums text-[#f1f5f9]/90 backdrop-blur-sm">
            Proyek {projectNumber} dari {totalProjects}
          </span>
          <ThemeToggle variant="icon" />
        </div>
      </header>

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col justify-end px-6 pb-10 sm:px-12 sm:pb-14 lg:px-16">
        <div className="max-w-2xl space-y-5">
          <div className="h-px w-14 bg-[#d4b483]" aria-hidden="true" />

          <h2 className="font-serif text-4xl leading-[1.08] font-normal tracking-tight text-[#f8fafc] sm:text-6xl">
            {project.title}
          </h2>

          {formattedDate || project.location ? (
            <div className="flex flex-wrap items-center gap-5 text-sm text-[#f1f5f9]/80">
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

          <div className="flex flex-wrap items-center gap-5 pt-3">
            <button
              type="button"
              onClick={onOpenProject}
              className="inline-flex min-h-11 items-center justify-center rounded-[var(--radius-sm)] bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-[background-color,transform] duration-150 hover:bg-primary-hover active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4b483]"
            >
              Buka Project
            </button>

            {hasNextProject ? (
              <button
                type="button"
                onClick={nextSection}
                className="inline-flex min-h-10 items-center gap-2 text-xs font-medium text-[#f1f5f9]/75 transition-colors hover:text-[#f8fafc]"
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
