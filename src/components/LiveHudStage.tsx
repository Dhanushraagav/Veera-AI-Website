import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Code2, Copy, EyeOff, Mic, Shield } from 'lucide-react';
import { SpotlightCard } from './SpotlightCard';
import { SITE_CONFIG } from '../config/site';

interface HudScenario {
  id: string;
  label: string;
  question: string;
  provider: string;
  complexity: string;
  directAnswer: string;
  bullets: string[];
  codeSnippet?: {
    language: string;
    code: string;
  };
}

const HUD_SCENARIOS: HudScenario[] = [
  {
    id: 'system-design',
    label: 'System Design',
    question: 'How would you design a distributed rate limiter across multiple cloud regions?',
    provider: 'Groq • Whisper + GPT-OSS',
    complexity: 'O(1) local check',
    directAnswer:
      'Use localized in-memory token buckets for instantaneous enforcement, synchronized periodically to regional Redis clusters via atomic Lua scripts.',
    bullets: [
      'Sub-millisecond hot path keeps request overhead flat under traffic spikes.',
      'Bounded eventual consistency avoids cross-region consensus lock waits.',
    ],
    codeSnippet: {
      language: 'Python',
      code: `def allow_request(key: str, limit: int, window_s: int) -> bool:
  if local_bucket.take(key, 1):
    return True
  return redis.eval(SLIDING_WINDOW_LUA, 1, key, limit, window_s) > 0`,
    },
  },
  {
    id: 'algorithms',
    label: 'Coding & Big-O',
    question: 'Implement an LRU Cache with O(1) lookup and eviction.',
    provider: 'Gemini 2.5 Flash',
    complexity: 'Time O(1) • Space O(C)',
    directAnswer:
      'Combine a hash map for O(1) key-to-node resolution with a doubly linked list to promote accessed entries and evict the tail in constant time.',
    bullets: [
      'Dummy head and tail sentinels eliminate null-edge pointer checks.',
      'Update capacity bounds explicitly before tail removal.',
    ],
    codeSnippet: {
      language: 'TypeScript',
      code: `get(key: number): number {
  const node = this.map.get(key);
  if (!node) return -1;
  this.moveToFront(node);
  return node.val;
}`,
    },
  },
  {
    id: 'resume-grounded',
    label: 'Resume Grounded',
    question: 'Walk me through a performance bottleneck you solved in a recent project.',
    provider: 'Resume Context Active',
    complexity: 'Sample Grounded STAR',
    directAnswer:
      'In my distributed ingestion service (sample profile), lock contention during live batch flushes caused tail spikes during high-throughput windows.',
    bullets: [
      'Action: Replaced coarse synchronization with a bounded ring buffer and non-blocking signaling.',
      'Outcome: Eliminated dropped frames and stabilized streaming responsiveness.',
    ],
  },
  {
    id: 'behavioral',
    label: 'Behavioral STAR',
    question: 'Tell me about a time you pushed back on a technical architecture choice.',
    provider: 'OpenRouter Fallback Ready',
    complexity: 'Structured STAR',
    directAnswer:
      'Advocated for asynchronous queue decoupling after measuring cascading timeouts in a synchronous service chain.',
    bullets: [
      'Situation: Five synchronous service hops stalled during downstream slowdowns.',
      'Result: Documented failure isolated recovery and simplified retry policies.',
    ],
  },
];

