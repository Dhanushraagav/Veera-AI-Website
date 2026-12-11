import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Download, Monitor } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { SilverMonogram3D } from '../components/SilverMonogram3D';
import { MagneticLink } from '../components/MagneticButton';
import { SpotlightCard } from '../components/SpotlightCard';
import { useDownloadModal } from '../context/downloadModalContextDef';

gsap.registerPlugin(ScrollTrigger);

interface FinalDownloadSectionProps {
  onRouteChange: (route: 'home' | 'download') => void;
}

export const FinalDownloadSection: React.FC<FinalDownloadSectionProps> = ({ onRouteChange }) => {
  const { openDownloadModal } = useDownloadModal();
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-closing-card]',
        { y: 32, scale: 0.96, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.75,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="download"
      className="py-24 sm:py-32 bg-[#0C0C0C] border-t border-[#1F1F1F] scroll-mt-20 relative overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[360px] pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 60%, rgba(229, 229, 229, 0.06), transparent 68%)',
        }}
      />

      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 md:px-8 lg:px-[5%] relative z-10">
        <SpotlightCard data-closing-card className="p-8 sm:p-12 bg-[#121212]">
          <div className="flex flex-col items-center text-center space-y-5">
            {/* Procedural Interactive 3D Silver V Monogram */}
            <SilverMonogram3D />

            <div className="space-y-3 max-w-3xl">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1C1C1C] border border-[#333333] text-xs font-medium text-[#A3A3A3]">
                  <Monitor className="w-3.5 h-3.5 text-[#E5E5E5]" />
                  <span>Windows Release &bull; v{SITE_CONFIG.VERSION}</span>
                </div>
                <div className="inline-flex items-center px-3 py-1 rounded-full bg-[#141414] border border-[#333333] text-xs font-medium text-[#E5E5E5]">
                  <span>Manual Installer Download</span>
                </div>
              </div>

              <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#FAFAFA] leading-tight">
                Download VEERA AI v{SITE_CONFIG.VERSION}.
              </h2>

              <p className="text-sm sm:text-base text-[#A3A3A3] leading-relaxed">
                Install the standalone 64-bit v{SITE_CONFIG.VERSION} Windows setup (
                <code className="font-mono text-xs text-[#E5E5E5]">{SITE_CONFIG.INSTALLER_FILENAME}</code>
                ) featuring Ask AI, document-based QA, intent-adaptive answers, Carbon &amp; Silver UI, improved live transcription, and direct API key setup links.{' '}
                <strong className="text-[#FAFAFA] font-medium">
                  Existing v3.0.1 users must download and run this installer manually to upgrade.
                </strong>
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto pt-2">
              <MagneticLink
                href={SITE_CONFIG.DOWNLOAD_URL}
                download={SITE_CONFIG.INSTALLER_FILENAME}
                rel="noopener noreferrer"
                data-cursor="download"
                onClick={(e) => {
                  e.preventDefault();
                  openDownloadModal({
                    url: SITE_CONFIG.DOWNLOAD_URL,
                    filename: SITE_CONFIG.INSTALLER_FILENAME,
                  });
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl silver-btn-primary text-sm cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#0C0C0C]" />
                <span>Download v{SITE_CONFIG.VERSION} ({SITE_CONFIG.INSTALLER_SIZE})</span>
              </MagneticLink>

              <button
                type="button"
                onClick={() => onRouteChange('download')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl silver-btn-secondary text-sm cursor-pointer"
              >
                <span>System Requirements &amp; Setup</span>
                <ArrowRight className="w-4 h-4 text-[#A3A3A3]" />
              </button>
            </div>

            <div className="pt-4 border-t border-[#262626] w-full max-w-xl flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-[#737373]">
              <span>{SITE_CONFIG.SUPPORTED_PLATFORM} (64-bit)</span>
              <span>&bull;</span>
              <span>{SITE_CONFIG.INSTALLER_SIZE} Installer</span>
              <span>&bull;</span>
              <span>DPAPI Key Storage</span>
            </div>
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
};
