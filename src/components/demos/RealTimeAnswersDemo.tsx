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
    question: 'How would you scale a real-time notification fan-out to 1M concurrent users?',
    route: 'Groq Primary',
    conclusion:
      'Partition ingress events across Kafka topics and terminate client sockets on stateless gateway pools backed by Redis Pub/Sub.',
    points: [
      'Shard socket lookups consistently by user identifier.',
      'Persist delivery history asynchronously via batched workers.',
    ],
  },
  {
    id: 'coding',
    label: 'Coding',
    question: 'Merge K sorted linked lists cleanly with minimal extra memory.',
    route: 'Gemini Code',
    conclusion:
      'Maintain a fixed min-heap of size K holding each list head pointer, extracting nodes cleanly in O(N log K) time.',
    points: ['Time: O(N log K)', 'Heap Aux Memory: O(K)'],
    code: `while heap:
  val, idx, node = heappop(heap)
  tail.next = node; tail = tail.next
  if node.next: heappush(heap, (node.next.val, idx, node.next))`,
  },
  {
    id: 'behavioral',
    label: 'STAR',
    question: 'Describe diagnosing a high-severity p99 latency spike.',
    route: 'Resume Context',
    conclusion:
      'Situation & Task: Synchronous mutex waits stalled cache refreshes during concurrent burst requests.',
    points: [
      'Action: Added non-blocking single-flight request coalescing.',
      'Result: Stabilized response curve under peak throughput.',
    ],
  },
];

export const RealTimeAnswersDemo: React.FC = () => {
  const { ref, isActive, prefersReducedMotion } = useVisibilityPause();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [stepPhase, setStepPhase] = useState<'routing' | 'streaming' | 'done'>(() =>
    prefersReducedMotion ? 'done' : 'streaming'
  );
  const [wordCount, setWordCount] = useState(() => (prefersReducedMotion ? 99 : 6));

  const sample = ANSWER_SAMPLES[selectedIdx];
  const conclusionWords = sample.conclusion.split(' ');
  const isReduced = prefersReducedMotion;

  useEffect(() => {
    if (isReduced || !isActive) return;

    if (stepPhase === 'routing') {
      const timer = setTimeout(() => {
        setStepPhase('streaming');
        setWordCount(2);
      }, 360);
      return () => clearTimeout(timer);
    }

    if (stepPhase === 'streaming') {
      if (wordCount < conclusionWords.length) {
        const wordTimer = setTimeout(() => setWordCount((c) => c + 2), 85);
        return () => clearTimeout(wordTimer);
      }
      const finishTimer = setTimeout(() => setStepPhase('done'), 140);
      return () => clearTimeout(finishTimer);
    }
  }, [stepPhase, wordCount, conclusionWords.length, isReduced, isActive]);

  const handleSelect = (idx: number) => {
    setSelectedIdx(idx);
    if (!isReduced) {
      setStepPhase('routing');
      setWordCount(0);
    }
  };

  const renderedConclusion = isReduced
    ? sample.conclusion
    : stepPhase === 'routing'
    ? ''
    : conclusionWords.slice(0, wordCount).join(' ');

  return (
    <div ref={ref} className="rounded-xl bg-[#101010] border border-[#2B2B2B] p-4 space-y-3">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#242424]">
        <div className="flex items-center gap-1">
          {ANSWER_SAMPLES.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(i)}
              className={`px-2.5 py-1 rounded-md text-[10.5px] font-mono transition-colors cursor-pointer ${
                selectedIdx === i
                  ? 'bg-[#E5E5E5] text-[#0C0C0C] font-semibold'
                  : 'bg-[#1A1A1A] text-[#A3A3A3] hover:text-[#FAFAFA]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <span className="text-[10px] font-mono text-[#737373]">{sample.route}</span>
      </div>

      {/* Animated Question-to-Answer Node Flow */}
      <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg bg-[#090909] border border-[#222222] text-[10px] font-mono">
        <span className="px-2 py-0.5 rounded bg-[#181818] border border-[#333333] text-[#FAFAFA]">
          Intent
        </span>
        <div className="flex-1 h-[1px] bg-[#282828] relative overflow-hidden">
          {stepPhase === 'routing' && !isReduced && (
            <div className="perimeter-beam h-full w-1/2 bg-[#FAFAFA]" />
          )}
        </div>
        <span
          className={`px-2 py-0.5 rounded border transition-colors ${
            stepPhase === 'routing'
              ? 'bg-[#E5E5E5] text-[#0C0C0C] border-[#FAFAFA] font-semibold'
              : 'bg-[#181818] text-[#A3A3A3] border-[#333333]'
          }`}
        >
          Router
        </span>
        <div className="flex-1 h-[1px] bg-[#282828] relative overflow-hidden">
          {stepPhase === 'streaming' && !isReduced && (
            <div className="perimeter-beam h-full w-1/2 bg-[#FAFAFA]" />
          )}
        </div>
        <span
          className={`px-2 py-0.5 rounded border transition-colors ${
            stepPhase === 'done'
              ? 'bg-[#1C1C1C] text-[#22C55E] border-[#333333]'
              : 'bg-[#181818] text-[#A3A3A3] border-[#333333]'
          }`}
        >
          Answer
        </span>
      </div>

      {/* Detected Question */}
      <div className="rounded-lg bg-[#090909] border border-[#222222] px-3 py-2.5">
        <p className="text-xs text-[#FAFAFA] font-medium leading-snug">{sample.question}</p>
      </div>

      {/* Streaming Conclusion + Code */}
      <div className="rounded-lg bg-[#090909] border border-[#222222] p-3.5 space-y-2.5 min-h-[132px]">
        <div className="flex items-center justify-between text-[10px] font-mono">
          <span className="flex items-center gap-1.5 text-[#E5E5E5] font-medium">
            <Sparkles className="w-3 h-3 text-[#A3A3A3]" />
            <span>{stepPhase === 'routing' ? 'Selecting provider route...' : 'Direct Conclusion'}</span>
          </span>
        </div>

        {renderedConclusion && (
          <p className="text-xs text-[#E5E5E5] leading-relaxed">{renderedConclusion}</p>
        )}

        {(isReduced || stepPhase === 'done') && (
          <div className="space-y-1.5 pt-1.5 border-t border-[#1C1C1C]">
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
