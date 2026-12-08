import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useVisibilityPause } from '../../hooks/useVisibilityPause';

interface AnswerSample {
  id: string;
  label: string;
  question: string;
  route: string;
  conclusion: string;
  points: string[];
  code?: string;
}

const ANSWER_SAMPLES: AnswerSample[] = [
  {
    id: 'system',
    label: 'System Design',
    question: 'How would you scale a real-time notification fan-out to 1M users?',
    route: 'Groq Primary • Structured',
    conclusion:
      'Decouple ingestion with partitioned Kafka topics and route deliveries through stateless WebSocket gateway pools backed by Redis Pub/Sub.',
    points: [
      'Shard connection state by user ID hash across gateway nodes.',
      'Persist unread events asynchronously in batched Postgres writes.',
    ],
  },
  {
    id: 'coding',
    label: 'Coding',
    question: 'Merge K sorted linked lists cleanly.',
    route: 'Gemini Vision/Code • Optimal',
    conclusion:
      'Maintain a min-heap of size K holding the active head node from each list, popping the smallest element in O(N log K) time.',
    points: ['Time complexity: O(N log K)', 'Auxiliary heap space: O(K)'],
    code: `while heap:
  val, idx, node = heappop(heap)
  tail.next = node; tail = tail.next
  if node.next: heappush(heap, (node.next.val, idx, node.next))`,
  },
  {
    id: 'behavioral',
    label: 'STAR',
    question: 'Describe resolving a high-severity latency regression.',
    route: 'Resume-Grounded STAR',
    conclusion:
      'Situation & Task: P99 checkout latency spiked during peak load due to synchronous lock contention across cache refreshes.',
    points: [
      'Action: Introduced non-blocking single-flight request coalescing with bounded retries.',
      'Result: Eliminated downstream cascade and stabilized response times.',
    ],
  },
];

export const RealTimeAnswersDemo: React.FC = () => {
  const { ref, isActive, prefersReducedMotion } = useVisibilityPause();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [phase, setPhase] = useState<'thinking' | 'conclusion' | 'complete'>('complete');

  const sample = ANSWER_SAMPLES[selectedIdx];
  const effectivePhase = prefersReducedMotion ? 'complete' : phase;

  useEffect(() => {
    if (prefersReducedMotion || phase !== 'thinking') return;
    const t1 = setTimeout(() => setPhase('conclusion'), 280);
    const t2 = setTimeout(() => setPhase('complete'), 620);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [phase, prefersReducedMotion]);

  const handleSelectSample = (i: number) => {
    setSelectedIdx(i);
    if (!prefersReducedMotion) {
      setPhase('thinking');
    }
  };

  return (
    <div ref={ref} className="rounded-xl bg-[#121212] border border-[#2B2B2B] p-4 space-y-3">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#262626]">
        <div className="flex items-center gap-1">
          {ANSWER_SAMPLES.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectSample(i)}
              className={`px-2.5 py-1 rounded-md text-[10.5px] font-mono transition-colors cursor-pointer ${
                selectedIdx === i
                  ? 'bg-[#E5E5E5] text-[#0C0C0C] font-semibold'
                  : 'bg-[#1C1C1C] text-[#A3A3A3] hover:text-[#FAFAFA]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <span className="text-[10px] font-mono text-[#737373]">{sample.route}</span>
      </div>

      {/* Prompt */}
      <div className="rounded-lg bg-[#0C0C0C] border border-[#242424] px-3 py-2.5">
        <div className="text-[9.5px] font-mono uppercase tracking-wider text-[#737373] mb-1">
          Detected Prompt
        </div>
        <p className="text-xs text-[#FAFAFA] font-medium leading-snug">{sample.question}</p>
      </div>

      {/* Progressive Structured Answer */}
      <div className="rounded-lg bg-[#0C0C0C] border border-[#242424] p-3.5 space-y-2.5 min-h-[126px]">
        <div className="flex items-center justify-between text-[10px] font-mono">
          <span className="flex items-center gap-1.5 text-[#E5E5E5] font-medium">
            <Sparkles className="w-3 h-3 text-[#A3A3A3]" />
            {effectivePhase === 'thinking' ? 'Synthesizing answer...' : 'Direct Conclusion'}
          </span>
          {effectivePhase === 'thinking' && isActive && (
            <span className="flex items-center gap-1" aria-hidden="true">
              <span className="w-1 h-1 rounded-full bg-[#E5E5E5] opacity-40 animate-pulse" />
              <span className="w-1 h-1 rounded-full bg-[#E5E5E5] opacity-70 animate-pulse" />
              <span className="w-1 h-1 rounded-full bg-[#E5E5E5] animate-pulse" />
            </span>
          )}
        </div>

        {effectivePhase !== 'thinking' && (
          <p className="text-xs text-[#E5E5E5] leading-relaxed">{sample.conclusion}</p>
        )}

        {effectivePhase === 'complete' && (
          <div className="space-y-1.5 pt-1.5 border-t border-[#1E1E1E]">
            {sample.points.map((pt) => (
              <div key={pt} className="flex items-start gap-2 text-[11px] text-[#A3A3A3]">
                <span className="w-1 h-1 rounded-full bg-[#737373] mt-1.5 shrink-0" />
                <span>{pt}</span>
              </div>
            ))}
            {sample.code && (
              <pre className="mt-2 p-2.5 rounded bg-[#141414] border border-[#262626] font-mono text-[10px] text-[#D4D4D4] overflow-x-auto">
                <code>{sample.code}</code>
              </pre>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
