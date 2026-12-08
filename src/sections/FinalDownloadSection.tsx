import React from 'react';
import { ArrowRight, Download, Monitor } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { BrandMark } from '../components/BrandMark';
import { MagneticLink } from '../components/MagneticButton';
import { SpotlightCard } from '../components/SpotlightCard';

interface FinalDownloadSectionProps {
  onRouteChange: (route: 'home' | 'download') => void;
}

export const FinalDownloadSection: React.FC<FinalDownloadSectionProps> = ({ onRouteChange }) => {
  return (
    <section
      id="download"
      className="py-24 sm:py-32 bg-[#0C0C0C] border-t border-[#1F1F1F] scroll-mt-20"
    >
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <SpotlightCard className="p-8 sm:p-12 bg-[#141414]">
          <div className="flex flex-col items-center text-center space-y-6">
            <BrandMark size="lg" showWordmark={false} />

            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1C1C1C] border border-[#333333] text-[11px] font-mono text-[#A3A3A3]">
                <Monitor className="w-3.5 h-3.5 text-[#E5E5E5]" />
                <span>Public Windows Release &bull; v{SITE_CONFIG.VERSION}</span>
              </div>

              <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#FAFAFA] leading-tight">
                Download Veera AI for Windows.
              </h2>

              <p className="text-sm sm:text-base text-[#A3A3A3] leading-relaxed">
                Install the standalone 64-bit desktop setup (<code className="text-xs text-[#E5E5E5]">{SITE_CONFIG.INSTALLER_FILENAME}</code>), configure your personal API credentials in Settings, and keep the live copilot one shortcut away.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto pt-2">
              <MagneticLink
                href={SITE_CONFIG.DOWNLOAD_URL}
                download={SITE_CONFIG.INSTALLER_FILENAME}
                rel="noopener noreferrer"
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

            <div className="pt-4 border-t border-[#262626] w-full max-w-xl flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] font-mono text-[#737373]">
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
