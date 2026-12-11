import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CheckCircle2, EyeOff, FileKey, HardDrive, Key, ServerOff, Shield } from 'lucide-react';
import { SpotlightCard } from '../components/SpotlightCard';

gsap.registerPlugin(ScrollTrigger);

const PRIVACY_PILLARS = [
  {
    icon: ServerOff,
    badge: 'DIRECT SOCKETS',
    title: 'Direct Client-to-API Calls',
    desc: 'Transcription and reasoning requests travel directly from your Windows PC to your configured AI provider endpoints over TLS with no Veera proxy server.',
  },
  {
    icon: FileKey,
    badge: 'WINDOWS DPAPI',
    title: 'Hardware-Backed Key Vault',
    desc: 'Personal provider API keys are encrypted at rest on your machine using native Windows Data Protection API (DPAPI) profile credentials.',
  },
  {
    icon: Shield,
    badge: 'EPHEMERAL RAM',
    title: 'Session-Scoped Working State',
    desc: 'Live audio buffers, parsed transcripts, and captured screenshots reside only in local memory during active sessions and reset on Clear Session or exit.',
  },
  {
    icon: EyeOff,
    badge: 'ZERO TELEMETRY',
    title: 'No Tracking Scripts',
    desc: 'Zero third-party behavioral analytics, ad SDKs, or telemetry pipelines run inside the desktop client or marketing website.',
  },
];

export const PrivacySection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-privacy-card]',
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.1,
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
      id="privacy"
      className="py-24 sm:py-32 bg-[#0C0C0C] border-t border-[#1F1F1F] scroll-mt-20"
    >
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 md:px-8 lg:px-[5%] space-y-12">
        <div data-privacy-card className="max-w-2xl space-y-4">
          <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#A3A3A3] block">
            Privacy &amp; Architecture
          </span>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#FAFAFA] leading-[1.1]">
            Private by design.
            <br />
            No middleman servers.
          </h2>
          <p className="text-sm sm:text-base text-[#A3A3A3] leading-relaxed">
            Your credentials and interview sessions remain on your hardware, communicating directly with the provider endpoints you configure.
          </p>
        </div>

        {/* Direct Socket Path Visual with Animated Conduit Beam */}
        <SpotlightCard data-privacy-card className="p-6 sm:p-7 bg-[#141414]">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-3 p-4 rounded-xl bg-[#0C0C0C] border border-[#2E2E2E] w-full sm:w-auto">
              <div className="w-9 h-9 rounded-lg bg-[#1C1C1C] border border-[#333333] flex items-center justify-center text-[#E5E5E5]">
                <HardDrive className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[#FAFAFA] font-semibold">Your Windows PC</div>
                <div className="text-[10.5px] text-[#737373]">Local DPAPI Credential Store</div>
              </div>
            </div>

            <div className="flex-1 w-full px-2 sm:px-6 flex flex-col items-center gap-1.5">
              <div className="flex items-center gap-1.5 text-[10.5px] text-[#E5E5E5]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E]" />
                <span>Direct HTTPS / TLS Request</span>
              </div>
              <div className="w-full h-[2px] bg-[#262626] relative overflow-hidden rounded-full">
                <div className="perimeter-beam h-full w-1/3 bg-gradient-to-r from-transparent via-[#FAFAFA] to-transparent" />
              </div>
              <span className="text-[10px] text-[#737373] uppercase tracking-wider">
                Zero Proxy Intermediaries
              </span>
            </div>

            <div className="flex items-center gap-3 p-4 rounded-xl bg-[#0C0C0C] border border-[#2E2E2E] w-full sm:w-auto">
              <div className="w-9 h-9 rounded-lg bg-[#1C1C1C] border border-[#333333] flex items-center justify-center text-[#E5E5E5]">
                <Key className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[#FAFAFA] font-semibold">Your AI Providers</div>
                <div className="text-[10.5px] text-[#737373]">Gemini / Groq / OpenRouter / Cloudflare</div>
              </div>
            </div>
          </div>
        </SpotlightCard>

        {/* 4 Security Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {PRIVACY_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <SpotlightCard key={item.title} data-privacy-card className="p-6 bg-[#141414]">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-lg bg-[#1C1C1C] border border-[#333333] flex items-center justify-center text-[#E5E5E5]">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#0C0C0C] border border-[#2E2E2E] text-[#A3A3A3]">
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="text-base font-semibold text-[#FAFAFA]">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-[#A3A3A3] leading-relaxed">{item.desc}</p>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      </div>
    </section>
  );
};
