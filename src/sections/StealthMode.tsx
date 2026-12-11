import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CheckCircle2, Eye, EyeOff, Layers, Monitor, Shield, Video } from 'lucide-react';
import { SpotlightCard } from '../components/SpotlightCard';

gsap.registerPlugin(ScrollTrigger);

interface StoryChapter {
  id: 'split' | 'user' | 'interviewer';
  step: string;
  label: string;
  title: string;
  summary: string;
  icon: React.ElementType;
}

const CHAPTERS: StoryChapter[] = [
  {
    id: 'user',
    step: '01',
    label: 'Your Physical Display',
    title: 'Crisp translucency strictly on your own screen.',
    summary:
      'Keep key takeaways, algorithms, and complexity notes discreetly anchored over your editor without looking away.',
    icon: Eye,
  },
  {
    id: 'split',
    step: '02',
    label: 'Kernel DWM Exclusion',
    title: 'Excluded before screen capture frame encoding.',
    summary:
      'SetWindowDisplayAffinity with WDA_EXCLUDEFROMCAPTURE instructs Windows Desktop Window Manager to omit the window natively.',
    icon: Layers,
  },
  {
    id: 'interviewer',
    step: '03',
    label: 'Zoom / Teams / Meet Feed',
    title: 'Clean IDE or browser only for every remote viewer.',
    summary:
      'Screen-sharing software renders zero blackout rectangles, clipping glitches, or overlay flicker.',
    icon: EyeOff,
  },
];

