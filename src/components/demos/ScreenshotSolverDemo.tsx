import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Crop, RotateCw, Sparkles } from 'lucide-react';
import { useVisibilityPause } from '../../hooks/useVisibilityPause';

type SolverStage = 'selecting' | 'scanning' | 'analyzing' | 'solved';

interface SampleChallenge {
  title: string;
  coords: string;
  question: string;
  options?: string[];
  answerLabel: string;
  complexity: string;
  codeLines: string[];
}

const CHALLENGES: SampleChallenge[] = [
  {
    title: 'Binary Tree LCA',
    coords: 'ROI [184, 96 → 940, 540]',
    question: 'Return Lowest Common Ancestor of two nodes p and q in a binary tree.',
    answerLabel: 'Post-Order DFS Confirmed',
    complexity: 'O(N) Time • O(H) Space',
    codeLines: [
      'def lowestCommonAncestor(root, p, q):',
      '  if not root or root in (p, q):',
      '    return root',
      '  left = lowestCommonAncestor(root.left, p, q)',
      '  right = lowestCommonAncestor(root.right, p, q)',
      '  return root if (left and right) else (left or right)',
    ],
  },
  {
    title: 'Amortized O(1) Cache',
    coords: 'ROI [210, 120 → 980, 580]',
    question: 'Which pair guarantees O(1) get and O(1) least-recent eviction?',
    options: ['A) Ordered Tree', 'B) HashMap + Doubly Linked List', 'C) Priority Queue'],
    answerLabel: 'Option B Verified',
    complexity: 'Time O(1) • Space O(C)',
    codeLines: [
      'def put(self, key: int, val: int) -> None:',
      '  if key in self.map: self._remove(self.map[key])',
      '  node = Node(key, val); self._insert_head(node)',
      '  self.map[key] = node',
      '  if len(self.map) > self.cap: self._evict_tail()',
    ],
  },
];

