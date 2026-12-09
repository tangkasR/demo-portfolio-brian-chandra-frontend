'use client';

import { useCallback, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BookScrollContainer,
  type BookSectionItem,
} from '@/components/BookScrollContainer';
import { OpeningScreen } from '@/components/OpeningScreen';
import { AdvantagesSection } from '@/modules/public/home/components/AdvantagesSection';
import { ClosingThankYouSection } from '@/modules/public/home/components/ClosingThankYouSection';
import { EditorialCameraCanvas } from '@/modules/public/home/components/EditorialCameraCanvas';
import { GearsSection } from '@/modules/public/home/components/GearsSection';
import { LookbookHeader } from '@/modules/public/home/components/LookbookHeader';
import { PersonalInfoSection } from '@/modules/public/home/components/PersonalInfoSection';
import { ServicesSection } from '@/modules/public/home/components/ServicesSection';
import { WorkflowsSection } from '@/modules/public/home/components/WorkflowsSection';
import { buildWhatsAppHref } from '@/modules/public/home/home.utils';
import { ProjectCoverOpeningScreen } from '@/modules/public/share/components/ProjectCoverOpeningScreen';
import { ProjectDetailVideoSection } from '@/modules/public/share/components/ProjectDetailVideoSection';
import { ProjectImagesGallerySection } from '@/modules/public/share/components/ProjectImagesGallerySection';
import {
  ShareLoadingScreen,
  ShareStatusScreen,
} from '@/modules/public/share/components/ShareStatusScreen';
import { resolveShareErrorStatus } from '@/modules/public/share/share.api';
import {
  useShareContactProfileQuery,
  useSharedPortfolioQuery,
} from '@/modules/public/share/share.hooks';
import { buttonPrimaryCls, buttonSecondaryCls } from '@/utils/form-styles';

interface SharedPortfolioPageProps {
  token: string;
}

