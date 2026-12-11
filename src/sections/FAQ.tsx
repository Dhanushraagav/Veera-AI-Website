import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Minus, Plus } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { SpotlightCard } from '../components/SpotlightCard';

const CATEGORIES = [
  'All',
  'Stealth & Screen Share',
  'Keys & Providers',
  'Audio & Transcription',
  'General',
  'Privacy & Security',
];

export const FAQ: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const prefersReducedMotion = useReducedMotion();

  const filteredFaqs = SITE_CONFIG.FAQS.filter((faq) =>
    selectedCategory === 'All' ? true : faq.category === selectedCategory
  );

  return (
    <section
      id="faq"
      className="py-24 sm:py-32 bg-[#0C0C0C] border-t border-[#1F1F1F] scroll-mt-20"
    >
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 md:px-8 lg:px-[5%] space-y-10">
        <div className="text-center space-y-4">
          <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#A3A3A3] block">
            Support &amp; Details
          </span>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#FAFAFA]">
            Frequently asked questions.
          </h2>
          <p className="text-sm sm:text-base text-[#A3A3A3] max-w-xl mx-auto">
            Technical details covering Windows DWM display exclusion, personal provider keys, audio capture, and local storage.
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex items-center justify-center flex-wrap gap-2">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => {
                  setSelectedCategory(category);
                  setOpenIndex(0);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#E5E5E5] text-[#0C0C0C] font-semibold'
                    : 'bg-[#141414] border border-[#2E2E2E] text-[#A3A3A3] hover:text-[#FAFAFA] hover:border-[#4A4A4A]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Accordion */}
        <div className="max-w-4xl mx-auto space-y-4">
          {filteredFaqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <SpotlightCard
                key={faq.question}
                className="bg-[#141414] overflow-hidden"
                contentClassName="gap-0"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 focus:outline-none cursor-pointer"
                >
                  <div className="space-y-1">
                    <span className="text-xs font-medium uppercase tracking-wider text-[#737373] block">
                      {faq.category}
                    </span>
                    <span className="text-sm sm:text-base font-medium text-[#FAFAFA] block">
                      {faq.question}
                    </span>
                  </div>

                  <span
                    className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                      isOpen
                        ? 'bg-[#E5E5E5] border-[#FAFAFA] text-[#0C0C0C]'
                        : 'bg-[#1C1C1C] border-[#333333] text-[#A3A3A3]'
                    }`}
                  >
                    {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={prefersReducedMotion ? undefined : { height: 0, opacity: 0 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 pt-2 text-xs sm:text-sm text-[#A3A3A3] leading-relaxed border-t border-[#242424]">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </SpotlightCard>
            );
          })}
        </div>
      </div>
    </section>
  );
};
