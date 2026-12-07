'use client';

import { ArrowUpRight, ChevronUp, Mail, MapPin, MessageCircle } from 'lucide-react';
import { useOptionalBookScroll } from '@/components/BookScrollContainer';
import { TiltMediaFrame } from '@/components/InteractiveSurface';
import { SkeletonImage } from '@/components/SkeletonImage';
import { EditorialCameraCanvas } from '@/modules/public/home/components/EditorialCameraCanvas';
import { LookbookHeader } from '@/modules/public/home/components/LookbookHeader';
import { SectionLoadingSkeleton } from '@/modules/public/home/components/SectionState';
import type { PublicProfile } from '@/modules/public/home/home.schema';
import {
  buildWhatsAppHref,
  formatDisplayPhone,
} from '@/modules/public/home/home.utils';

interface ClosingThankYouSectionProps {
  profile?: PublicProfile;
  mode: 'public' | 'client';
  isLoading?: boolean;
}

export function ClosingThankYouSection({
  profile,
  mode,
  isLoading = false,
}: ClosingThankYouSectionProps) {
  const bookScroll = useOptionalBookScroll();
  const displayName = profile?.full_name || 'Brian Chandra';
  const brandName = profile?.brand_name || 'Brian Chandra';
  const primaryPhotoUrl =
    profile?.profile_image_url || '/images/intro-portrait.jpg';
  const isCustomDbPhoto = Boolean(profile?.profile_image_url);

  const whatsappHref = buildWhatsAppHref(
    profile?.phone_whatsapp,
    mode === 'client'
      ? `Halo ${displayName}, saya telah meninjau portofolio pribadi Anda dan ingin berdiskusi lebih lanjut.`
      : `Halo ${displayName}, saya ingin meminta tautan akses portofolio lengkap dan berkonsultasi mengenai liputan.`,
  );

  const socialLinks = [
    profile?.instagram_url
      ? { label: 'Instagram', href: profile.instagram_url }
      : null,
    profile?.youtube_url
      ? { label: 'YouTube', href: profile.youtube_url }
      : null,
    profile?.tiktok_url
      ? { label: 'TikTok', href: profile.tiktok_url }
      : null,
  ].filter((item): item is { label: string; href: string } => item !== null);

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-canvas text-ink">
      <EditorialCameraCanvas variant="profile" />

      <LookbookHeader brandName={brandName} sectionTitle="Penutup" />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center px-5 pt-1 pb-24 sm:px-10 sm:py-5 md:pb-8 lg:px-14">
        {isLoading ? (
          <SectionLoadingSkeleton variant="split" />
        ) : (
          <div className="grid w-full grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-12">
            <div className="order-2 space-y-4 sm:space-y-5 lg:order-1 lg:col-span-7">
              <h2 className="font-serif text-[clamp(3rem,7.8vw,6.8rem)] leading-[0.86] font-normal tracking-[-0.03em] text-ink book-title-reveal">
                Terima{' '}
                <span className="italic text-primary-ink">Kasih.</span>
              </h2>

              <p className="max-w-[46ch] text-xs leading-relaxed text-ink-muted sm:text-sm sm:leading-relaxed book-reveal book-reveal-delay-1">
                {mode === 'client'
                  ? `Terima kasih telah meluangkan waktu meninjau rangkaian kurasi proyek kami. Hubungi ${displayName} untuk diskusi konsep, jadwal acara, maupun kebutuhan dokumentasi lanjutan.`
                  : `Setiap acara menyimpan cerita yang hanya hadir satu kali. Hubungi ${displayName} secara langsung untuk meminta tautan akses portofolio lengkap maupun konsultasi jadwal liputan.`}
              </p>

              <div className="space-y-3.5 border-t border-border/80 pt-4 book-reveal book-reveal-delay-2">
                {profile?.city ? (
                  <p className="inline-flex items-center gap-2 text-xs text-ink-muted sm:text-sm">
                    <MapPin
                      className="h-3.5 w-3.5 text-accent-ink"
                      aria-hidden="true"
                    />
                    <span>Berbasis di {profile.city}</span>
                  </p>
                ) : null}

                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  {whatsappHref ? (
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="interactive"
                      className="group inline-flex min-h-10 items-center gap-2 rounded-[2px] bg-primary px-5 py-2.5 text-xs font-medium text-primary-foreground transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-primary-hover active:scale-[0.98] sm:text-sm"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>
                        WhatsApp ({formatDisplayPhone(profile?.phone_whatsapp)})
                      </span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </a>
                  ) : null}

                  {profile?.email ? (
                    <a
                      href={`mailto:${profile.email}?subject=${encodeURIComponent(
                        mode === 'client'
                          ? 'Diskusi Proyek Fotografi'
                          : 'Permintaan Akses Portfolio Lengkap',
                      )}`}
                      data-cursor="interactive"
                      className="inline-flex min-h-10 items-center gap-2 border-b border-border-strong pb-0.5 text-xs font-medium text-ink transition-colors duration-200 hover:border-primary hover:text-primary-ink sm:text-sm"
                    >
                      <Mail
                        className="h-3.5 w-3.5 text-accent-ink"
                        aria-hidden="true"
                      />
                      <span>Kirim Email</span>
                    </a>
                  ) : null}

                  {bookScroll ? (
                    <button
                      type="button"
                      onClick={() => bookScroll.goToSection(0)}
                      data-cursor="interactive"
                      className="group inline-flex min-h-10 items-center gap-1.5 text-xs font-medium text-ink-muted transition-colors duration-200 hover:text-ink sm:text-sm"
                    >
                      <ChevronUp
                        className="h-4 w-4 text-primary-ink transition-transform duration-200 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                      <span>Kembali ke Awal</span>
                    </button>
                  ) : null}
                </div>

                {socialLinks.length > 0 ? (
                  <nav
                    aria-label="Tautan media sosial"
                    className="flex flex-wrap items-center gap-3 pt-0.5 text-xs font-medium text-ink-muted"
                  >
                    {socialLinks.map((social, idx) => (
                      <span key={social.label} className="inline-flex items-center gap-3">
                        {idx > 0 ? (
                          <span aria-hidden="true" className="text-border-strong">
                            /
                          </span>
                        ) : null}
                        <a
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-cursor="interactive"
                          className="inline-flex min-h-8 items-center underline decoration-border-strong/70 underline-offset-4 transition-colors hover:text-primary-ink hover:decoration-primary-ink"
                        >
                          {social.label}
                        </a>
                      </span>
                    ))}
                  </nav>
                ) : null}
              </div>
            </div>

            <figure className="order-1 flex flex-col items-center lg:order-2 lg:col-span-5 lg:items-end book-reveal-scale book-reveal-delay-1">
              <div className="w-fit space-y-2.5 bg-surface-subtle/35 p-2 sm:p-3">
                <TiltMediaFrame
                  showCorners
                  className="inline-flex max-w-full overflow-hidden rounded-[2px]"
                >
                  {isCustomDbPhoto ? (
                    <SkeletonImage
                      src={primaryPhotoUrl}
                      alt={`Potret ${displayName}`}
                      width={profile?.profile_image_width || 864}
                      height={profile?.profile_image_height || 1209}
                      priority
                      unoptimized
                      loadingPlaceholderClassName="min-h-[26dvh] min-w-[200px] sm:min-h-[34dvh] sm:min-w-[260px] lg:min-h-[54dvh] lg:min-w-[320px]"
                      className="h-auto max-h-[34dvh] w-auto max-w-full object-contain sm:max-h-[42dvh] lg:max-h-[68dvh]"
                    />
                  ) : (
                    <SkeletonImage
                      src="/images/intro-portrait.jpg"
                      alt={`Potret editorial ${displayName}`}
                      width={538}
                      height={955}
                      priority
                      loadingPlaceholderClassName="min-h-[26dvh] min-w-[200px] sm:min-h-[34dvh] sm:min-w-[260px] lg:min-h-[54dvh] lg:min-w-[320px]"
                      className="h-auto max-h-[34dvh] w-auto max-w-full object-contain sm:max-h-[42dvh] lg:max-h-[68dvh]"
                    />
                  )}
                </TiltMediaFrame>
                <figcaption className="flex w-full items-center justify-between gap-4 px-0.5 text-xs text-ink-muted">
                  <span className="font-serif italic text-ink">
                    {displayName} — 2026
                  </span>
                </figcaption>
              </div>
            </figure>
          </div>
        )}
      </div>
    </div>
  );
}