export const ScreenshotSolverDemo: React.FC = () => {
  const { ref, isActive, prefersReducedMotion } = useVisibilityPause();
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [stage, setStage] = useState<SolverStage>(() => (prefersReducedMotion ? 'solved' : 'scanning'));
  const [visibleLines, setVisibleLines] = useState(() => (prefersReducedMotion ? 10 : 0));
  const [runNonce, setRunNonce] = useState(0);

  const challenge = CHALLENGES[challengeIdx];

  useEffect(() => {
    if (!isActive || prefersReducedMotion) return;

    const t0 = setTimeout(() => {
      setStage('selecting');
      setVisibleLines(0);
    }, 0);
    const t1 = setTimeout(() => setStage('scanning'), 450);
    const t2 = setTimeout(() => setStage('analyzing'), 1450);
    const t3 = setTimeout(() => {
      setStage('solved');
      setVisibleLines(1);
    }, 2000);

    return () => {
      clearTimeout(t0);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [isActive, challengeIdx, runNonce, prefersReducedMotion]);

  useEffect(() => {
    if (stage !== 'solved' || prefersReducedMotion || !isActive) return;
    if (visibleLines >= challenge.codeLines.length) {
      const nextTimer = setTimeout(() => {
        setChallengeIdx((i) => (i + 1) % CHALLENGES.length);
      }, 3600);
      return () => clearTimeout(nextTimer);
    }

    const lineTimer = setTimeout(() => {
      setVisibleLines((c) => c + 1);
    }, 150);
    return () => clearTimeout(lineTimer);
  }, [stage, visibleLines, challenge.codeLines.length, prefersReducedMotion, isActive]);

  const handleManualRescan = () => {
    if (prefersReducedMotion) {
      setChallengeIdx((i) => (i + 1) % CHALLENGES.length);
      setStage('solved');
      setVisibleLines(10);
      return;
    }
    setRunNonce((n) => n + 1);
  };

  const linesToShow = prefersReducedMotion ? challenge.codeLines.length : visibleLines;

  return (
    <div ref={ref} className="rounded-xl bg-[#101010] border border-[#2B2B2B] p-4 space-y-3">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#242424]">
        <div className="flex items-center gap-2 text-[11px] font-mono text-[#FAFAFA]">
          <Crop className="w-3.5 h-3.5 text-[#E5E5E5]" />
          <span>{challenge.title}</span>
        </div>

        <button
          type="button"
          onClick={handleManualRescan}
          className="inline-flex items-center gap-1.5 text-[10px] font-mono px-2.5 py-1 rounded-lg bg-[#1A1A1A] border border-[#333333] text-[#E5E5E5] hover:border-[#525252] transition-colors cursor-pointer"
        >
          <RotateCw className="w-3 h-3" />
          <span>Replay Scan</span>
        </button>
      </div>

      {/* Animated Selection Bounds + Laser Beam */}
      <div className="relative rounded-lg bg-[#090909] border border-[#242424] p-3.5 overflow-hidden">
        {/* Animated Crop Corner Frame */}
        <motion.div
          animate={{
            inset: stage === 'selecting' ? '8px' : '3px',
            borderColor: stage === 'solved' ? 'rgba(229,229,229,0.28)' : 'rgba(250,250,250,0.45)',
          }}
          transition={{ duration: 0.35 }}
          className="absolute pointer-events-none border border-dashed rounded-md"
        />

        <div className="relative z-10 flex items-start justify-between gap-3">
          <div className="space-y-1.5 flex-1">
            <div className="flex items-center justify-between text-[9.5px] font-mono text-[#737373]">
              <span>{challenge.coords}</span>
              <span className="uppercase text-[#A3A3A3]">{stage}</span>
            </div>
            <p className="text-xs text-[#FAFAFA] font-medium leading-snug">{challenge.question}</p>
            {challenge.options && (
              <div className="pt-1 space-y-0.5 font-mono text-[10px] text-[#737373]">
                {challenge.options.map((opt) => (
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

          <svg viewBox="0 0 84 56" className="w-14 h-10 shrink-0 text-[#525252]" aria-hidden="true">
            <line x1="42" y1="12" x2="22" y2="32" stroke="currentColor" strokeWidth="1.2" />
            <line x1="42" y1="12" x2="62" y2="32" stroke="currentColor" strokeWidth="1.2" />
            <line x1="22" y1="32" x2="12" y2="48" stroke="currentColor" strokeWidth="1.2" />
            <line x1="22" y1="32" x2="32" y2="48" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="42" cy="12" r="5" fill="#181818" stroke={stage === 'solved' ? '#FAFAFA' : '#525252'} strokeWidth="1.3" />
            <circle cx="22" cy="32" r="4.5" fill="#181818" stroke="#525252" strokeWidth="1.2" />
            <circle cx="62" cy="32" r="4.5" fill="#181818" stroke="#525252" strokeWidth="1.2" />
            <circle cx="12" cy="48" r="3.8" fill="#181818" stroke={stage === 'solved' ? '#22C55E' : '#525252'} strokeWidth="1.2" />
            <circle cx="32" cy="48" r="3.8" fill="#181818" stroke={stage === 'solved' ? '#22C55E' : '#525252'} strokeWidth="1.2" />
          </svg>
        </div>

        {/* Moving Silver Laser Beam */}
        {stage === 'scanning' && !prefersReducedMotion && (
          <motion.div
            initial={{ y: 0 }}
            animate={{ y: [0, 82, 0] }}
            transition={{ duration: 0.95, ease: 'easeInOut' }}
            className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#FAFAFA] to-transparent pointer-events-none"
          />
        )}
      </div>

      {/* Progressive Code Reveal & Answer Confirmation */}
      <div className="rounded-lg bg-[#090909] border border-[#242424] p-3 space-y-2 min-h-[144px]">
        <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
          <span className="flex items-center gap-1.5 text-[#E5E5E5] font-medium">
            {stage === 'solved' ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E]" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-[#A3A3A3]" />
            )}
            <span>{stage === 'solved' ? challenge.answerLabel : 'Extracting visual constraints...'}</span>
          </span>
          <span className="px-2 py-0.5 rounded bg-[#181818] border border-[#2E2E2E] text-[#A3A3A3]">
            {challenge.complexity}
          </span>
        </div>

        <pre className="p-2.5 rounded bg-[#111111] border border-[#222222] font-mono text-[10px] leading-relaxed text-[#E5E5E5] overflow-x-auto min-h-[92px]">
          <code>
            {stage === 'solved'
              ? challenge.codeLines.slice(0, linesToShow).join('\n')
              : '// Preparing structured extraction...'}
          </code>
        </pre>
      </div>
    </div>
  );
};
