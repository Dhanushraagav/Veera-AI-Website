import React, { useEffect, useMemo, useState } from 'react';
import { Mic, Pause, Play, Radio, Volume2 } from 'lucide-react';
import { useVisibilityPause } from '../../hooks/useVisibilityPause';

type CaptureChannelMode = 'system' | 'mic' | 'both';

interface TranscriptTurn {
  source: string;
  words: string[];
}

const DEMO_TURNS: Record<CaptureChannelMode, TranscriptTurn[]> = {
  system: [
    {
      source: 'WASAPI System Loopback',
      words: [
        'Can',
        'you',
        'design',
        'a',
        'distributed',
        'rate',
        'limiter',
        'across',
        'four',
        'regions',
        'with',
        'low',
        'latency?',
      ],
    },
    {
      source: 'WASAPI System Loopback',
      words: [
        'How',
        'would',
        'you',
        'avoid',
        'cross-region',
        'lock',
        'contention',
        'during',
        'traffic',
        'spikes?',
      ],
    },
  ],
  mic: [
    {
      source: 'Microphone Capture',
      words: [
        'We',
        'pair',
        'in-memory',
        'token',
        'buckets',
        'with',
        'asynchronous',
        'Redis',
        'state',
        'reconciliation.',
      ],
    },
  ],
  both: [
    {
      source: 'Dual Stream (Mic + System)',
      words: [
        'Interviewer:',
        'Walk',
        'me',
        'through',
        'the',
        'time',
        'and',
        'space',
        'complexity',
        'of',
        'this',
        'traversal.',
      ],
    },
  ],
};

const BAR_WEIGHTS = [
  0.32, 0.48, 0.74, 0.94, 0.58, 0.86, 0.65, 0.44, 0.8, 0.98, 0.54, 0.7, 0.9, 0.5, 0.36, 0.78, 0.92,
  0.62, 0.68, 0.46, 0.73, 0.52, 0.38, 0.28,
];

