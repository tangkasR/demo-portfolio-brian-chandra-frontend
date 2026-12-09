'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { TiltMediaFrame } from '@/components/InteractiveSurface';
import { SkeletonImage } from '@/components/SkeletonImage';
import { EditorialCameraCanvas } from '@/modules/public/home/components/EditorialCameraCanvas';
import { LookbookHeader } from '@/modules/public/home/components/LookbookHeader';
import { SectionEmptyState } from '@/modules/public/home/components/SectionState';
import type { ShareProject } from '@/modules/public/share/share.schema';

interface ProjectImagesGallerySectionProps {
  brandName: string;
  tagline?: string | null;
  project: ShareProject;
}

const emptySubscribe = () => () => {};

export function ProjectImagesGallerySection({
  brandName,
  tagline,
  project,
}: ProjectImagesGallerySectionProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const images = project.project_images;

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  const showPrevImage = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || images.length === 0) {
        return prev;
      }
      return (prev - 1 + images.length) % images.length;
    });
  }, [images.length]);

  const showNextImage = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || images.length === 0) {
        return prev;
      }
      return (prev + 1) % images.length;
    });
  }, [images.length]);

  useEffect(() => {
    if (lightboxIndex === null) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        showPrevImage();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        showNextImage();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, closeLightbox, showPrevImage, showNextImage]);

  const activeImage =
    lightboxIndex !== null ? images[lightboxIndex] ?? null : null;

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-surface-subtle text-ink">
      <EditorialCameraCanvas variant="projects" />

      <LookbookHeader
        brandName={brandName}
        tagline={tagline}
        sectionTitle="Galeri Foto"
      />

      <div className="relative z-10 mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 pt-3 pb-24 sm:space-y-6 sm:px-10 sm:pt-8 sm:pb-10 md:pb-10 lg:px-14 lg:pt-[6dvh]">
        <div className="flex flex-col justify-between gap-2.5 border-b border-border pb-3.5 sm:flex-row sm:items-end sm:pb-4">
          <h2 className="font-serif text-[clamp(1.8rem,3.8vw,3.15rem)] leading-[1.02] font-normal tracking-[-0.025em] text-ink book-title-reveal">
            Galeri <span className="italic text-primary-ink">{project.title}</span>
          </h2>

          <p className="text-xs text-ink-muted tabular-nums book-reveal-right">
            {images.length} foto · Ketuk gambar untuk layar penuh
          </p>
        </div>

        {images.length === 0 ? (
          <SectionEmptyState message="Belum ada foto galeri yang tersedia untuk proyek ini." />
        ) : (
          <div className="pbc-dim-list columns-2 gap-2.5 space-y-2.5 sm:columns-3 sm:gap-3.5 sm:space-y-3.5 lg:columns-4 lg:gap-4 lg:space-y-4 book-reveal book-reveal-delay-1">
            {images.map((item, idx) => (
              <figure key={item.id} className="break-inside-avoid space-y-1.5">
                <TiltMediaFrame
                  showCorners
                  className="overflow-hidden rounded-[2px] bg-canvas"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    aria-label={`Perbesar foto ${idx + 1} dari ${project.title}`}
                    data-cursor="media"
                    className="group relative block w-full cursor-zoom-in text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <SkeletonImage
                      src={item.image_url}
                      alt={
                        item.caption ||
                        `Dokumentasi ${project.title} foto ${idx + 1}`
                      }
                      width={item.width || 1200}
                      height={item.height || 800}
                      unoptimized
                      loadingPlaceholderClassName="min-h-[120px] w-full sm:min-h-[180px]"
                      wrapperClassName="w-full"
                      className="h-auto w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.025]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 z-10 hidden h-14 bg-gradient-to-t from-[#060a14]/55 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100 sm:block"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-2.5 bottom-2.5 z-20 hidden items-center gap-1.5 rounded-[2px] border border-[#f8fafc]/25 bg-[#0b111e]/75 px-2.5 py-1 text-[11px] font-medium text-[#f8fafc] opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100 sm:inline-flex"
                    >
                      <Expand className="h-3 w-3 text-[#d4b483]" />
                      <span>Perbesar</span>
                    </span>
                  </button>
                </TiltMediaFrame>
                {item.caption ? (
                  <figcaption className="font-serif text-[11px] italic leading-relaxed text-ink-muted sm:text-xs">
                    {item.caption}
                  </figcaption>
                ) : null}
              </figure>
            ))}
          </div>
        )}
      </div>

      {mounted && activeImage
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Tampilan penuh foto ${lightboxIndex !== null ? lightboxIndex + 1 : 1} dari ${project.title}`}
              className="fixed inset-0 z-[60] flex flex-col justify-between bg-[#05080f]/97 p-4 text-[#f8fafc] backdrop-blur-md sm:p-8 animate-fade-in"
            >
              <div className="flex items-center justify-between gap-4 border-b border-[#f8fafc]/10 pb-3">
                <div className="flex min-w-0 items-baseline gap-3">
                  <p className="truncate font-serif text-xl font-normal text-[#f8fafc] sm:text-2xl">
                    {project.title}
                  </p>
                  <span className="shrink-0 font-serif text-sm italic tabular-nums text-[#d4b483]">
                    {String((lightboxIndex ?? 0) + 1).padStart(2, '0')} /{' '}
                    {String(images.length).padStart(2, '0')}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={closeLightbox}
                  aria-label="Tutup tampilan penuh foto"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#f8fafc]/20 text-[#f8fafc] transition-colors hover:border-[#d4b483] hover:text-[#d4b483]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="relative my-3 flex min-h-0 flex-1 items-center justify-center sm:my-4 sm:gap-4">
                {images.length > 1 ? (
                  <button
                    type="button"
                    onClick={showPrevImage}
                    aria-label="Foto sebelumnya"
                    className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#f8fafc]/20 text-[#f8fafc] transition-colors hover:border-[#d4b483] hover:text-[#d4b483] sm:inline-flex"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                ) : null}

                <div className="relative flex max-h-full w-full max-w-5xl items-center justify-center overflow-hidden sm:w-auto animate-modal-in">
                  <SkeletonImage
                    src={activeImage.image_url}
                    alt={
                      activeImage.caption ||
                      `Foto ${(lightboxIndex ?? 0) + 1} dari ${project.title}`
                    }
                    width={activeImage.width || 1600}
                    height={activeImage.height || 1067}
                    unoptimized
                    loadingPlaceholderClassName="min-h-[38dvh] w-full sm:min-h-[45dvh] sm:min-w-[460px]"
                    className="max-h-[68dvh] w-full object-contain sm:max-h-[78dvh] sm:w-auto"
                  />
                </div>

                {images.length > 1 ? (
                  <button
                    type="button"
                    onClick={showNextImage}
                    aria-label="Foto berikutnya"
                    className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#f8fafc]/20 text-[#f8fafc] transition-colors hover:border-[#d4b483] hover:text-[#d4b483] sm:inline-flex"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                ) : null}
              </div>

              <div className="space-y-2">
                {images.length > 1 ? (
                  <div className="flex items-center justify-center gap-4 sm:hidden">
                    <button
                      type="button"
                      onClick={showPrevImage}
                      aria-label="Foto sebelumnya"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#f8fafc]/25 bg-[#0b111e]/70 text-[#f8fafc] transition-colors hover:border-[#d4b483] hover:text-[#d4b483]"
                    >
                      <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={showNextImage}
                      aria-label="Foto berikutnya"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#f8fafc]/25 bg-[#0b111e]/70 text-[#f8fafc] transition-colors hover:border-[#d4b483] hover:text-[#d4b483]"
                    >
                      <ChevronRight className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </div>
                ) : null}

                {activeImage.caption ? (
                  <p className="text-center font-serif text-xs italic text-[#cbd5e1]">
                    {activeImage.caption}
                  </p>
                ) : (
                  <p className="hidden text-center font-serif text-xs italic text-[#cbd5e1] sm:block">
                    Tekan Esc untuk menutup pratinjau.
                  </p>
                )}
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