export const LiveHudStage: React.FC = () => {
  const [activeId, setActiveId] = useState<string>(HUD_SCENARIOS[0].id);
  const [copied, setCopied] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const scenario = HUD_SCENARIOS.find((s) => s.id === activeId) ?? HUD_SCENARIOS[0];

  const handleCopy = () => {
    const text = `${scenario.directAnswer}\n\n${scenario.bullets.join('\n')}${
      scenario.codeSnippet ? `\n\n${scenario.codeSnippet.code}` : ''
    }`;
    navigator.clipboard?.writeText?.(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <SpotlightCard className="w-full max-w-5xl mx-auto overflow-hidden shadow-2xl" contentClassName="gap-0">
      {/* Window Titlebar */}
      <div className="px-4 sm:px-5 py-3 bg-[#141414] border-b border-[#2A2A2A] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-[#3A3A3A]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#3A3A3A]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#3A3A3A]" />
          </div>
          <div className="h-3.5 w-[1px] bg-[#2D2D2D]" />
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold tracking-wider text-[#FAFAFA]">
              VEERA HUD PREVIEW
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#1C1C1C] border border-[#333333] text-[#A3A3A3]">
              v{SITE_CONFIG.VERSION}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-mono">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1C1C1C] border border-[#333333] text-[#E5E5E5]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
            <span>Listening</span>
          </span>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1C1C1C] border border-[#333333] text-[#A3A3A3]">
            <EyeOff className="w-3 h-3 text-[#E5E5E5]" />
            <span>DWM Cloaked</span>
          </span>
          <kbd className="hidden sm:inline-block px-2 py-1 rounded bg-[#0C0C0C] border border-[#333333] text-[10px] text-[#E5E5E5]">
            Ctrl + D
          </kbd>
        </div>
      </div>

      {/* Topic Selector */}
      <div className="px-4 sm:px-5 py-2.5 bg-[#101010] border-b border-[#242424] flex items-center justify-between gap-3 overflow-x-auto">
        <span className="text-[10px] font-mono uppercase tracking-widest text-[#737373] shrink-0 hidden sm:inline">
          Interactive Sample Scenarios
        </span>
        <div className="flex items-center gap-1.5">
          {HUD_SCENARIOS.map((item) => {
            const isSelected = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                className={`px-3 py-1 rounded-lg text-xs font-mono shrink-0 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#E5E5E5] text-[#0C0C0C] font-semibold'
                    : 'text-[#A3A3A3] hover:text-[#FAFAFA] hover:bg-[#1C1C1C]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main HUD Workspace Split */}
      <div className="p-4 sm:p-6 bg-[#111111] space-y-4">
        {/* Detected Question Prompt */}
        <div className="rounded-xl bg-[#161616] border border-[#2A2A2A] p-4 space-y-2 text-left">
          <div className="flex items-center justify-between gap-2 text-[10.5px] font-mono text-[#A3A3A3]">
            <span className="flex items-center gap-1.5 uppercase tracking-wider text-[#E5E5E5]">
              <Mic className="w-3.5 h-3.5 text-[#A3A3A3]" />
              Detected Question
            </span>
            <span className="text-[#737373]">{scenario.complexity}</span>
          </div>
          <p className="text-sm sm:text-[15px] font-medium text-[#FAFAFA] leading-snug">
            &ldquo;{scenario.question}&rdquo;
          </p>
        </div>

        {/* Structured Answer Surface */}
        <AnimatePresence mode="wait">
          <motion.div
            key={scenario.id}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-3 text-left"
          >
            <div className="rounded-xl bg-[#161616] border border-[#2E2E2E] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                <span className="text-[#E5E5E5] uppercase tracking-wider font-medium">
                  Structured Conclusion
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#1C1C1C] border border-[#333333] text-[10.5px] text-[#A3A3A3] hover:text-[#FAFAFA] hover:border-[#4A4A4A] transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3 h-3 text-[#22C55E]" />
                      <span className="text-[#FAFAFA]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <p className="text-xs sm:text-sm text-[#FAFAFA] leading-relaxed">
                {scenario.directAnswer}
              </p>

              <div className="pt-2.5 border-t border-[#262626] space-y-1.5">
                {scenario.bullets.map((b) => (
                  <div key={b} className="flex items-start gap-2 text-xs text-[#A3A3A3] leading-relaxed">
                    <span className="w-1 h-1 rounded-full bg-[#E5E5E5] mt-2 shrink-0" />
                    <span>{b}</span>
                  </div>
                ))}
              </div>
            </div>

            {scenario.codeSnippet && (
              <div className="rounded-xl bg-[#0C0C0C] border border-[#282828] overflow-hidden">
                <div className="px-3.5 py-2 bg-[#141414] border-b border-[#242424] flex items-center justify-between text-[10.5px] font-mono text-[#A3A3A3]">
                  <span className="flex items-center gap-1.5 text-[#E5E5E5]">
                    <Code2 className="w-3.5 h-3.5 text-[#A3A3A3]" />
                    <span>{scenario.codeSnippet.language}</span>
                  </span>
                  <span className="text-[#737373]">Optimal Approach</span>
                </div>
                <pre className="p-3.5 font-mono text-[11px] leading-relaxed text-[#E5E5E5] overflow-x-auto">
                  <code>{scenario.codeSnippet.code}</code>
                </pre>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom HUD Status Bar */}
      <div className="px-4 sm:px-5 py-2.5 bg-[#141414] border-t border-[#262626] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#A3A3A3]">
        <div className="flex items-center gap-2">
          <Shield className="w-3.5 h-3.5 text-[#E5E5E5]" />
          <span>Direct client-to-provider requests • Zero relay servers</span>
        </div>
        <span className="text-[#E5E5E5]">{scenario.provider}</span>
      </div>
    </SpotlightCard>
  );
};
