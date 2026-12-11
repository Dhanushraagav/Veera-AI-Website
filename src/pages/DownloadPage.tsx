import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Download, HardDrive, Monitor } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { BrandMark } from '../components/BrandMark';
import { SpotlightCard } from '../components/SpotlightCard';
import { MagneticLink } from '../components/MagneticButton';
import { useDownloadModal } from '../context/downloadModalContextDef';

interface DownloadPageProps {
  onBackToHome: () => void;
}

export const DownloadPage: React.FC<DownloadPageProps> = ({ onBackToHome }) => {
  const { openDownloadModal } = useDownloadModal();
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="min-h-screen pt-28 pb-24 bg-[#0C0C0C]">
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 md:px-8 lg:px-[5%] space-y-10">
        {/* Back Link */}
        <button
          type="button"
          onClick={onBackToHome}
          className="inline-flex items-center gap-2 text-sm text-[#A3A3A3] hover:text-[#FAFAFA] transition-colors cursor-pointer group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
          <span>Back to Overview</span>
        </button>

        {/* Page Title */}
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <BrandMark size="lg" showWordmark={false} />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#141414] border border-[#333333] text-xs font-medium text-[#A3A3A3]">
              <Monitor className="w-3.5 h-3.5 text-[#E5E5E5]" />
              <span>Official Windows Release &bull; v{SITE_CONFIG.VERSION}</span>
            </div>
            <div className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#1C1C1C] border border-[#333333] text-xs font-medium text-[#E5E5E5]">
              Manual Installation Required
            </div>
          </div>

          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#FAFAFA]">
            Download Veera AI for Windows.
          </h1>
          <p className="text-sm sm:text-base text-[#A3A3A3] max-w-xl mx-auto leading-relaxed">
            Standalone 64-bit Windows installer built on Tauri 2.x and Rust with hardware screen-share exclusion and DPAPI key encryption.
          </p>
        </div>

        {/* Main Release Card */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <SpotlightCard className="max-w-2xl mx-auto p-6 sm:p-8 bg-[#141414]">
            <div className="flex items-center justify-between pb-5 border-b border-[#262626]">
              <div>
                <div className="text-base font-semibold text-[#FAFAFA] flex items-center gap-2">
                  <span>{SITE_CONFIG.FULL_NAME} Desktop</span>
                  <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
                </div>
                <div className="text-xs text-[#A3A3A3] mt-0.5">
                  {SITE_CONFIG.ARCHITECTURE}
                </div>
              </div>
              <span className="px-3 py-1 rounded-lg bg-[#1C1C1C] border border-[#333333] text-xs text-[#FAFAFA] font-medium">
                v{SITE_CONFIG.VERSION}
              </span>
            </div>

            <div className="py-5 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#737373]">Package</span>
                <span className="text-[#FAFAFA] font-mono text-xs font-medium truncate">
                  {SITE_CONFIG.INSTALLER_FILENAME}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#737373]">Size</span>
                <span className="text-[#E5E5E5]">{SITE_CONFIG.INSTALLER_SIZE}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#737373]">Target OS</span>
                <span className="text-[#FAFAFA]">{SITE_CONFIG.SUPPORTED_PLATFORM}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#737373]">Overlay Hotkey</span>
                <kbd className="px-2 py-0.5 rounded bg-[#0C0C0C] border border-[#333333] font-mono text-xs text-[#E5E5E5]">
                  Ctrl + D
                </kbd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#737373]">Install Method</span>
                <span className="text-[#E5E5E5]">Manual Installer Setup</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#737373]">Credential Vault</span>
                <span className="text-[#E5E5E5]">Windows DPAPI</span>
              </div>
            </div>

            <MagneticLink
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
              className="w-full py-3.5 px-6 rounded-xl silver-btn-primary text-sm inline-flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#0C0C0C]" />
              <span>Download Setup ({SITE_CONFIG.INSTALLER_SIZE})</span>
            </MagneticLink>

            {/* Quick Start */}
            <div className="mt-6 pt-5 border-t border-[#262626] space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#A3A3A3]">
                Quick Start
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="p-3 rounded-lg bg-[#0C0C0C] border border-[#262626] space-y-1">
                  <span className="text-[#FAFAFA] font-medium block">01. Install</span>
                  <span className="text-[#737373] text-xs">Run standalone setup</span>
                </div>
                <div className="p-3 rounded-lg bg-[#0C0C0C] border border-[#262626] space-y-1">
                  <span className="text-[#FAFAFA] font-medium block">02. Add Keys</span>
                  <span className="text-[#737373] text-xs">Configure BYOK in Settings</span>
                </div>
                <div className="p-3 rounded-lg bg-[#0C0C0C] border border-[#262626] space-y-1">
                  <span className="text-[#FAFAFA] font-medium block">03. Ctrl + D</span>
                  <span className="text-[#737373] text-xs">Toggle cloaked HUD</span>
                </div>
              </div>
            </div>

            {/* SmartScreen disclosure */}
            <div className="mt-5 p-3.5 rounded-xl bg-[#0C0C0C] border border-[#262626] flex items-start gap-2.5 text-xs text-[#A3A3A3] leading-relaxed">
              <HardDrive className="w-4 h-4 text-[#E5E5E5] shrink-0 mt-0.5" />
              <span>
                If Windows SmartScreen prompts &ldquo;Windows protected your PC&rdquo;, choose{' '}
                <strong className="text-[#FAFAFA] font-medium">More info &rarr; Run anyway</strong>. Veera AI is distributed as an unsigned standalone Rust/Tauri executable.
              </span>
            </div>
          </SpotlightCard>
        </motion.div>

        {/* v3.2.2 Release Notes & Upgrade Guidance */}
        <SpotlightCard className="max-w-2xl mx-auto p-6 bg-[#141414]">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#262626]">
              <div>
                <div className="text-xs font-mono uppercase tracking-wider text-[#FAFAFA]">
                  Veera AI v{SITE_CONFIG.VERSION} Release Notes
                </div>
                <p className="text-xs text-[#A3A3A3] mt-0.5">
                  Download and run <code className="text-[#E5E5E5]">{SITE_CONFIG.INSTALLER_FILENAME}</code> manually. In-app auto-updating from v3.0.1 is paused for this release; manual installation preserves your Windows DPAPI API keys.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-[#1C1C1C] border border-[#333333] text-[11px] font-mono text-[#E5E5E5]">
                Manual Setup &bull; v{SITE_CONFIG.VERSION}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {SITE_CONFIG.RELEASE_HIGHLIGHTS.map((hl) => (
                <div
                  key={hl.id}
                  className="p-3 rounded-lg bg-[#0C0C0C] border border-[#262626] space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#FAFAFA] font-medium">{hl.title}</span>
                    <span className="text-[9.5px] font-mono text-[#737373]">{hl.tag}</span>
                  </div>
                  <p className="text-[#A3A3A3] text-[11px] leading-relaxed">{hl.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </SpotlightCard>

        {/* System Requirements */}
        <SpotlightCard className="max-w-2xl mx-auto p-6 bg-[#141414]">
          <div className="space-y-4">
            <div className="text-xs font-mono uppercase tracking-wider text-[#A3A3A3]">
              System Requirements
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
              {SITE_CONFIG.SYSTEM_REQUIREMENTS.map((req) => (
                <div
                  key={req.label}
                  className="p-3 rounded-lg bg-[#0C0C0C] border border-[#262626] space-y-1"
                >
                  <span className="text-[#737373] text-[10px] uppercase block">{req.label}</span>
                  <span className="text-[#FAFAFA] block">{req.value}</span>
                </div>
              ))}
            </div>
          </div>
        </SpotlightCard>
      </div>
    </div>
  );
};
