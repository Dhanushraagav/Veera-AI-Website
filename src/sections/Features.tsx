import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Sliders } from 'lucide-react';
import { SpotlightCard } from '../components/SpotlightCard';
import { LiveTranscriptionDemo } from '../components/demos/LiveTranscriptionDemo';
import { ScreenshotSolverDemo } from '../components/demos/ScreenshotSolverDemo';
import { RealTimeAnswersDemo } from '../components/demos/RealTimeAnswersDemo';
import { ResumeContextDemo } from '../components/demos/ResumeContextDemo';

export const Features: React.FC = () => {
  const [autoAnswers, setAutoAnswers] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const cardMotion = (delay = 0) => ({
    initial: prefersReducedMotion ? false : { opacity: 0, y: 16 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.12 as const },
    transition: { duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] as const },
  });

  return (
    <section
      id="features"
      className="py-24 sm:py-32 bg-[#0C0C0C] border-t border-[#1F1F1F] scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        {/* Section Intro */}
        <div className="max-w-2xl mb-14 sm:mb-16 space-y-4">
          <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#A3A3A3] block">
            Capabilities
          </span>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#FAFAFA] leading-[1.1]">
            Built for live technical rooms.
          </h2>
          <p className="text-sm sm:text-base text-[#A3A3A3] leading-relaxed">
            Every subsystem runs cleanly as a miniature interactive workflow — explore live English audio transcription, visual screenshot extraction, structured answers, and resume grounding below.
          </p>
        </div>

        {/* Editorial Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* 1. Live Audio Transcription (Wide 7-col) */}
          <motion.div {...cardMotion(0)} className="lg:col-span-7 flex">
            <SpotlightCard className="p-6 sm:p-7 w-full gap-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#737373]">
                  <span>01 / AUDIO PIPELINE</span>
                  <span>MIC + SYSTEM LOOPBACK</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-semibold text-[#FAFAFA]">
                  Live Audio Transcription
                </h3>
                <p className="text-xs sm:text-sm text-[#A3A3A3] leading-relaxed max-w-xl">
                  Captures microphone input and native Windows WASAPI system audio simultaneously, turning continuous speech into interim and finalized English text with question boundary detection.
                </p>
              </div>
              <LiveTranscriptionDemo />
            </SpotlightCard>
          </motion.div>

          {/* 2. Screenshot Problem Solver (5-col) */}
          <motion.div {...cardMotion(0.05)} className="lg:col-span-5 flex">
            <SpotlightCard className="p-6 sm:p-7 w-full gap-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#737373]">
                  <span>02 / VISUAL CAPTURE</span>
                  <span>REGION &amp; CLIPBOARD</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-semibold text-[#FAFAFA]">
                  Screenshot Problem Solver
                </h3>
                <p className="text-xs sm:text-sm text-[#A3A3A3] leading-relaxed">
                  Crop on-screen algorithms, multiple-choice prompts, or system diagrams to extract requirements and verify structured code solutions.
                </p>
              </div>
              <ScreenshotSolverDemo />
            </SpotlightCard>
          </motion.div>

          {/* 3. Real-Time AI Answers (6-col) */}
          <motion.div {...cardMotion(0.08)} className="lg:col-span-6 flex">
            <SpotlightCard className="p-6 sm:p-7 w-full gap-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#737373]">
                  <span>03 / STRUCTURED SYNTHESIS</span>
                  <span>ANSWER-FIRST FORMAT</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-semibold text-[#FAFAFA]">
                  Real-Time AI Answers
                </h3>
                <p className="text-xs sm:text-sm text-[#A3A3A3] leading-relaxed">
                  Delivers direct conclusions first for quick recall, backed by concise talking points, Big-O analysis, and clean code blocks.
                </p>
              </div>
              <RealTimeAnswersDemo />
            </SpotlightCard>
          </motion.div>

          {/* 4. Resume & Interview Context (6-col) */}
          <motion.div {...cardMotion(0.12)} className="lg:col-span-6 flex">
            <SpotlightCard className="p-6 sm:p-7 w-full gap-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#737373]">
                  <span>04 / SESSION GROUNDING</span>
                  <span>PDF • DOCX • TXT</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-semibold text-[#FAFAFA]">
                  Resume &amp; Role Context
                </h3>
                <p className="text-xs sm:text-sm text-[#A3A3A3] leading-relaxed">
                  Extracts candidate skills, experience, and project highlights locally alongside the target company and job description.
                </p>
              </div>
              <ResumeContextDemo />
            </SpotlightCard>
          </motion.div>

          {/* 5. Operator Controls Matrix (Full width slim bar) */}
          <motion.div {...cardMotion(0.14)} className="lg:col-span-12">
            <SpotlightCard className="p-6 sm:p-7">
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
                    Keep generation manual with <strong className="text-[#FAFAFA] font-medium">Answer Now</strong>, toggle hands-free automatic responses, adjust overlay opacity, or wipe chat state cleanly.
                  </p>
                </div>

                {/* Interactive Mode & Control Preview Strip */}
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setAutoAnswers((v) => !v)}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-mono transition-colors cursor-pointer ${
                      autoAnswers
                        ? 'bg-[#E5E5E5] text-[#0C0C0C] border-[#FAFAFA] font-semibold'
                        : 'bg-[#121212] text-[#E5E5E5] border-[#333333] hover:border-[#4A4A4A]'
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
            </SpotlightCard>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
