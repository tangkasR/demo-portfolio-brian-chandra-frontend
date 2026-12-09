'use client';

import { useCallback, useMemo, useState } from 'react';
import {
  BookScrollContainer,
  type BookSectionItem,
} from '@/components/BookScrollContainer';
import { OpeningScreen } from '@/components/OpeningScreen';
import { isApiError } from '@/lib/api-client';
import { AdvantagesSection } from '@/modules/public/home/components/AdvantagesSection';
import { ClosingThankYouSection } from '@/modules/public/home/components/ClosingThankYouSection';
import { GearsSection } from '@/modules/public/home/components/GearsSection';
import { PersonalInfoSection } from '@/modules/public/home/components/PersonalInfoSection';
import { PublicProjectsSection } from '@/modules/public/home/components/PublicProjectsSection';
import { ServicesSection } from '@/modules/public/home/components/ServicesSection';
import { WorkflowsSection } from '@/modules/public/home/components/WorkflowsSection';
import { usePublicHomeQuery } from '@/modules/public/home/home.hooks';

export function PublicHomePage() {
  const [hasEntered, setHasEntered] = useState(false);
  const { data, isLoading, error, refetch } = usePublicHomeQuery();

  const errorMessage = error
    ? isApiError(error)
      ? error.message
      : 'Tidak dapat memuat data portofolio saat ini.'
    : null;

  const brandName = data?.profile.brand_name || 'Brian Chandra';
  const fullName = data?.profile.full_name || 'Brian Chandra';
  const tagline = data?.profile.tagline ?? null;
  const city = data?.profile.city || null;

  const handleRetry = useCallback(() => {
    void refetch();
  }, [refetch]);

  const sections = useMemo<BookSectionItem[]>(
    () => [
      {
        id: 'personal-info',
        label: 'Profil',
        render: () => (
          <PersonalInfoSection
            profile={data?.profile}
            isLoading={isLoading}
            errorMessage={errorMessage}
            onRetry={handleRetry}
          />
        ),
      },
      {
        id: 'services',
        label: 'Layanan',
        render: () => (
          <ServicesSection
            brandName={brandName}
            tagline={tagline}
            services={data?.services ?? []}
            isLoading={isLoading}
            errorMessage={errorMessage}
            onRetry={handleRetry}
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
            advantages={data?.advantages ?? []}
            isLoading={isLoading}
            errorMessage={errorMessage}
            onRetry={handleRetry}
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
            gears={data?.gears ?? []}
            isLoading={isLoading}
            errorMessage={errorMessage}
            onRetry={handleRetry}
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
            workflows={data?.workflows ?? []}
            isLoading={isLoading}
            errorMessage={errorMessage}
            onRetry={handleRetry}
          />
        ),
      },
      {
        id: 'projects',
        label: 'Proyek',
        render: () => (
          <PublicProjectsSection
            profile={data?.profile}
            projects={data?.projects ?? []}
            isLoading={isLoading}
            errorMessage={errorMessage}
            onRetry={handleRetry}
          />
        ),
      },
      {
        id: 'thank-you',
        label: 'Terima Kasih',
        render: () => (
          <ClosingThankYouSection
            profile={data?.profile}
            mode="public"
            isLoading={isLoading}
          />
        ),
      },
    ],
    [brandName, data, errorMessage, handleRetry, isLoading, tagline],
  );

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-canvas">
      <BookScrollContainer sections={sections} disabled={!hasEntered} />
      <OpeningScreen
        isOpen={!hasEntered}
        onEnter={() => setHasEntered(true)}
        brandName={brandName}
        fullName={fullName}
        tagline={tagline}
        city={city}
        ctaLabel="Buka Portfolio"
        imageSrc="/images/opening-cover.webp"
        imageAlt="Halaman pembuka lookbook fotografi acara dan pernikahan Brian Chandra"
      />
    </div>
  );
}
