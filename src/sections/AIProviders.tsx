import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Shuffle, Zap } from 'lucide-react';
import { SITE_CONFIG, type ProviderSpec } from '../config/site';
import { SpotlightCard } from '../components/SpotlightCard';

export const AIProviders: React.FC = () => {
  const [selected, setSelected] = useState<ProviderSpec>(SITE_CONFIG.SUPPORTED_PROVIDERS[0]);
  const [simulating, setSimulating] = useState(false);
  const [routeStatus, setRouteStatus] = useState<'healthy' | 'rate_limited' | 'rerouted'>('healthy');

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
      id="providers"
      className="py-24 sm:py-32 bg-[#0C0C0C] border-t border-[#1F1F1F] scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 space-y-12">
        {/* Intro */}
        <div className="max-w-2xl space-y-4">
          <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#A3A3A3] block">
            Bring Your Own Keys
          </span>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#FAFAFA] leading-[1.1]">
            Your providers.
            <br />
            Resilient automatic failover.
          </h2>
          <p className="text-sm sm:text-base text-[#A3A3A3] leading-relaxed">
            Configure your own credentials for Veera&apos;s four native provider integrations. Speech transcription, vision problem solving, and text generation route directly from your Windows desktop.
          </p>
        </div>

        {/* 2 + 1 Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* 4 Verified Provider Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {SITE_CONFIG.SUPPORTED_PROVIDERS.map((provider) => {
              const isSelected = selected.id === provider.id;
              return (
                <button
                  key={provider.id}
                  type="button"
                  onClick={() => setSelected(provider)}
                  className="text-left focus:outline-none cursor-pointer flex"
                >
                  <SpotlightCard
                    className={`p-5 w-full ${
                      isSelected ? 'border-[#E5E5E5]/60 bg-[#1C1C1C]' : 'bg-[#141414]'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-base font-semibold text-[#FAFAFA]">
                          {provider.name}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#0C0C0C] border border-[#2E2E2E] text-[#A3A3A3]">
                          BYOK
                        </span>
                      </div>
                      <p className="text-xs text-[#A3A3A3] leading-relaxed">
                        {provider.bestFor}
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-[#262626] space-y-2">
                      <div className="flex flex-wrap gap-1.5">
                        {provider.capabilities.map((cap) => (
                          <span
                            key={cap}
                            className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#0C0C0C] border border-[#262626] text-[#D4D4D4]"
                          >
                            {cap}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center justify-between text-[10.5px] font-mono text-[#737373]">
                        <span className="truncate">{provider.models}</span>
                        <ArrowRight
                          className={`w-3 h-3 shrink-0 ml-2 ${
                            isSelected ? 'text-[#FAFAFA]' : 'text-[#525252]'
                          }`}
                        />
                      </div>
                    </div>
                  </SpotlightCard>
                </button>
              );
            })}
          </div>

          {/* Failover Telemetry Inspector */}
          <div className="lg:col-span-5 flex">
            <SpotlightCard className="p-6 sm:p-7 w-full bg-[#141414]">
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="flex items-center gap-2 text-[#FAFAFA] font-medium">
                    <Shuffle className="w-3.5 h-3.5 text-[#E5E5E5]" />
                    <span>Quota &amp; Rate-Limit Router</span>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#1C1C1C] border border-[#333333] text-[10px] text-[#A3A3A3]">
                    {selected.name} Focus
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-[#A3A3A3] leading-relaxed">
                  When a configured provider returns an HTTP 429 rate-limit response or temporary outage, Veera respects cooldown headers and transitions across your configured backup providers cleanly.
                </p>

                <div className="rounded-xl bg-[#0C0C0C] border border-[#262626] p-4 space-y-2.5 font-mono text-xs">
                  <div className="text-[10px] uppercase tracking-wider text-[#737373]">
                    Router State Preview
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
                        ? `Primary Active (${selected.name}) • Healthy`
                        : routeStatus === 'rate_limited'
                        ? 'HTTP 429 Cooldown Detected — Evaluating Backup'
                        : 'Failover Redirected • Session Uninterrupted'}
                    </span>
                  </div>
                  <div className="text-[10.5px] text-[#737373] pt-2 border-t border-[#1C1C1C]">
                    Fallback Pool: Gemini &bull; Groq &bull; OpenRouter &bull; Cloudflare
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
                    {simulating ? 'Simulating Rate-Limit Failover...' : 'Simulate HTTP 429 Failover'}
                  </span>
                </button>
              </div>

              <div className="pt-4 mt-5 border-t border-[#262626] flex items-center gap-2 text-[11px] font-mono text-[#A3A3A3]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
                <span>Zero intermediary billing markup — direct account usage</span>
              </div>
            </SpotlightCard>
          </div>
        </div>
      </div>
    </section>
  );
};
