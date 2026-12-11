import React from 'react';
import { ArrowUpRight, Download } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { BrandMark } from '../components/BrandMark';
import { useDownloadModal } from '../context/downloadModalContextDef';

interface FooterProps {
  onRouteChange?: (route: 'home' | 'download') => void;
}

export const Footer: React.FC<FooterProps> = ({ onRouteChange }) => {
  const { openDownloadModal } = useDownloadModal();
  return (
    <footer className="border-t border-[#1F1F1F] bg-[#0C0C0C] py-14 text-xs text-[#A3A3A3]">
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 md:px-8 lg:px-[5%] space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Brand summary */}
          <div className="md:col-span-6 space-y-4">
            <BrandMark size="md" showWordmark showBadge version={SITE_CONFIG.VERSION} />
            <p className="text-xs text-[#A3A3A3] max-w-sm leading-relaxed">
              Native Windows 10/11 desktop interview assistant featuring live speech transcription, visual screenshot problem solving, resume grounding, and direct BYOK API control.
            </p>
            <div className="text-xs text-[#737373]">
              {SITE_CONFIG.ARCHITECTURE} &bull; Zero Cloud Relay
            </div>
          </div>

          {/* Product Navigation */}
          <div className="md:col-span-3 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#FAFAFA]">
              Product
            </div>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="#product-preview" className="hover:text-[#FAFAFA] transition-colors">
                  Product Preview
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-[#FAFAFA] transition-colors">
                  Capabilities
                </a>
              </li>
              <li>
                <a href="#stealth-mode" className="hover:text-[#FAFAFA] transition-colors">
                  Display Exclusion
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-[#FAFAFA] transition-colors">
                  Workflow
                </a>
              </li>
              <li>
                <a href="#providers" className="hover:text-[#FAFAFA] transition-colors">
                  Supported Providers
                </a>
              </li>
              <li>
                <a href="#privacy" className="hover:text-[#FAFAFA] transition-colors">
                  Privacy &amp; DPAPI
                </a>
              </li>
              <li>
                <a href="#support" className="hover:text-[#FAFAFA] transition-colors">
                  Support Veera AI
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-[#FAFAFA] transition-colors">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Release Info */}
          <div className="md:col-span-3 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#FAFAFA]">
              Release
            </div>
            <ul className="space-y-2.5 text-xs">
              <li>
                <a
                  href={SITE_CONFIG.DOWNLOAD_URL}
                  download={SITE_CONFIG.INSTALLER_FILENAME}
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    e.preventDefault();
                    openDownloadModal({
                      url: SITE_CONFIG.DOWNLOAD_URL,
                      filename: SITE_CONFIG.INSTALLER_FILENAME,
                    });
                  }}
                  className="inline-flex items-center gap-1.5 font-mono text-[#FAFAFA] hover:underline"
                >
                  <Download className="w-3.5 h-3.5 text-[#E5E5E5]" />
                  <span>{SITE_CONFIG.INSTALLER_FILENAME}</span>
                </a>
              </li>
              <li className="text-[#737373]">Size: {SITE_CONFIG.INSTALLER_SIZE}</li>
              <li className="text-[#737373]">{SITE_CONFIG.SUPPORTED_PLATFORM}</li>
              <li className="text-[#E5E5E5]">Manual Installer Release</li>
              <li>
                <button
                  type="button"
                  onClick={() => onRouteChange?.('download')}
                  className="inline-flex items-center gap-1 text-[#E5E5E5] hover:text-[#FAFAFA] transition-colors cursor-pointer"
                >
                  <span>Release Manifest &amp; Specs</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-[#1C1C1C] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#737373]">
          <span>&copy; 2026 {SITE_CONFIG.FULL_NAME}. Local client-to-API desktop application.</span>
          <span>
            v{SITE_CONFIG.VERSION} &bull; Windows x64
          </span>
        </div>
      </div>
    </footer>
  );
};
