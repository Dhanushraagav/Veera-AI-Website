import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Sliders } from 'lucide-react';
import { TiltSpotlightCard } from '../components/TiltSpotlightCard';
import { LiveTranscriptionDemo } from '../components/demos/LiveTranscriptionDemo';
import { ScreenshotSolverDemo } from '../components/demos/ScreenshotSolverDemo';
import { RealTimeAnswersDemo } from '../components/demos/RealTimeAnswersDemo';
import { ResumeContextDemo } from '../components/demos/ResumeContextDemo';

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
            Every Bento card below runs an interactive deterministic miniature of Veera AI&apos;s desktop subsystems — live waveform transcription, visual scan solving, streamed synthesis, and resume grounding.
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
                  Captures microphone input and native Windows WASAPI system audio simultaneously, turning speech into interim and finalized English text.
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

          <div data-bento-card className="lg:col-span-6 flex">
            <TiltSpotlightCard showPerimeterBeam className="p-6 sm:p-7 w-full gap-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#737373]">
                  <span>03 / STRUCTURED SYNTHESIS</span>
                  <span>ANSWER-FIRST FORMAT</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-semibold text-[#FAFAFA]">
                  Real-Time AI Answers
                </h3>
                <p className="text-xs sm:text-sm text-[#A3A3A3] leading-relaxed">
                  Streams concise answer-first conclusions backed by key points, complexity notes, and language-targeted code.
                </p>
              </div>
              <RealTimeAnswersDemo />
            </TiltSpotlightCard>
          </div>

          <div data-bento-card className="lg:col-span-6 flex">
            <TiltSpotlightCard showPerimeterBeam className="p-6 sm:p-7 w-full gap-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#737373]">
                  <span>04 / SESSION GROUNDING</span>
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
            <TiltSpotlightCard maxTilt={1.6} className="p-6 sm:p-7">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-1.5 max-w-xl">
                  <div className="flex items-center gap-2 text-[11px] font-mono text-[#A3A3A3]">
                    <Sliders className="w-3.5 h-3.5 text-[#E5E5E5]" />
                    <span>05 / OPERATOR CONTROLS</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold text-[#FAFAFA]">
                    Complete session discretion, manual or automatic.
                  </h3>
                  <p className="text-xs sm:text-sm text-[#A3A3A3] leading-relaxed">
                    Trigger answers on demand with{' '}
                    <strong className="text-[#FAFAFA] font-medium">Answer Now</strong>, toggle hands-free mode, adjust opacity, or reset session memory cleanly.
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
                    Clear: <span className="text-[#FAFAFA]">Single-Click Reset</span>
                  </div>
                </div>
              </div>
            </TiltSpotlightCard>
          </div>
        </div>
      </div>
    </section>
  );
};
