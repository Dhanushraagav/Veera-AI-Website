import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Crop, RotateCw, Sparkles } from 'lucide-react';
import { useVisibilityPause } from '../../hooks/useVisibilityPause';

type ScanStage = 'capture' | 'scanning' | 'solved';

interface SampleProblem {
  title: string;
  question: string;
  options?: string[];
  answerLabel: string;
  complexity: string;
  snippet: string;
}

const PROBLEMS: SampleProblem[] = [
  {
    title: 'Binary Tree LCA',
    question: 'Find Lowest Common Ancestor of nodes p and q in a binary tree.',
    answerLabel: 'Post-Order DFS • O(N) Time / O(H) Space',
    complexity: 'O(N)',
    snippet: `def lowestCommonAncestor(root, p, q):
  if not root or root in (p, q):
    return root
  l = lowestCommonAncestor(root.left, p, q)
  r = lowestCommonAncestor(root.right, p, q)
  return root if (l and r) else (l or r)`,
  },
  {
    title: 'Amortized Lookup',
    question: 'Which structure maintains average O(1) lookup, insert, and delete?',
    options: ['A) Balanced BST — O(log N)', 'B) Hash Table — O(1) avg', 'C) Skip List — O(log N)'],
    answerLabel: 'Verified Answer: Option B (Hash Table)',
    complexity: 'O(1)',
    snippet: `cache = {}  # key -> doubly-linked node ptr
def get(key):
  return move_to_head(cache[key]) if key in cache else -1`,
  },
];

export const ScreenshotSolverDemo: React.FC = () => {
  const { ref, isActive, prefersReducedMotion } = useVisibilityPause();
  const [sampleIndex, setSampleIndex] = useState(0);
  const [stage, setStage] = useState<ScanStage>('solved');

  const sample = PROBLEMS[sampleIndex];

  useEffect(() => {
    if (!isActive) return;

    let t1: ReturnType<typeof setTimeout>;
    let t2: ReturnType<typeof setTimeout>;
    let cycleTimer: ReturnType<typeof setTimeout>;

    const runCycle = () => {
      setStage('capture');
      t1 = setTimeout(() => setStage('scanning'), 750);
      t2 = setTimeout(() => setStage('solved'), 1950);
      cycleTimer = setTimeout(() => {
        setSampleIndex((idx) => (idx + 1) % PROBLEMS.length);
      }, 6400);
    };

    const init = setTimeout(runCycle, 900);
    return () => {
      clearTimeout(init);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(cycleTimer);
    };
  }, [isActive, sampleIndex]);

  const handleReplay = () => {
    if (prefersReducedMotion) {
      setSampleIndex((i) => (i + 1) % PROBLEMS.length);
      setStage('solved');
      return;
    }
    setStage('scanning');
    setTimeout(() => setStage('solved'), 900);
  };

  return (
    <div ref={ref} className="rounded-xl bg-[#121212] border border-[#2B2B2B] p-4 space-y-3">
      {/* Control Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#262626]">
        <div className="flex items-center gap-2 text-[11px] font-mono text-[#FAFAFA]">
          <Crop className="w-3.5 h-3.5 text-[#E5E5E5]" />
          <span>{sample.title}</span>
          <span className="text-[#525252]">|</span>
          <span className="text-[#A3A3A3]">
            {stage === 'capture'
              ? 'Window Cropped'
              : stage === 'scanning'
              ? 'Extracting layout...'
              : 'Solution Ready'}
          </span>
        </div>

        <button
          type="button"
          onClick={handleReplay}
          className="inline-flex items-center gap-1.5 text-[10px] font-mono px-2.5 py-1 rounded-lg bg-[#1C1C1C] border border-[#333333] text-[#E5E5E5] hover:border-[#525252] transition-colors cursor-pointer"
        >
          <RotateCw className="w-3 h-3" />
          <span>Rescan</span>
        </button>
      </div>

      {/* Simulated Crop Region + SVG Tree / Question Visual */}
      <div className="relative rounded-lg bg-[#0C0C0C] border border-[#282828] p-3.5 overflow-hidden">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5 flex-1">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#737373]">
              Practice Sample • Region Capture
            </div>
            <p className="text-xs text-[#FAFAFA] font-medium leading-snug">
              {sample.question}
            </p>
            {sample.options && (
              <div className="pt-1 space-y-0.5 font-mono text-[10px] text-[#A3A3A3]">
                {sample.options.map((opt) => (
                  <div
                    key={opt}
                    className={
                      stage === 'solved' && opt.startsWith('B)')
                        ? 'text-[#FAFAFA] font-semibold'
                        : 'text-[#737373]'
                    }
                  >
                    {opt}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Minimal Monochrome SVG Node Graph */}
          <svg
            viewBox="0 0 84 56"
            className="w-16 h-12 shrink-0 text-[#525252]"
            aria-hidden="true"
          >
            <line x1="42" y1="12" x2="22" y2="32" stroke="currentColor" strokeWidth="1.2" />
            <line x1="42" y1="12" x2="62" y2="32" stroke="currentColor" strokeWidth="1.2" />
            <line x1="22" y1="32" x2="12" y2="48" stroke="currentColor" strokeWidth="1.2" />
            <line x1="22" y1="32" x2="32" y2="48" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="42" cy="12" r="5" fill="#1C1C1C" stroke={stage === 'solved' ? '#E5E5E5' : '#525252'} strokeWidth="1.3" />
            <circle cx="22" cy="32" r="4.5" fill="#1C1C1C" stroke="#525252" strokeWidth="1.2" />
            <circle cx="62" cy="32" r="4.5" fill="#1C1C1C" stroke="#525252" strokeWidth="1.2" />
            <circle cx="12" cy="48" r="3.8" fill="#1C1C1C" stroke={stage === 'solved' ? '#22C55E' : '#525252'} strokeWidth="1.2" />
            <circle cx="32" cy="48" r="3.8" fill="#1C1C1C" stroke={stage === 'solved' ? '#22C55E' : '#525252'} strokeWidth="1.2" />
          </svg>
        </div>

        {/* Subtle Silver Scanning Beam */}
        {stage === 'scanning' && !prefersReducedMotion && (
          <motion.div
            initial={{ y: 0 }}
            animate={{ y: [0, 74, 0] }}
            transition={{ duration: 1.1, ease: 'easeInOut' }}
            className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#E5E5E5] to-transparent pointer-events-none"
          />
        )}
      </div>

      {/* Analysis & Code Reveal */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${sampleIndex}-${stage}`}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="rounded-lg bg-[#0C0C0C] border border-[#282828] p-3 space-y-2"
        >
          <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
            <span className="flex items-center gap-1.5 text-[#E5E5E5] font-medium">
              {stage === 'solved' ? (
                <CheckCircle2 className="w-3 h-3 text-[#22C55E]" />
              ) : (
                <Sparkles className="w-3 h-3 text-[#A3A3A3]" />
              )}
              {stage === 'solved' ? sample.answerLabel : 'Analyzing problem structure...'}
            </span>
            <span className="px-1.5 py-0.5 rounded bg-[#1C1C1C] border border-[#333333] text-[#A3A3A3]">
              {sample.complexity}
            </span>
          </div>

          <pre className="text-[10.5px] leading-relaxed font-mono text-[#D4D4D4] overflow-x-auto bg-[#121212] border border-[#242424] rounded-md p-2.5">
            <code>{sample.snippet}</code>
          </pre>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