export const StealthMode: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeView, setActiveView] = useState<'split' | 'user' | 'interviewer'>('split');
  const [hudVisibleToYou, setHudVisibleToYou] = useState(true);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-stealth-reveal]',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
            once: true,
          },
        }
      );

      // Scroll-linked storytelling highlights as visitor scrolls down chapters on desktop
      const triggers = document.querySelectorAll('[data-story-chapter]');
      triggers.forEach((node) => {
        const viewId = node.getAttribute('data-story-chapter') as
          | 'split'
          | 'user'
          | 'interviewer'
          | null;
        if (!viewId) return;
        ScrollTrigger.create({
          trigger: node,
          start: 'top 58%',
          end: 'bottom 42%',
          onEnter: () => setActiveView(viewId),
          onEnterBack: () => setActiveView(viewId),
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="stealth-mode"
      className="py-24 sm:py-32 bg-[#0C0C0C] border-t border-[#1F1F1F] scroll-mt-20"
    >
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 md:px-8 lg:px-[5%] space-y-12">
        {/* Heading Row */}
        <div data-stealth-reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-4">
            <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#A3A3A3] block">
              Display Exclusion Storytelling
            </span>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#FAFAFA] leading-[1.1]">
              Visible to you.
              <br />
              Omitted on screen share.
            </h2>
            <p className="text-sm sm:text-base text-[#A3A3A3] leading-relaxed">
              Built on native Windows Desktop Window Manager capture exclusion (
              <code className="text-xs px-1.5 py-0.5 rounded bg-[#141414] border border-[#333333] text-[#E5E5E5]">
                WDA_EXCLUDEFROMCAPTURE
              </code>
              ). Scroll through each layer below or toggle the overlay shortcut live.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setHudVisibleToYou((v) => !v)}
            className="self-start lg:self-auto inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#141414] border border-[#333333] hover:border-[#525252] text-xs font-medium text-[#FAFAFA] transition-colors cursor-pointer shrink-0"
          >
            <span className="px-1.5 py-0.5 rounded bg-[#0C0C0C] border border-[#333333] text-[#E5E5E5]">
              Ctrl + D
            </span>
            <span>{hudVisibleToYou ? 'Cloak Overlay' : 'Reveal Overlay'}</span>
          </button>
        </div>

        {/* Sticky Storytelling Layout: Left Chapters + Right Sticky Dual Viewport */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Narrative Chapters (Scrollable without trapping user) */}
          <div data-stealth-reveal className="lg:col-span-4 space-y-4">
            {CHAPTERS.map((chapter) => {
              const Icon = chapter.icon;
              const isSelected = activeView === chapter.id;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  data-story-chapter={chapter.id}
                  onClick={() => setActiveView(chapter.id)}
                  className="w-full text-left focus:outline-none cursor-pointer block"
                >
                  <div
                    className={`p-5 rounded-2xl border transition-all duration-300 ${
                      isSelected
                        ? 'bg-[#181818] border-[#E5E5E5]/60 shadow-lg'
                        : 'bg-[#121212] border-[#262626] opacity-75 hover:opacity-100 hover:border-[#3A3A3A]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-2.5">
                      <span className={isSelected ? 'text-[#FAFAFA]' : 'text-[#737373]'}>
                        {chapter.step} / {chapter.label.toUpperCase()}
                      </span>
                      <Icon
                        className={`w-4 h-4 ${isSelected ? 'text-[#E5E5E5]' : 'text-[#737373]'}`}
                      />
                    </div>
                    <h3 className="text-base font-semibold text-[#FAFAFA] mb-1.5">
                      {chapter.title}
                    </h3>
                    <p className="text-xs text-[#A3A3A3] leading-relaxed">{chapter.summary}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Sticky Stage */}
          <div data-stealth-reveal className="lg:col-span-8 lg:sticky lg:top-24">
            <div
              className={`grid gap-4 ${
                activeView === 'split' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {(activeView === 'split' || activeView === 'user') && (
                <SpotlightCard
                  data-cursor="demo"
                  className="overflow-hidden transition-all duration-300"
                  contentClassName="gap-0"
                >
                  <div className="px-4 py-3 bg-[#141414] border-b border-[#2A2A2A] flex items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-2 text-[#FAFAFA]">
                      <Monitor className="w-3.5 h-3.5 text-[#E5E5E5]" />
                      <span>Physical Monitor</span>
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#1C1C1C] border border-[#333333] text-[10px] text-[#E5E5E5]">
                      {hudVisibleToYou ? 'Visible' : 'Cloaked'}
                    </span>
                  </div>

                  <div className="p-5 bg-[#0E0E0E] min-h-[290px] flex flex-col justify-between gap-4">
                    <div className="font-mono text-[11px] text-[#737373] space-y-1 select-none">
                      <div>// active workspace / lru_cache.ts</div>
                      <div className="text-[#A3A3A3]">class LRUCache &#123;</div>
                      <div className="pl-4">private map = new Map&lt;number, Node&gt;();</div>
                      <div className="text-[#A3A3A3]">&#125;</div>
                    </div>

                    {hudVisibleToYou ? (
                      <div className="p-4 rounded-xl bg-[#191919] border border-[#444444] space-y-2 shadow-2xl">
                        <div className="flex items-center justify-between text-[10px] font-mono border-b border-[#2C2C2C] pb-1.5">
                          <span className="flex items-center gap-1.5 text-[#FAFAFA]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
                            Veera HUD
                          </span>
                          <span className="text-[#A3A3A3]">O(1) Time • O(C) Space</span>
                        </div>
                        <p className="text-xs text-[#E5E5E5] leading-relaxed">
                          Pair a HashMap for constant-time key lookup with a Doubly Linked List for O(1) recency eviction.
                        </p>
                      </div>
                    ) : (
                      <div className="p-4 rounded-xl border border-dashed border-[#333333] text-center text-xs font-mono text-[#737373]">
                        HUD hidden via Ctrl + D
                      </div>
                    )}

                    <div className="flex items-center gap-2 text-xs text-[#A3A3A3]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
                      <span>Direct overlay visible strictly to operator</span>
                    </div>
                  </div>
                </SpotlightCard>
              )}

              {(activeView === 'split' || activeView === 'interviewer') && (
                <SpotlightCard
                  data-cursor="demo"
                  className="overflow-hidden transition-all duration-300"
                  contentClassName="gap-0"
                >
                  <div className="px-4 py-3 bg-[#141414] border-b border-[#2A2A2A] flex items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-2 text-[#FAFAFA]">
                      <Video className="w-3.5 h-3.5 text-[#E5E5E5]" />
                      <span>Shared Stream</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1C1C1C] border border-[#333333] text-[10px] text-[#E5E5E5]">
                      <EyeOff className="w-3 h-3" />
                      <span>Excluded</span>
                    </span>
                  </div>

                  <div className="p-5 bg-[#0E0E0E] min-h-[290px] flex flex-col justify-between gap-4">
                    <div className="font-mono text-[11px] text-[#737373] space-y-1 select-none">
                      <div>// active workspace / lru_cache.ts</div>
                      <div className="text-[#FAFAFA]">class LRUCache &#123;</div>
                      <div className="pl-4 text-[#A3A3A3]">private map = new Map&lt;number, Node&gt;();</div>
                      <div className="text-[#FAFAFA]">&#125;</div>
                    </div>

                    <div className="p-4 rounded-xl border border-dashed border-[#2C2C2C] bg-[#121212] space-y-1.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#E5E5E5]">
                        <Shield className="w-3.5 h-3.5 text-[#22C55E]" />
                        <span>DWM Compositor Bypass Active</span>
                      </div>
                      <p className="text-xs text-[#A3A3A3] leading-relaxed">
                        Remote participants see only your clean workspace — zero window silhouettes or flicker.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-[#A3A3A3]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
                      <span>Zoom, Microsoft Teams &amp; Google Meet verified</span>
                    </div>
                  </div>
                </SpotlightCard>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
