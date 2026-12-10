import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Sliders } from 'lucide-react';
import { TiltSpotlightCard } from '../components/TiltSpotlightCard';
import { LiveTranscriptionDemo } from '../components/demos/LiveTranscriptionDemo';
import { ScreenshotSolverDemo } from '../components/demos/ScreenshotSolverDemo';
import { RealTimeAnswersDemo } from '../components/demos/RealTimeAnswersDemo';
import { ResumeContextDemo } from '../components/demos/ResumeContextDemo';
import { AskAIDemo } from '../components/demos/AskAIDemo';
import { SITE_CONFIG } from '../config/site';

gsap.registerPlugin(ScrollTrigger);

export const Features: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [autoAnswers, setAutoAnswers] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-bento-card]',
        { y: 28, opacity: 0, scale: 0.98 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.65,
          stagger: 0.11,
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
      id="features"
      className="py-24 sm:py-32 bg-[#0C0C0C] border-t border-[#1F1F1F] scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <div className="max-w-2xl mb-14 sm:mb-16 space-y-4">
          <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#A3A3A3] block">
            Interactive Subsystems
          </span>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#FAFAFA] leading-[1.1]">
            Built for live technical rooms.
          </h2>
          <p className="text-sm sm:text-base text-[#A3A3A3] leading-relaxed">
            Every Bento card below runs an interactive deterministic miniature of Veera AI&apos;s desktop subsystems — improved live transcription, visual scan solving, Quick Query multimodal document QA, intent-adaptive answers, and resume grounding.
          </p>
        </div>

        {/* Asymmetric Kinetic Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div data-bento-card className="lg:col-span-7 flex">
            <TiltSpotlightCard showPerimeterBeam className="p-6 sm:p-7 w-full gap-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#737373]">
                  <span>01 / AUDIO PIPELINE</span>
                  <span>MIC + SYSTEM LOOPBACK</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-semibold text-[#FAFAFA]">
                  Live Audio Transcription
                </h3>
                <p className="text-xs sm:text-sm text-[#A3A3A3] leading-relaxed max-w-xl">
                  Captures microphone input and native Windows WASAPI system audio with bounded PCM coalescing and rate-limit cooldown recovery for continuous English speech.
                </p>
              </div>
              <LiveTranscriptionDemo />
            </TiltSpotlightCard>
          </div>

          <div data-bento-card className="lg:col-span-5 flex">
            <TiltSpotlightCard showPerimeterBeam className="p-6 sm:p-7 w-full gap-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#737373]">
                  <span>02 / VISUAL CAPTURE</span>
                  <span>REGION &amp; CLIPBOARD</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-semibold text-[#FAFAFA]">
                  Screenshot Problem Solver
                </h3>
                <p className="text-xs sm:text-sm text-[#A3A3A3] leading-relaxed">
                  Crop on-screen challenges, multiple-choice questions, or diagrams to scan constraints and generate verified code solutions.
                </p>
              </div>
              <ScreenshotSolverDemo />
            </TiltSpotlightCard>
          </div>

          <div data-bento-card className="lg:col-span-12 flex">
            <TiltSpotlightCard showPerimeterBeam className="p-6 sm:p-7 w-full gap-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-2 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[#737373]">
                    <span>03 / QUICK QUERY MULTIMODAL WORKSPACE</span>
                    <span className="px-2 py-0.5 rounded bg-[#141414] border border-[#333333] text-[#E5E5E5]">
                      NEW IN v{SITE_CONFIG.VERSION}
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-semibold text-[#FAFAFA]">
                    Quick Query &amp; Document-Based Question Answering
                  </h3>
                  <p className="text-xs sm:text-sm text-[#A3A3A3] leading-relaxed">
                    Combines stealth-safe clipboard Paste, explicit Type editing, display captures, and local PDF, DOCX, XLSX, CSV, TXT, and Markdown retrieval in Auto, Document Only, or General modes — adapting structure and length to your exact question intent.
                  </p>
                </div>
              </div>
              <AskAIDemo />
            </TiltSpotlightCard>
          </div>

          <div data-bento-card className="lg:col-span-6 flex">
            <TiltSpotlightCard showPerimeterBeam className="p-6 sm:p-7 w-full gap-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#737373]">
                  <span>04 / STRUCTURED SYNTHESIS</span>
                  <span>INTENT-ADAPTIVE</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-semibold text-[#FAFAFA]">
                  Structured &amp; Intent-Adaptive Answers
                </h3>
                <p className="text-xs sm:text-sm text-[#A3A3A3] leading-relaxed">
                  Delivers clean Markdown, compact comparison tables, and syntax-highlighted code without unsolicited example programs on conceptual questions.
                </p>
              </div>
              <RealTimeAnswersDemo />
            </TiltSpotlightCard>
          </div>

          <div data-bento-card className="lg:col-span-6 flex">
            <TiltSpotlightCard showPerimeterBeam className="p-6 sm:p-7 w-full gap-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#737373]">
                  <span>05 / SESSION GROUNDING</span>
                  <span>PDF • DOCX • TXT</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-semibold text-[#FAFAFA]">
                  Resume &amp; Role Context
                </h3>
                <p className="text-xs sm:text-sm text-[#A3A3A3] leading-relaxed">
                  Extracts candidate skills and project highlights locally alongside the target company and role requirements.
                </p>
              </div>
              <ResumeContextDemo />
            </TiltSpotlightCard>
          </div>

          <div data-bento-card className="lg:col-span-12">
            <TiltSpotlightCard maxTilt={1.6} className="p-6 sm:p-7 space-y-5">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-1.5 max-w-xl">
                  <div className="flex items-center gap-2 text-[11px] font-mono text-[#A3A3A3]">
                    <Sliders className="w-3.5 h-3.5 text-[#E5E5E5]" />
                    <span>06 / v{SITE_CONFIG.VERSION} RELEASE HIGHLIGHTS</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold text-[#FAFAFA]">
                    Carbon &amp; Silver desktop refinement with direct API key setup.
                  </h3>
                  <p className="text-xs sm:text-sm text-[#A3A3A3] leading-relaxed">
                    Triggers answers manually or hands-free via{' '}
                    <strong className="text-[#FAFAFA] font-medium">Ctrl + D</strong>, introduces the new Silver V icon, and opens official provider portals directly from onboarding and Settings.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setAutoAnswers((v) => !v)}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-mono transition-colors cursor-pointer ${
                      autoAnswers
                        ? 'bg-[#E5E5E5] text-[#0C0C0C] border-[#FAFAFA] font-semibold'
                        : 'bg-[#121212] text-[#E5E5E5] border-[#333333] hover:border-[#525252]'
                    }`}
                  >
                    {autoAnswers ? 'Auto Answers: On' : 'Manual Trigger: Active'}
                  </button>

                  <div className="px-3.5 py-2 rounded-xl bg-[#121212] border border-[#2B2B2B] text-xs font-mono text-[#A3A3A3]">
                    Hotkey: <span className="text-[#FAFAFA]">Ctrl + D</span>
                  </div>

                  <div className="px-3.5 py-2 rounded-xl bg-[#121212] border border-[#2B2B2B] text-xs font-mono text-[#A3A3A3]">
                    v{SITE_CONFIG.VERSION} &bull; Manual Setup
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-4 border-t border-[#222222]">
                {SITE_CONFIG.RELEASE_HIGHLIGHTS.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl bg-[#0C0C0C] border border-[#262626] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#FAFAFA]">{item.title}</span>
                      <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-[#141414] border border-[#333333] text-[#A3A3A3] shrink-0">
                        {item.tag}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#A3A3A3] leading-relaxed">{item.summary}</p>
                  </div>
                ))}
              </div>
            </TiltSpotlightCard>
          </div>
        </div>
      </div>
    </section>
  );
};
