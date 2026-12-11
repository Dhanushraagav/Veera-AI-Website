import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Command, HardDrive, Monitor, ShieldCheck } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { SpotlightCard } from '../components/SpotlightCard';

gsap.registerPlugin(ScrollTrigger);

export const DesktopFirst: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-spec-card]',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.09,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const specs = [
    {
      icon: Monitor,
      title: 'Windows 10 / 11 x64 Native',
      desc: 'Built on Tauri 2.x, Rust, and WebView2 for low idle memory overhead.',
      stat: '64-bit x64',
    },
    {
      icon: Command,
      title: 'Instant Ctrl + D Toggle',
      desc: 'Global shortcut hides or reveals the HUD while audio and detection stay live.',
      stat: 'Global Key',
    },
    {
      icon: HardDrive,
      title: 'Compact Standalone Setup',
      desc: `Full desktop application distributed in a ${SITE_CONFIG.INSTALLER_SIZE} native Windows installer.`,
      stat: SITE_CONFIG.INSTALLER_SIZE,
    },
    {
      icon: ShieldCheck,
      title: 'Windows DPAPI Keyring',
      desc: 'Hardware-backed credential storage isolates personal API keys to your Windows profile.',
      stat: 'DPAPI Vault',
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="desktop"
      className="py-20 sm:py-24 bg-[#0C0C0C] border-t border-[#1F1F1F] scroll-mt-20"
    >
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 md:px-8 lg:px-[5%] space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-xl space-y-3">
            <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#A3A3A3] block">
              Native Architecture
            </span>
            <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#FAFAFA]">
              Engineered specifically for Windows.
            </h2>
          </div>
          <p className="text-sm text-[#A3A3A3] max-w-md">
            Native Rust system bindings without Electron overhead or background cloud sync daemons.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {specs.map((item) => {
            const Icon = item.icon;
            return (
              <SpotlightCard key={item.title} data-spec-card className="p-6 bg-[#141414]">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-8 h-8 rounded-lg bg-[#1C1C1C] border border-[#333333] flex items-center justify-center text-[#E5E5E5]">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#0C0C0C] border border-[#282828] text-[#A3A3A3]">
                      {item.stat}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-[#FAFAFA]">{item.title}</h3>
                  <p className="text-xs text-[#A3A3A3] leading-relaxed">{item.desc}</p>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      </div>
    </section>
  );
};
