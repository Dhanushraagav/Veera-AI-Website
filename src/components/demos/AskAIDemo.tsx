import React, { useState } from 'react';
import { BookOpen, FileText, Sparkles } from 'lucide-react';
import { useVisibilityPause } from '../../hooks/useVisibilityPause';

type AskModeDemo = 'auto' | 'document_only' | 'general_ai';

interface AskSampleItem {
  id: string;
  tabLabel: string;
  mode: AskModeDemo;
  intentTag: string;
  prompt: string;
  docBadge?: string;
  badgeText: string;
  answerLead: string;
  bullets?: string[];
  codeBlock?: string;
  sourceRef?: string;
}

const ASK_SAMPLES: AskSampleItem[] = [
  {
    id: 'conceptual',
    tabLabel: 'Conceptual',
    mode: 'auto',
    intentTag: 'INTENT: CONCEPTUAL • NO CODE BLOAT',
    prompt: 'What is meant by ArrayList in Java?',
    badgeText: 'General AI Knowledge',
    answerLead:
      'ArrayList is a resizable-array implementation of Java’s List interface backed by an internal dynamic array that grows automatically as elements are added.',
    bullets: [
      'Preserves insertion order and permits duplicate elements and null values.',
      'Provides O(1) random index reads while resizing in amortized O(1) at the tail.',
      'Not synchronized by default; suited for single-threaded or read-heavy flows.',
    ],
  },
  {
    id: 'document',
    tabLabel: 'Document QA',
    mode: 'document_only',
    intentTag: 'LOCAL BM25 + CITATION GROUNDED',
    prompt: 'How does consistent hashing handle node scaling in my uploaded notes?',
    docBadge: 'system_design_notes.pdf • 3p',
    badgeText: 'Document Grounded',
    answerLead:
      'Consistent hashing maps both servers and keys onto a circular hash ring so adding or removing a node only remaps keys in its adjacent segment.',
    bullets: [
      'Virtual nodes balance shard distribution across heterogeneous hardware.',
      'Avoids full cluster cache invalidation when node topology changes.',
    ],
    sourceRef: 'system_design_notes.pdf • Page 3',
  },
  {
    id: 'coding',
    tabLabel: 'Coding',
    mode: 'general_ai',
    intentTag: 'INTENT: CODING • SYNTAX HIGHLIGHTED',
    prompt: 'Implement binary search in Python.',
    badgeText: 'Structured Markdown Answer',
    answerLead: 'Iterative O(log n) search over a sorted list using constant auxiliary space:',
    codeBlock: `def binary_search(nums: list[int], target: int) -> int:
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        lo, hi = (mid + 1, hi) if nums[mid] < target else (lo, mid - 1)
    return -1`,
  },
];

export const AskAIDemo: React.FC = () => {
  const { ref } = useVisibilityPause();
  const [selectedId, setSelectedId] = useState<string>(ASK_SAMPLES[0].id);
  const sample = ASK_SAMPLES.find((s) => s.id === selectedId) ?? ASK_SAMPLES[0];

  return (
    <div
      ref={ref}
      className="rounded-xl border border-[#262626] bg-[#0C0C0C] p-3.5 sm:p-4 space-y-3 select-none"
    >
      {/* Interactive Scenario & Mode Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#1E1E1E]">
        <div className="flex items-center gap-1.5">
          {ASK_SAMPLES.map((item) => {
            const active = item.id === sample.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`px-2.5 py-1 rounded-md text-[10.5px] font-mono transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#E5E5E5] text-[#0C0C0C] font-semibold'
                    : 'bg-[#141414] border border-[#2A2A2A] text-[#A3A3A3] hover:text-[#FAFAFA]'
                }`}
              >
                {item.tabLabel}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 bg-[#141414] border border-[#262626] rounded-md p-0.5 text-[9.5px] font-mono">
          {(['auto', 'document_only', 'general_ai'] as const).map((m) => (
            <span
              key={m}
              className={`px-1.5 py-0.5 rounded ${
                sample.mode === m ? 'bg-[#262626] text-[#FAFAFA]' : 'text-[#737373]'
              }`}
            >
              {m === 'auto' ? 'Auto' : m === 'document_only' ? 'Document Only' : 'General AI'}
            </span>
          ))}
        </div>
      </div>

      {/* Document Attachment Chip (when applicable) */}
      {sample.docBadge && (
        <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-[#141414] border border-[#333333] text-[10px] font-mono text-[#E5E5E5]">
          <FileText className="w-3 h-3 text-[#A3A3A3]" />
          <span>{sample.docBadge}</span>
        </div>
      )}

      {/* User Prompt Bubble */}
      <div className="flex justify-end">
        <div className="max-w-[90%] rounded-xl bg-[#1C1C1C] border border-[#333333] px-3 py-2 text-[11.5px] text-[#FAFAFA]">
          {sample.prompt}
        </div>
      </div>

      {/* Adaptive Formatted Answer Card */}
      <div className="rounded-xl bg-[#141414] border border-[#2A2A2A] p-3 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[9.5px] font-mono">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1C1C1C] border border-[#333333] text-[#E5E5E5]">
            {sample.sourceRef ? (
              <BookOpen className="w-2.5 h-2.5 text-[#E5E5E5]" />
            ) : (
              <Sparkles className="w-2.5 h-2.5 text-[#E5E5E5]" />
            )}
            <span>{sample.badgeText}</span>
          </span>
          <span className="text-[#737373]">{sample.intentTag}</span>
        </div>

        <p className="text-[11.5px] text-[#E5E5E5] leading-relaxed">{sample.answerLead}</p>

        {sample.bullets && (
          <ul className="space-y-1 pl-3.5 list-disc text-[11px] text-[#A3A3A3] leading-relaxed">
            {sample.bullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
        )}

        {sample.codeBlock && (
          <pre className="p-2.5 rounded-lg bg-[#0C0C0C] border border-[#262626] font-mono text-[10px] leading-relaxed text-[#E5E5E5] overflow-x-auto">
            <code>{sample.codeBlock}</code>
          </pre>
        )}

        {sample.sourceRef && (
          <div className="pt-1.5 border-t border-[#222222] text-[10px] font-mono text-[#A3A3A3]">
            Source: <span className="text-[#FAFAFA]">{sample.sourceRef}</span>
          </div>
        )}
      </div>

      <div className="text-[10px] font-mono text-[#737373] flex items-center justify-between">
        <span>Sample Interactive Preview &bull; Text, Screenshots &amp; Local Docs</span>
        <span>PDF &bull; DOCX &bull; XLSX &bull; CSV &bull; TXT</span>
      </div>
    </div>
  );
};
