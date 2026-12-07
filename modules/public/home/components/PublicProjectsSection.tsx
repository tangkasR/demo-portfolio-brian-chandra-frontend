'use client';

import { ArrowUpRight, Calendar, Mail, MapPin, MessageCircle } from 'lucide-react';
import { TiltMediaFrame } from '@/components/InteractiveSurface';
import { SkeletonImage } from '@/components/SkeletonImage';
import { EditorialCameraCanvas } from '@/modules/public/home/components/EditorialCameraCanvas';
import { LookbookHeader } from '@/modules/public/home/components/LookbookHeader';
import {
  SectionEmptyState,
  SectionErrorNotice,
  SectionLoadingSkeleton,
} from '@/modules/public/home/components/SectionState';
import type {
  PublicProfile,
  PublicProject,
} from '@/modules/public/home/home.schema';
import {
  buildWhatsAppHref,
  formatIndonesianDate,
} from '@/modules/public/home/home.utils';

interface PublicProjectsSectionProps {
  profile?: PublicProfile;
  projects: PublicProject[];
  isLoading: boolean;
  errorMessage?: string | null;
  onRetry?: () => void;
}

export function PublicProjectsSection({
  profile,
  projects,
  isLoading,
  errorMessage,
  onRetry,
}: PublicProjectsSectionProps) {
  const brandName = profile?.brand_name || 'Brian Chandra';
  const whatsappHref = buildWhatsAppHref(
    profile?.phone_whatsapp,
    'Halo Brian, saya tertarik untuk meminta tautan akses portfolio lengkap.',
  );

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-surface-subtle text-ink">
      <EditorialCameraCanvas variant="projects" />

      <LookbookHeader brandName={brandName} sectionTitle="Proyek Pilihan" />

      <div className="relative z-10 mx-auto w-full max-w-6xl flex-1 space-y-6 px-5 pt-2 pb-24 sm:space-y-7 sm:px-10 sm:py-5 md:pb-10 lg:px-14">
        <div className="flex flex-col justify-between gap-4 border-b border-border/75 pb-4 lg:flex-row lg:items-end">
          <h2 className="font-serif text-[clamp(2rem,3.8vw,3.35rem)] leading-[0.98] font-normal tracking-[-0.025em] text-ink book-title-reveal">
            Proyek <span className="italic text-primary-ink">Pilihan</span>
          </h2>

          <p className="max-w-md text-xs leading-relaxed text-ink-muted sm:text-sm lg:text-right book-reveal-right">
            Ringkasan liputan publik terkurasi. Galeri foto lengkap serta video
            highlight dibagikan eksklusif melalui tautan akses pribadi.
          </p>
        </div>

        {isLoading ? (
          <SectionLoadingSkeleton variant="cards" rows={4} />
        ) : errorMessage ? (
          <SectionErrorNotice message={errorMessage} onRetry={onRetry} />
        ) : projects.length === 0 ? (
          <SectionEmptyState message="Daftar proyek publik belum tersedia saat ini." />
        ) : (
          <ul className="grid grid-cols-1 gap-x-7 gap-y-6 md:grid-cols-2 book-reveal book-reveal-delay-1">
            {projects.map((project) => {
              const formattedDate = formatIndonesianDate(project.event_date);

              return (
                <li
                  key={project.id}
                  className="group space-y-3 border-b border-border/70 pb-3.5"
                >
                  <TiltMediaFrame
                    showCorners
                    className="relative aspect-[16/10] w-full overflow-hidden rounded-[2px] bg-canvas"
                  >
                    {project.cover_image_url ? (
                      <SkeletonImage
                        src={project.cover_image_url}
                        alt={project.title}
                        fill
                        unoptimized
                        sizes="(min-width: 768px) 44vw, 100vw"
                        className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.035]"
                      />
                    ) : (
                      <SkeletonImage
                        src="/images/project-cover-fallback.webp"
                        alt={project.title}
                        fill
                        sizes="(min-width: 768px) 44vw, 100vw"
                        className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.035]"
                      />
                    )}
                    {project.is_featured ? (
                      <span className="pointer-events-none absolute top-3 left-3 z-20 rounded-[2px] bg-[#060a14]/75 px-2.5 py-1 font-serif text-[11px] italic text-[#e2c799] backdrop-blur-xs">
                        Kurasi Pilihan
                      </span>
                    ) : null}
                  </TiltMediaFrame>

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-serif text-xl font-normal tracking-tight text-ink transition-colors duration-200 group-hover:text-primary-ink sm:text-2xl">
                        {project.title}
                      </h3>

                      {formattedDate || project.location ? (
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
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
                    </div>

                    {project.description ? (
                      <p className="line-clamp-2 max-w-[58ch] text-xs leading-relaxed text-ink-muted sm:text-sm">
                        {project.description}
                      </p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <aside
          aria-label="Akses portfolio lengkap"
          className="flex flex-col justify-between gap-4 border-t border-border-strong pt-4 lg:flex-row lg:items-center book-reveal book-reveal-delay-2"
        >
          <div className="max-w-xl space-y-1">
            <h3 className="font-serif text-xl font-normal text-ink sm:text-2xl">
              Ingin melihat{' '}
              <span className="italic text-primary-ink">
                galeri lengkap &amp; video highlight?
              </span>
            </h3>
            <p className="text-xs leading-relaxed text-ink-muted sm:text-sm">
              Akses galeri penuh dibagikan secara pribadi melalui tautan klien
              khusus. Hubungi {profile?.full_name || 'Brian Chandra'} secara
              langsung untuk meminta tautan akses Anda.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
            {whatsappHref ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="interactive"
                className="group inline-flex min-h-10 items-center gap-2 rounded-[2px] bg-primary px-5 py-2.5 text-xs font-medium text-primary-foreground transition-[background-color,transform] duration-150 hover:-translate-y-0.5 hover:bg-primary-hover active:scale-[0.98] sm:text-sm"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Minta Akses via WhatsApp</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            ) : null}

            {profile?.email ? (
              <a
                href={`mailto:${profile.email}?subject=${encodeURIComponent('Permintaan Akses Portfolio Lengkap')}`}
                data-cursor="interactive"
                className="inline-flex min-h-10 items-center gap-2 border-b border-border-strong pb-0.5 text-xs font-medium text-ink transition-colors duration-150 hover:border-primary hover:text-primary-ink sm:text-sm"
              >
                <Mail className="h-3.5 w-3.5 text-accent-ink" aria-hidden="true" />
                <span>Kirim Email</span>
              </a>
            ) : null}

            {profile?.instagram_url ? (
              <a
                href={profile.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="interactive"
                className="inline-flex min-h-10 items-center text-xs font-medium text-ink-muted underline decoration-border-strong underline-offset-4 transition-colors hover:text-primary-ink sm:text-sm"
              >
                Instagram
              </a>
            ) : null}
          </div>
        </aside>
      </div>
    </div>
  );
}
