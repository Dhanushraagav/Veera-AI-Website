import React, { useEffect, useMemo, useState } from 'react';
import { Mic, Pause, Play, Radio } from 'lucide-react';
import { useVisibilityPause } from '../../hooks/useVisibilityPause';

interface TranscriptTurn {
  source: 'System' | 'Mic';
  words: string[];
}

const DEMO_TURNS: TranscriptTurn[] = [
  {
    source: 'System',
    words: [
      'Can',
      'you',
      'design',
      'a',
      'distributed',
      'rate',
      'limiter',
      'across',
      'multiple',
      'regions',
      'with',
      'sub-millisecond',
      'checks?',
    ],
  },
  {
    source: 'System',
    words: [
      'How',
      'do',
      'you',
      'handle',
      'burst',
      'traffic',
      'without',
      'blocking',
      'every',
      'request',
      'on',
      'a',
      'central',
      'lock?',
    ],
  },
];

const BAR_WEIGHTS = [
  0.28, 0.45, 0.72, 0.92, 0.56, 0.84, 0.63, 0.41, 0.78, 0.96, 0.52, 0.68,
  0.88, 0.47, 0.35, 0.75, 0.91, 0.59, 0.64, 0.42, 0.71, 0.5, 0.36, 0.25,
];

export const LiveTranscriptionDemo: React.FC = () => {
  const { ref, isActive, prefersReducedMotion } = useVisibilityPause();
  const [userPaused, setUserPaused] = useState(false);
  const [turnIndex, setTurnIndex] = useState(0);
  const [wordIndex, setWordIndex] = useState(() => (prefersReducedMotion ? 13 : 5));
  const [phaseTick, setPhaseTick] = useState(0);

  const running = isActive && !userPaused;
  const activeTurn = DEMO_TURNS[turnIndex];

  useEffect(() => {
    if (!running) return;

    const timer = setInterval(() => {
      setPhaseTick((t) => (t + 1) % 1000);
      setWordIndex((prev) => {
        if (prev < activeTurn.words.length + 3) {
          return prev + 1;
        }
        setTurnIndex((ti) => (ti + 1) % DEMO_TURNS.length);
        return 1;
      });
    }, 240);

    return () => clearInterval(timer);
  }, [running, activeTurn.words.length]);

  const { finalizedWords, interimWord, isComplete } = useMemo(() => {
    if (prefersReducedMotion) {
      return {
        finalizedWords: activeTurn.words,
        interimWord: '',
        isComplete: true,
      };
    }
    const clamped = Math.min(wordIndex, activeTurn.words.length);
    const done = wordIndex >= activeTurn.words.length + 1;
    return {
      finalizedWords: done ? activeTurn.words : activeTurn.words.slice(0, Math.max(0, clamped - 1)),
      interimWord: done ? '' : activeTurn.words[clamped - 1] ?? '',
      isComplete: done,
    };
  }, [activeTurn.words, wordIndex, prefersReducedMotion]);

  return (
    <div ref={ref} className="rounded-xl bg-[#121212] border border-[#2B2B2B] p-4 space-y-3.5">
      {/* Top status bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#262626]">
        <div className="flex items-center gap-2 text-[11px] font-mono">
          <span
            className={`w-2 h-2 rounded-full ${
              running ? 'bg-[#22C55E]' : 'bg-[#737373]'
            }`}
          />
          <span className="text-[#FAFAFA] font-medium">
            {running ? 'Listening' : 'Paused'}
          </span>
          <span className="text-[#525252]">|</span>
          <span className="text-[#A3A3A3] flex items-center gap-1">
            <Radio className="w-3 h-3 text-[#A3A3A3]" />
            WASAPI + Mic
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-[#1C1C1C] border border-[#333333] text-[#A3A3A3]">
            Interactive Demo
          </span>
          <button
            type="button"
            onClick={() => setUserPaused((p) => !p)}
            aria-label={running ? 'Pause waveform demo' : 'Play waveform demo'}
            className="p-1.5 rounded-lg bg-[#1C1C1C] border border-[#333333] text-[#E5E5E5] hover:border-[#525252] transition-colors cursor-pointer"
          >
            {running ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {/* Procedural SVG Audio Waveform */}
      <div className="h-11 rounded-lg bg-[#0C0C0C] border border-[#242424] px-3 flex items-center justify-between gap-1 overflow-hidden">
        <Mic className="w-3.5 h-3.5 text-[#A3A3A3] shrink-0 mr-1.5" />
        <div className="flex items-center justify-between flex-1 h-7 gap-[3px]" aria-hidden="true">
          {BAR_WEIGHTS.map((weight, idx) => {
            const wave = running && !isComplete
              ? 0.35 + 0.65 * Math.abs(Math.sin((phaseTick * 0.7) + idx * 0.55)) * weight
              : 0.22 + weight * 0.18;
            return (
              <span
                key={idx}
                className="w-1 rounded-full bg-[#E5E5E5] transition-transform duration-150 ease-out origin-center"
                style={{
                  height: '100%',
                  opacity: running && !isComplete ? 0.35 + wave * 0.65 : 0.28,
                  transform: `scaleY(${Math.max(0.14, wave).toFixed(2)})`,
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Progressive Interim -> Final Transcript Output */}
      <div className="rounded-lg bg-[#0C0C0C] border border-[#242424] p-3.5 min-h-[82px] flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between text-[10px] font-mono text-[#737373]">
          <span>SOURCE: {activeTurn.source.toUpperCase()} STREAM • EN</span>
          <span className="text-[#A3A3A3]">
            {isComplete ? 'Question detected' : 'Streaming interim'}
          </span>
        </div>

        <p className="text-xs sm:text-[13px] leading-relaxed font-normal text-[#FAFAFA]">
          <span>{finalizedWords.join(' ')}</span>
          {interimWord && (
            <span className="text-[#A3A3A3] italic">
              {finalizedWords.length > 0 ? ' ' : ''}
              {interimWord}
            </span>
          )}
        </p>
      </div>
    </div>
  );
};
