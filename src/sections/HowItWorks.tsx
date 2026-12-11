import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Brain, Mic, Sliders } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { SpotlightCard } from '../components/SpotlightCard';

gsap.registerPlugin(ScrollTrigger);

const STEP_META = [
  {
    icon: Sliders,
    caption: 'Local Session Prep',
    detailTitle: 'Personal credentials and candidate context initialized cleanly.',
    detailPoints: [
      'Save personal provider keys locally using native Windows DPAPI encryption.',
      'Parse your PDF, DOCX, or TXT resume locally to extract projects and skills.',
      'Enter company name and role description to ground technical and STAR talking points.',
    ],
  },
  {
    icon: Mic,
    caption: 'Real-Time Ingestion',
    detailTitle: 'Continuous English speech and instant on-screen capture.',
    detailPoints: [
      'Capture Microphone, System Audio (WASAPI loopback), or both simultaneously.',
      'Detect question boundaries automatically as prompts unfold.',
      'Crop visible windows or paste images into the Screenshot Solver at any moment.',
    ],
  },
  {
    icon: Brain,
    caption: 'Cloaked Assistance',
    detailTitle: 'Direct conclusions, optimal code, and rapid provider failover.',
    detailPoints: [
      'Read structured conclusions first, backed by clear talking points and complexity.',
      'Choose manual "Answer Now" control or enable hands-free automatic responses.',
      'Flip visibility instantly from anywhere via the Ctrl + D global hotkey.',
    ],
  },
];

export const HowItWorks: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  const step = SITE_CONFIG.WORKFLOW_STEPS[activeIndex];
  const meta = STEP_META[activeIndex];

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-workflow-card]',
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 76%',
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
      id="how-it-works"
      className="py-24 sm:py-32 bg-[#0C0C0C] border-t border-[#1F1F1F] scroll-mt-20"
    >
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 md:px-8 lg:px-[5%] space-y-12">
        <div className="max-w-2xl space-y-4">
          <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#A3A3A3] block">
            Workflow
          </span>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#FAFAFA] leading-[1.1]">
            Configure. Capture. Solve.
          </h2>
          <p className="text-sm sm:text-base text-[#A3A3A3] leading-relaxed">
            Three deliberate stages designed to stay out of your way from session setup through live problem solving.
          </p>
        </div>

        {/* Continuous horizontal silver connector behind cards */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-10 left-12 right-12 h-[1px] bg-[#262626]"
          >
            <div
              className="h-full bg-gradient-to-r from-[#737373] via-[#E5E5E5] to-[#FAFAFA] transition-all duration-500"
              style={{ width: `${((activeIndex + 1) / SITE_CONFIG.WORKFLOW_STEPS.length) * 100}%` }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 relative z-10">
            {SITE_CONFIG.WORKFLOW_STEPS.map((item, idx) => {
              const Icon = STEP_META[idx].icon;
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.number}
                  type="button"
                  data-workflow-card
                  onClick={() => setActiveIndex(idx)}
                  className="text-left focus:outline-none cursor-pointer h-full flex"
                >
                  <SpotlightCard
                    className={`p-6 w-full transition-colors ${
                      isSelected
                        ? 'border-[#E5E5E5]/60 bg-[#1C1C1C]'
                        : 'bg-[#141414] hover:bg-[#191919]'
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-2xl font-bold tabular-nums ${
                            isSelected ? 'text-[#FAFAFA]' : 'text-[#525252]'
                          }`}
                        >
                          {item.number}
                        </span>
                        <div
                          className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors ${
                            isSelected
                              ? 'bg-[#E5E5E5] border-[#FAFAFA] text-[#0C0C0C]'
                              : 'bg-[#121212] border-[#2E2E2E] text-[#A3A3A3]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <h3 className="text-base font-semibold text-[#FAFAFA]">{item.title}</h3>
                        <p className="text-xs sm:text-sm text-[#A3A3A3] leading-relaxed">
                          {item.summary}
                        </p>
                      </div>
                    </div>

                    <div className="pt-4 mt-5 border-t border-[#262626] flex items-center justify-between text-xs">
                      <span className={isSelected ? 'text-[#FAFAFA]' : 'text-[#737373]'}>
                        {STEP_META[idx].caption}
                      </span>
                      <ArrowRight
                        className={`w-3.5 h-3.5 transition-transform ${
                          isSelected ? 'text-[#FAFAFA] translate-x-0.5' : 'text-[#525252]'
                        }`}
                      />
                    </div>
                  </SpotlightCard>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step.number}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            <SpotlightCard className="p-6 sm:p-8 bg-[#141414]">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-5 space-y-2.5">
                  <div className="text-xs font-medium uppercase tracking-wider text-[#A3A3A3]">
                    Step {step.number} &bull; {meta.caption}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-semibold text-[#FAFAFA]">
                    {meta.detailTitle}
                  </h3>
                </div>

                <div className="lg:col-span-7 space-y-2.5 lg:border-l lg:border-[#262626] lg:pl-8">
                  {meta.detailPoints.map((pt) => (
                    <div
                      key={pt}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-[#A3A3A3] leading-relaxed"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#E5E5E5] mt-2 shrink-0" />
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>
              </div>
            </SpotlightCard>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};
