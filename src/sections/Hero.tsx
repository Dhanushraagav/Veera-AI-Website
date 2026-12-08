import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDownRight, Download } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { MagneticLink } from '../components/MagneticButton';
import { LiveHudStage } from '../components/LiveHudStage';

export const Hero: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="relative pt-32 pb-20 sm:pt-40 sm:pb-28 bg-[#0C0C0C] overflow-hidden">
      {/* Subtle architectural monochrome backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 carbon-grid opacity-45 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[420px] pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(229, 229, 229, 0.08) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <div className="max-w-4xl mx-auto text-center flex flex-col items-center">
          {/* Mandatory Primary Headline */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="w-full flex justify-center"
          >
            <h1 className="silver-wordmark-text text-[4.25rem] sm:text-[7rem] md:text-[8.5rem] lg:text-[9.75rem] font-bold tracking-[0.14em] leading-[0.95] select-none uppercase">
              {SITE_CONFIG.HERO_HEADLINE}
            </h1>
          </motion.div>

          {/* Mandatory Signature Tagline */}
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 sm:mt-5 text-lg sm:text-2xl font-normal tracking-tight text-[#A3A3A3] flex items-center justify-center gap-2"
          >
            <span>{SITE_CONFIG.HERO_TAGLINE}</span>
            <svg
              viewBox="0 0 24 24"
              className="w-[18px] h-[18px] sm:w-[21px] sm:h-[21px] shrink-0 text-[#EF4444]"
              fill="currentColor"
              role="img"
              aria-label="red heart"
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </motion.p>

          {/* Restraint Product Summary */}
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 max-w-2xl text-sm sm:text-base md:text-lg text-[#A3A3A3] leading-relaxed font-normal"
          >
            {SITE_CONFIG.SUPPORTING_TEXT}
          </motion.p>

          {/* Primary & Secondary Actions */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto"
          >
            <MagneticLink
              href={SITE_CONFIG.DOWNLOAD_URL}
              download={SITE_CONFIG.INSTALLER_FILENAME}
              rel="noopener noreferrer"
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
          </motion.div>

          {/* Minimal Hardware Platform Line */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-6 text-[11.5px] font-mono text-[#737373]"
          >
            {SITE_CONFIG.SUPPORTED_PLATFORM} &bull; {SITE_CONFIG.ARCHITECTURE} &bull; {SITE_CONFIG.INSTALLER_SIZE}
          </motion.div>
        </div>

        {/* Interactive Product Introduction */}
        <motion.div
          id="product-preview"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
          className="mt-16 sm:mt-20 scroll-mt-24"
        >
          <LiveHudStage />
        </motion.div>
      </div>
    </section>
  );
};
