import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CheckCircle2, Shuffle, Zap } from 'lucide-react';
import { SITE_CONFIG, type ProviderSpec } from '../config/site';
import { SpotlightCard } from '../components/SpotlightCard';
import { ProviderNetworkGraph } from '../components/ProviderNetworkGraph';

gsap.registerPlugin(ScrollTrigger);

export const AIProviders: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState<ProviderSpec>(SITE_CONFIG.SUPPORTED_PROVIDERS[0]);
  const [simulating, setSimulating] = useState(false);
  const [routeStatus, setRouteStatus] = useState<'healthy' | 'rate_limited' | 'rerouted'>('healthy');

  const fallbackProvider =
    SITE_CONFIG.SUPPORTED_PROVIDERS.find((p) => p.id !== selected.id) ??
    SITE_CONFIG.SUPPORTED_PROVIDERS[1];

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-provider-reveal]',
        { y: 24, opacity: 0 },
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

  const triggerFailover = () => {
    if (simulating) return;
    setSimulating(true);
    setRouteStatus('rate_limited');
    setTimeout(() => {
      setRouteStatus('rerouted');
      setTimeout(() => {
        setSimulating(false);
        setRouteStatus('healthy');
      }, 2800);
    }, 950);
  };

  return (
    <section
      ref={sectionRef}
      id="providers"
      className="py-24 sm:py-32 bg-[#0C0C0C] border-t border-[#1F1F1F] scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 space-y-12">
        <div data-provider-reveal className="max-w-2xl space-y-4">
          <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#A3A3A3] block">
            BYOK Network Architecture
          </span>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#FAFAFA] leading-[1.1]">
            Your keys.
            <br />
            Resilient multi-provider routing.
          </h2>
          <p className="text-sm sm:text-base text-[#A3A3A3] leading-relaxed">
            Inspect VEERA AI&apos;s four native BYOK endpoints below — Groq, Google Gemini, OpenRouter, and Cloudflare Workers AI — communicating directly from your local desktop client.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Interactive Topology Graph */}
          <div data-provider-reveal className="lg:col-span-7 flex flex-col justify-between gap-4">
            <ProviderNetworkGraph
              selectedId={selected.id}
              failoverState={routeStatus}
              fallbackId={fallbackProvider.id}
              onSelect={(p) => {
                setSelected(p);
                setRouteStatus('healthy');
                setSimulating(false);
              }}
            />

            {/* Quick Provider Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {SITE_CONFIG.SUPPORTED_PROVIDERS.map((p) => {
                const active = selected.id === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelected(p);
                      setRouteStatus('healthy');
                      setSimulating(false);
                    }}
                    className={`px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1C1C1C] border-[#FAFAFA]/60 text-[#FAFAFA]'
                        : 'bg-[#121212] border-[#262626] text-[#A3A3A3] hover:text-[#FAFAFA]'
                    }`}
                  >
                    <div className="text-xs font-semibold truncate">{p.name}</div>
                    <div className="text-[10px] font-mono text-[#737373] truncate mt-0.5">
                      {p.capabilities[0]}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Selected Provider Details + Live Failover Simulator */}
          <div data-provider-reveal className="lg:col-span-5 flex">
            <SpotlightCard className="p-6 sm:p-7 w-full bg-[#141414]">
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="flex items-center gap-2 text-[#FAFAFA] font-medium">
                    <Shuffle className="w-3.5 h-3.5 text-[#E5E5E5]" />
                    <span>{selected.name}</span>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#1C1C1C] border border-[#333333] text-[10px] text-[#A3A3A3]">
                    {selected.tag}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-[#A3A3A3] leading-relaxed">
                  {selected.bestFor}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {selected.capabilities.map((cap) => (
                    <span
                      key={cap}
                      className="text-[10px] font-mono px-2.5 py-0.5 rounded bg-[#0C0C0C] border border-[#282828] text-[#D4D4D4]"
                    >
                      {cap}
                    </span>
                  ))}
                </div>

                <div className="rounded-xl bg-[#0C0C0C] border border-[#262626] p-4 space-y-2.5 font-mono text-xs">
                  <div className="text-[10px] uppercase tracking-wider text-[#737373]">
                    Active Routing State
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        routeStatus === 'healthy'
                          ? 'bg-[#22C55E]'
                          : routeStatus === 'rate_limited'
                          ? 'bg-[#F59E0B]'
                          : 'bg-[#E5E5E5]'
                      }`}
                    />
                    <span className="text-[#FAFAFA]">
                      {routeStatus === 'healthy'
                        ? `Primary Ready (${selected.name})`
                        : routeStatus === 'rate_limited'
                        ? `HTTP 429 Cooldown (${selected.name})`
                        : `Redirected to ${fallbackProvider.name}`}
                    </span>
                  </div>
                  <div className="text-[10.5px] text-[#737373] pt-2 border-t border-[#1C1C1C] truncate">
                    {selected.models}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={triggerFailover}
                  disabled={simulating}
                  className="w-full py-3 px-4 rounded-xl silver-btn-primary text-xs inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                >
                  <Zap className="w-3.5 h-3.5 text-[#0C0C0C]" />
                  <span>
                    {simulating ? 'Rerouting Active Stream...' : 'Simulate HTTP 429 Failover'}
                  </span>
                </button>
              </div>

              <div className="pt-4 mt-5 border-t border-[#262626] flex items-center gap-2 text-[11px] font-mono text-[#A3A3A3]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
                <span>Direct client-to-API TLS calls — zero proxy servers</span>
              </div>
            </SpotlightCard>
          </div>
        </div>
      </div>
    </section>
  );
};