export function SharedPortfolioPage({ token }: SharedPortfolioPageProps) {
  const { data, isLoading, isError, error, refetch } =
    useSharedPortfolioQuery(token);

  const shouldLoadFallbackContact = isError || (!isLoading && !data);
  const { data: contactProfile } = useShareContactProfileQuery(
    shouldLoadFallbackContact,
  );

  const [hasEntered, setHasEntered] = useState(false);
  const [openedProjectIds, setOpenedProjectIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [activeSectionId, setActiveSectionId] = useState<string>('personal-info');

  const handleOpenProject = useCallback((projectId: string) => {
    setOpenedProjectIds((prev) => {
      if (prev.has(projectId)) {
        return prev;
      }
      const next = new Set(prev);
      next.add(projectId);
      return next;
    });
    setActiveSectionId(`project-${projectId}-detail`);
  }, []);

  const handleActiveSectionChange = useCallback((nextSectionId: string) => {
    setActiveSectionId(nextSectionId);
    setOpenedProjectIds((prev) => {
      if (prev.size === 0) {
        return prev;
      }

      let changed = false;
      const next = new Set<string>();
      for (const projectId of prev) {
        const staysInsideProject =
          nextSectionId === `project-${projectId}-detail` ||
          nextSectionId === `project-${projectId}-gallery`;
        if (staysInsideProject) {
          next.add(projectId);
        } else {
          changed = true;
        }
      }

      return changed ? next : prev;
    });
  }, []);

  const sections = useMemo<BookSectionItem[]>(() => {
    if (!data) {
      return [];
    }

    const { profile, services, advantages, gears, workflows, projects } = data;
    const brandName = profile.brand_name || 'Brian Chandra';
    const tagline = profile.tagline ?? null;
    const totalProjects = projects.length;

    const list: BookSectionItem[] = [
      {
        id: 'personal-info',
        label: 'Profil',
        render: () => (
          <PersonalInfoSection profile={profile} isLoading={false} />
        ),
      },
      {
        id: 'services',
        label: 'Layanan',
        render: () => (
          <ServicesSection
            brandName={brandName}
            tagline={tagline}
            services={services}
            isLoading={false}
          />
        ),
      },
      {
        id: 'advantages',
        label: 'Keunggulan',
        render: () => (
          <AdvantagesSection
            brandName={brandName}
            tagline={tagline}
            advantages={advantages}
            isLoading={false}
          />
        ),
      },
      {
        id: 'gears',
        label: 'Perangkat',
        render: () => (
          <GearsSection
            brandName={brandName}
            tagline={tagline}
            gears={gears}
            isLoading={false}
          />
        ),
      },
      {
        id: 'workflows',
        label: 'Alur Kerja',
        render: () => (
          <WorkflowsSection
            brandName={brandName}
            tagline={tagline}
            workflows={workflows}
            isLoading={false}
          />
        ),
      },
    ];

    if (totalProjects === 0) {
      const whatsappHref = buildWhatsAppHref(
        profile.phone_whatsapp,
        'Halo Brian, tautan portofolio yang saya buka belum menampilkan proyek. Mohon informasinya.',
      );

      list.push({
        id: 'projects-empty',
        label: 'Proyek',
        render: () => (
          <div className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-surface-subtle text-ink">
            <EditorialCameraCanvas variant="projects" />
            <LookbookHeader
              brandName={brandName}
              tagline={tagline}
              sectionTitle="Proyek Pilihan"
            />
            <div className="relative z-10 mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center space-y-5 px-6 pt-2 pb-16 text-center sm:px-12 book-reveal-scale">
              <div
                className="mx-auto h-px w-12 bg-accent book-line-reveal"
                aria-hidden="true"
              />
              <h2 className="font-serif text-3xl font-normal tracking-tight text-ink sm:text-4xl">
                Belum Ada Proyek pada Tautan Ini
              </h2>
              <p className="text-sm leading-relaxed text-ink-muted">
                Belum ada proyek yang ditautkan ke akses pribadi ini. Hubungi{' '}
                {profile.full_name} bila Anda memerlukan pembaruan daftar proyek.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                {whatsappHref ? (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="interactive"
                    className={buttonPrimaryCls}
                  >
                    Hubungi via WhatsApp
                  </a>
                ) : null}
                <Link
                  href="/"
                  data-cursor="interactive"
                  className={buttonSecondaryCls}
                >
                  Kembali ke Beranda
                </Link>
              </div>
            </div>
          </div>
        ),
      });
    } else {
      projects.forEach((project, idx) => {
        const projectNumber = idx + 1;
        const hasNextProject = idx < totalProjects - 1;

        if (!openedProjectIds.has(project.id)) {
          list.push({
            id: `project-${project.id}-cover`,
            label: `Sampul: ${project.title}`,
            themeVariant: 'dark-overlay',
            render: () => (
              <ProjectCoverOpeningScreen
                brandName={brandName}
                tagline={tagline}
                project={project}
                projectNumber={projectNumber}
                totalProjects={totalProjects}
                hasNextProject={hasNextProject}
                onOpenProject={() => handleOpenProject(project.id)}
              />
            ),
          });
          return;
        }

        list.push(
          {
            id: `project-${project.id}-detail`,
            label: `Detail: ${project.title}`,
            render: () => (
              <ProjectDetailVideoSection
                brandName={brandName}
                tagline={tagline}
                project={project}
              />
            ),
          },
          {
            id: `project-${project.id}-gallery`,
            label: `Galeri: ${project.title}`,
            render: () => (
              <ProjectImagesGallerySection
                brandName={brandName}
                tagline={tagline}
                project={project}
              />
            ),
          },
        );
      });
    }

    list.push({
      id: 'thank-you',
      label: 'Terima Kasih',
      render: () => (
        <ClosingThankYouSection
          profile={profile}
          mode="client"
          isLoading={false}
        />
      ),
    });

    return list;
  }, [data, handleOpenProject, openedProjectIds]);

  if (isLoading) {
    return <ShareLoadingScreen />;
  }

  if (isError || !data) {
    return (
      <ShareStatusScreen
        status={resolveShareErrorStatus(error)}
        profile={contactProfile}
        onRetry={() => void refetch()}
      />
    );
  }

  const { profile } = data;
  const brandName = profile.brand_name || 'Brian Chandra';

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-canvas">
      <BookScrollContainer
        sections={sections}
        disabled={!hasEntered}
        activeSectionId={activeSectionId}
        onActiveSectionChange={handleActiveSectionChange}
      />
      <OpeningScreen
        isOpen={!hasEntered}
        onEnter={() => setHasEntered(true)}
        brandName={brandName}
        fullName={profile.full_name}
        tagline={profile.tagline ?? null}
        city={profile.city}
        ctaLabel="Buka Portfolio"
        imageSrc="/images/opening-cover.webp"
        imageAlt={`Halaman pembuka portofolio pribadi ${profile.full_name}`}
      />
    </div>
  );
}
