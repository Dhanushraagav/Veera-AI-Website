import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Eye, EyeOff, Layers, Monitor, Shield, Video } from 'lucide-react';
import { SpotlightCard } from '../components/SpotlightCard';

export const StealthMode: React.FC = () => {
  const [activeView, setActiveView] = useState<'split' | 'user' | 'interviewer'>('split');
  const [hudVisibleToYou, setHudVisibleToYou] = useState(true);
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="stealth-mode"
      className="py-24 sm:py-32 bg-[#0C0C0C] border-t border-[#1F1F1F] scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 space-y-12">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-4">
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#A3A3A3] block">
              Display Exclusion
            </span>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#FAFAFA] leading-[1.1]">
              Visible to you.
              <br />
              Omitted on screen share.
            </h2>
            <p className="text-sm sm:text-base text-[#A3A3A3] leading-relaxed">
              Built on native Windows Desktop Window Manager capture exclusion (<code className="text-xs px-1.5 py-0.5 rounded bg-[#141414] border border-[#333333] text-[#E5E5E5]">WDA_EXCLUDEFROMCAPTURE</code>). Zoom, Microsoft Teams, and Google Meet capture only your workspace underneath.
            </p>
          </div>

          {/* Interactive Hotkey Test Control */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setHudVisibleToYou((v) => !v)}
              className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#141414] border border-[#333333] hover:border-[#4A4A4A] text-xs font-mono text-[#FAFAFA] transition-colors cursor-pointer"
            >
              <span className="px-1.5 py-0.5 rounded bg-[#0C0C0C] border border-[#333333] text-[#E5E5E5]">
                Ctrl + D
              </span>
              <span>{hudVisibleToYou ? 'Hide Overlay' : 'Reveal Overlay'}</span>
            </button>
          </div>
        </div>

        {/* View Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-2 rounded-2xl bg-[#141414] border border-[#2A2A2A]">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'split', label: 'Side-by-Side', icon: Layers },
              { id: 'user', label: 'Your Display', icon: Eye },
              { id: 'interviewer', label: 'Shared Feed', icon: EyeOff },
            ].map((item) => {
              const Icon = item.icon;
              const selected = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id as 'split' | 'user' | 'interviewer')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-mono flex items-center gap-2 transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#E5E5E5] text-[#0C0C0C] font-semibold'
                      : 'text-[#A3A3A3] hover:text-[#FAFAFA] hover:bg-[#1C1C1C]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="px-3 py-1.5 rounded-lg bg-[#0C0C0C] border border-[#262626] flex items-center gap-2 text-[11px] font-mono text-[#A3A3A3]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
            <span>DWM compositor exclusion active</span>
          </div>
        </div>

        {/* Comparison Split */}
        <div
          className={`grid gap-5 ${
            activeView === 'split' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {/* Left: Physical Display */}
          {(activeView === 'split' || activeView === 'user') && (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
            >
              <SpotlightCard className="overflow-hidden">
                <div className="px-4 py-3 bg-[#141414] border-b border-[#2A2A2A] flex items-center justify-between gap-2 text-xs font-mono">
                  <span className="flex items-center gap-2 text-[#FAFAFA]">
                    <Monitor className="w-3.5 h-3.5 text-[#E5E5E5]" />
                    <span>Your Physical Display</span>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#1C1C1C] border border-[#333333] text-[10px] text-[#E5E5E5]">
                    {hudVisibleToYou ? 'HUD Visible' : 'HUD Cloaked'}
                  </span>
                </div>

                <div className="p-5 bg-[#0E0E0E] min-h-[300px] flex flex-col justify-between gap-4">
                  <div className="font-mono text-[11px] text-[#737373] space-y-1.5 select-none">
                    <div>// workspace / lru_cache.ts</div>
                    <div className="text-[#A3A3A3]">class LRUCache &#123;</div>
                    <div className="pl-4">private readonly capacity: number;</div>
                    <div className="pl-4">private cache = new Map&lt;number, Node&gt;();</div>
                    <div className="text-[#A3A3A3]">&#125;</div>
                  </div>

                  {hudVisibleToYou ? (
                    <div className="p-4 rounded-xl bg-[#181818] border border-[#404040] space-y-2 shadow-xl">
                      <div className="flex items-center justify-between text-[10.5px] font-mono border-b border-[#2A2A2A] pb-2">
                        <span className="flex items-center gap-1.5 text-[#FAFAFA]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
                          Veera Overlay
                        </span>
                        <span className="text-[#A3A3A3]">O(1) Time • O(C) Space</span>
                      </div>
                      <p className="text-xs text-[#E5E5E5] leading-relaxed">
                        Pair a hash map for constant-time key lookup with a doubly linked list to evict the least recently used entry in O(1).
                      </p>
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl border border-dashed border-[#333333] text-center text-xs font-mono text-[#737373]">
                      Overlay minimized via Ctrl + D (press again to reveal)
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-[11px] font-mono text-[#A3A3A3]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
                    <span>Positioned discreetly over your own monitor</span>
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>
          )}

          {/* Right: Remote Screen Share Feed */}
          {(activeView === 'split' || activeView === 'interviewer') && (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: 0.05 }}
            >
              <SpotlightCard className="overflow-hidden">
                <div className="px-4 py-3 bg-[#141414] border-b border-[#2A2A2A] flex items-center justify-between gap-2 text-xs font-mono">
                  <span className="flex items-center gap-2 text-[#FAFAFA]">
                    <Video className="w-3.5 h-3.5 text-[#E5E5E5]" />
                    <span>Zoom / Teams / Meet Screen Share</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1C1C1C] border border-[#333333] text-[10px] text-[#E5E5E5]">
                    <EyeOff className="w-3 h-3" />
                    <span>HUD Excluded</span>
                  </span>
                </div>

                <div className="p-5 bg-[#0E0E0E] min-h-[300px] flex flex-col justify-between gap-4">
                  <div className="font-mono text-[11px] text-[#737373] space-y-1.5 select-none">
                    <div>// workspace / lru_cache.ts</div>
                    <div className="text-[#FAFAFA]">class LRUCache &#123;</div>
                    <div className="pl-4 text-[#A3A3A3]">private readonly capacity: number;</div>
                    <div className="pl-4 text-[#A3A3A3]">private cache = new Map&lt;number, Node&gt;();</div>
                    <div className="text-[#FAFAFA]">&#125;</div>
                  </div>

                  <div className="p-4 rounded-xl border border-dashed border-[#2E2E2E] bg-[#121212] space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#E5E5E5]">
                      <Shield className="w-3.5 h-3.5 text-[#22C55E]" />
                      <span>Compositor Capture Exclusion Active</span>
                    </div>
                    <p className="text-xs text-[#A3A3A3] leading-relaxed">
                      Windows Desktop Window Manager excludes Veera prior to frame encoding — zero blackout boxes or flicker in shared video streams.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] font-mono text-[#A3A3A3]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
                    <span>Clean code editor only for remote viewers</span>
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
};