export const LiveTranscriptionDemo: React.FC = () => {
  const { ref, isActive, prefersReducedMotion } = useVisibilityPause();
  const [channelMode, setChannelMode] = useState<CaptureChannelMode>('system');
  const [userPaused, setUserPaused] = useState(false);
  const [turnIndex, setTurnIndex] = useState(0);
  const [wordIndex, setWordIndex] = useState(() => (prefersReducedMotion ? 16 : 4));
  const [tick, setTick] = useState(0);

  const running = isActive && !userPaused;
  const turns = DEMO_TURNS[channelMode];
  const activeTurn = turns[turnIndex % turns.length];

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setTick((t) => (t + 1) % 10000);
      setWordIndex((prev) => {
        if (prev < activeTurn.words.length + 4) return prev + 1;
        setTurnIndex((ti) => (ti + 1) % turns.length);
        return 1;
      });
    }, 210);
    return () => clearInterval(id);
  }, [running, activeTurn.words.length, turns.length]);

  const handleModeSwitch = (mode: CaptureChannelMode) => {
    setChannelMode(mode);
    setTurnIndex(0);
    setWordIndex(prefersReducedMotion ? 16 : 2);
  };

  const { finalizedWords, interimWord, isComplete } = useMemo(() => {
    if (prefersReducedMotion) {
      return { finalizedWords: activeTurn.words, interimWord: '', isComplete: true };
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
    <div ref={ref} className="rounded-xl bg-[#101010] border border-[#2B2B2B] p-4 space-y-3.5">
      {/* Controls & Source Badges */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#242424]">
        <div className="flex items-center gap-2 text-[11px] font-mono">
          <span className="relative flex h-2.5 w-2.5">
            {running && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22C55E] opacity-55" />
            )}
            <span
              className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                running ? 'bg-[#22C55E]' : 'bg-[#737373]'
              }`}
            />
          </span>
          <span className="text-[#FAFAFA] font-medium">{running ? 'Streaming' : 'Paused'}</span>
          <div className="hidden sm:flex items-center gap-1 ml-1">
            {[
              { id: 'system', label: 'System', icon: Volume2 },
              { id: 'mic', label: 'Mic', icon: Mic },
              { id: 'both', label: 'Dual', icon: Radio },
            ].map((item) => {
              const Icon = item.icon;
              const selected = channelMode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleModeSwitch(item.id as CaptureChannelMode)}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono flex items-center gap-1 transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#E5E5E5] text-[#0C0C0C] font-semibold'
                      : 'bg-[#181818] text-[#A3A3A3] hover:text-[#FAFAFA]'
                  }`}
                >
                  <Icon className="w-2.5 h-2.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setUserPaused((p) => !p)}
          aria-label={running ? 'Pause waveform demo' : 'Play waveform demo'}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1A1A1A] border border-[#333333] text-[10px] font-mono text-[#E5E5E5] hover:border-[#525252] transition-colors cursor-pointer"
        >
          {running ? <Pause className="w-2.5 h-2.5" /> : <Play className="w-2.5 h-2.5" />}
          <span>{running ? 'Pause' : 'Play'}</span>
        </button>
      </div>

      {/* Multi-Layer Frequency Waveform */}
      <div className="relative h-14 rounded-lg bg-[#090909] border border-[#242424] px-3 flex items-center justify-between gap-2 overflow-hidden">
        <Mic className="w-3.5 h-3.5 text-[#A3A3A3] shrink-0" />
        <div className="relative flex-1 h-9 flex items-center justify-between gap-[3px]" aria-hidden="true">
          {BAR_WEIGHTS.map((weight, idx) => {
            const harmonic =
              running && !isComplete
                ? 0.3 + 0.7 * Math.abs(Math.sin(tick * 0.65 + idx * 0.52)) * weight
                : 0.2 + weight * 0.16;
            const ghost =
              running && !isComplete
                ? 0.2 + 0.55 * Math.abs(Math.cos(tick * 0.4 + idx * 0.7)) * weight
                : 0.15;
            return (
              <div key={idx} className="relative flex-1 h-full flex items-center justify-center">
                {/* Secondary translucent harmonic echo layer */}
                <span
                  className="absolute w-full rounded-full bg-[#737373]/30 transition-transform duration-200 origin-center"
                  style={{
                    height: '100%',
                    transform: `scaleY(${Math.max(0.12, ghost).toFixed(2)})`,
                  }}
                />
                {/* Primary silver bar */}
                <span
                  className="relative w-full rounded-full bg-gradient-to-t from-[#737373] via-[#E5E5E5] to-[#FAFAFA] transition-transform duration-150 ease-out origin-center"
                  style={{
                    height: '100%',
                    opacity: running && !isComplete ? 0.45 + harmonic * 0.55 : 0.32,
                    transform: `scaleY(${Math.max(0.14, harmonic).toFixed(2)})`,
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Continuous Signal Conduit Bridge */}
      <div className="flex items-center gap-2 px-1" aria-hidden="true">
        <div className="h-[1px] flex-1 bg-[#242424] relative overflow-hidden">
          {running && (
            <div className="perimeter-beam h-full w-1/3 bg-gradient-to-r from-transparent via-[#E5E5E5] to-transparent" />
          )}
        </div>
        <span className="text-[9.5px] font-mono text-[#737373] uppercase tracking-widest">
          {activeTurn.source}
        </span>
        <div className="h-[1px] flex-1 bg-[#242424]" />
      </div>

      {/* Highlighted Transcript Stream */}
      <div className="rounded-lg bg-[#090909] border border-[#242424] p-3.5 min-h-[86px] flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between text-[10px] font-mono text-[#737373]">
          <span>ENGLISH LIVE BUFFER</span>
          <span className={isComplete ? 'text-[#22C55E]' : 'text-[#E5E5E5]'}>
            {isComplete ? 'Finalized • Question Ready' : 'Decoding Interim'}
          </span>
        </div>

        <p className="text-xs sm:text-[13px] leading-relaxed font-normal text-[#FAFAFA]">
          <span>{finalizedWords.join(' ')}</span>
          {interimWord && (
            <span className="inline-block ml-1.5 px-1.5 py-0.5 rounded bg-[#1C1C1C] border border-[#333333] text-[#E5E5E5] italic">
              {interimWord}
            </span>
          )}
        </p>
      </div>
    </div>
  );
};
