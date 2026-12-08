import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, Download } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { HeroBackdropCanvas } from '../components/HeroBackdropCanvas';
import { MagneticLink } from '../components/MagneticButton';
import { LiveHudStage } from '../components/LiveHudStage';
import { SilverMonogram3D } from '../components/SilverMonogram3D';

gsap.registerPlugin(ScrollTrigger);

const HERO_CHARS = ['V', 'E', 'E', 'R', 'A', ' ', 'A', 'I'];

export const Hero: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const stageTiltRef = useRef<HTMLDivElement>(null);
  const spotlightAuraRef = useRef<HTMLDivElement>(null);
  const hudWrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      // Staggered masked letter reveal + coordinated tagline & CTA entrance
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.fromTo(
        '[data-hero-monogram]',
        { scale: 0.86, opacity: 0, y: 12 },
        { scale: 1, opacity: 1, y: 0, duration: 0.65 }
      )
        .fromTo(
          '[data-hero-char]',
          { yPercent: 115, opacity: 0, rotateX: 28 },
          {
            yPercent: 0,
            opacity: 1,
            rotateX: 0,
            duration: 0.72,
            stagger: 0.042,
          },
          '-=0.45'
        )
        .fromTo(
          '[data-hero-tagline]',
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55 },
          '-=0.38'
        )
        .fromTo(
          '[data-hero-heart]',
          { scale: 0.65, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(1.6)' },
          '-=0.32'
        )
        .fromTo(
          '[data-hero-fade]',
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, stagger: 0.08 },
          '-=0.35'
        );

      // Scroll-scrubbed 3D depth reveal on the Live HUD product stage
      if (hudWrapperRef.current) {
        gsap.fromTo(
          hudWrapperRef.current,
          { scale: 0.94, y: 34, rotateX: 7, opacity: 0.78, transformPerspective: 1200 },
          {
            scale: 1,
            y: 0,
            rotateX: 0,
            opacity: 1,
            transformPerspective: 1200,
            ease: 'none',
            scrollTrigger: {
              trigger: hudWrapperRef.current,
              start: 'top 92%',
              end: 'top 36%',
              scrub: 0.65,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !stageTiltRef.current) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const rect = stageTiltRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const nx = x / Math.max(1, rect.width) - 0.5;
    const ny = y / Math.max(1, rect.height) - 0.5;

    stageTiltRef.current.style.transform = `perspective(1200px) rotateX(${(-ny * 5).toFixed(2)}deg) rotateY(${(nx * 6).toFixed(2)}deg)`;

    if (spotlightAuraRef.current) {
      spotlightAuraRef.current.style.opacity = '1';
      spotlightAuraRef.current.style.background = `radial-gradient(360px circle at ${x}px ${y}px, rgba(255,255,255,0.12), transparent 65%)`;
    }
  };

  const handleStagePointerLeave = () => {
    if (stageTiltRef.current) {
      stageTiltRef.current.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg)';
    }
    if (spotlightAuraRef.current) {
      spotlightAuraRef.current.style.opacity = '0';
    }
  };

  return (
    <section
      ref={sectionRef}
      className="relative pt-24 pb-20 sm:pt-28 sm:pb-28 bg-[#0C0C0C] overflow-hidden"
    >
      {/* Flowing silver wave field, interactive particles & orbital light trails */}
      <HeroBackdropCanvas />

      {/* Subtle architectural perspective grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 carbon-grid opacity-35 pointer-events-none"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <div
          ref={stageTiltRef}
          onPointerMove={handleStagePointerMove}
          onPointerLeave={handleStagePointerLeave}
          className="relative max-w-5xl mx-auto text-center flex flex-col items-center py-4 sm:py-6 rounded-3xl transform-gpu transition-transform duration-300 ease-out"
        >
          {/* Localized silver typography spotlight aura */}
          <div
            ref={spotlightAuraRef}
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none rounded-3xl opacity-0 transition-opacity duration-300"
          />

          {/* Procedural 3D Silver V Monogram Centered in Front */}
          <div data-hero-monogram className="mb-1 sm:mb-2 relative z-10">
            <SilverMonogram3D variant="hero" />
          </div>

          {/* Mandatory Unified Dominant Headline: VEERA AI */}
          <h1
            aria-label="VEERA AI"
            className="relative inline-flex items-baseline justify-center text-[clamp(2.45rem,11.2vw,8.75rem)] font-bold tracking-[0.08em] sm:tracking-[0.12em] leading-[0.95] uppercase select-none whitespace-nowrap"
          >
            {HERO_CHARS.map((char, idx) =>
              char === ' ' ? (
                <span key={idx} className="inline-block w-[0.26em]" aria-hidden="true" />
              ) : (
                <span key={idx} className="inline-block overflow-hidden py-1 -my-1">
                  <span
                    data-hero-char
                    className="silver-wordmark-3d inline-block transform-gpu will-change-transform"
                  >
                    {char}
                  </span>
                </span>
              )
            )}
          </h1>

          {/* Mandatory Signature Tagline */}
          <p
            data-hero-tagline
            className="mt-4 sm:mt-5 text-lg sm:text-2xl font-normal tracking-tight text-[#A3A3A3] flex items-center justify-center gap-2"
          >
            <span>{SITE_CONFIG.HERO_TAGLINE}</span>
            <svg
              data-hero-heart
              viewBox="0 0 24 24"
              className="w-[18px] h-[18px] sm:w-[22px] sm:h-[22px] shrink-0 text-[#EF4444]"
              fill="currentColor"
              role="img"
              aria-label="red heart"
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </p>

          {/* Restraint Product Summary */}
          <p
            data-hero-fade
            className="mt-6 max-w-2xl text-sm sm:text-base md:text-lg text-[#A3A3A3] leading-relaxed font-normal px-2"
          >
            {SITE_CONFIG.SUPPORTING_TEXT}
          </p>

          {/* Primary & Secondary Actions */}
          <div
            data-hero-fade
            className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto px-2"
          >
            <MagneticLink
              href={SITE_CONFIG.DOWNLOAD_URL}
              download={SITE_CONFIG.INSTALLER_FILENAME}
              rel="noopener noreferrer"
              data-cursor="download"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl silver-btn-primary text-sm cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#0C0C0C]" />
              <span>{SITE_CONFIG.PRIMARY_CTA}</span>
              <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-[#0C0C0C]/10 text-[#0C0C0C]">
                v{SITE_CONFIG.VERSION}
              </span>
            </MagneticLink>

            <a
              href="#product-preview"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl silver-btn-secondary text-sm cursor-pointer"
            >
              <span>{SITE_CONFIG.SECONDARY_CTA}</span>
              <ArrowDownRight className="w-4 h-4 text-[#A3A3A3]" />
            </a>
          </div>

          <div
            data-hero-fade
            className="mt-6 text-[11px] font-mono text-[#737373] tracking-wide"
          >
            {SITE_CONFIG.SUPPORTED_PLATFORM} &bull; {SITE_CONFIG.ARCHITECTURE} &bull;{' '}
            {SITE_CONFIG.INSTALLER_SIZE}
          </div>
        </div>

        {/* Scroll-Scrubbed Interactive Product HUD Preview */}
        <div
          id="product-preview"
          ref={hudWrapperRef}
          data-cursor="demo"
          className="mt-14 sm:mt-20 scroll-mt-24 will-change-transform"
        >
          <LiveHudStage />
        </div>
      </div>
    </section>
  );
};
