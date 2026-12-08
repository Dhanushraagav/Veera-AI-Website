import React from 'react';
import { SITE_CONFIG, type ProviderSpec } from '../config/site';
import { useVisibilityPause } from '../hooks/useVisibilityPause';

interface ProviderNetworkGraphProps {
  selectedId: string;
  failoverState: 'healthy' | 'rate_limited' | 'rerouted';
  fallbackId: string;
  onSelect: (provider: ProviderSpec) => void;
}

const NODE_COORDS: Record<string, { x: number; y: number; pathId: string; d: string }> = {
  groq: {
    x: 84,
    y: 72,
    pathId: 'path-groq',
    d: 'M 220 155 Q 150 96 84 72',
  },
  gemini: {
    x: 356,
    y: 72,
    pathId: 'path-gemini',
    d: 'M 220 155 Q 290 96 356 72',
  },
  openrouter: {
    x: 84,
    y: 238,
    pathId: 'path-openrouter',
    d: 'M 220 155 Q 150 214 84 238',
  },
  cloudflare: {
    x: 356,
    y: 238,
    pathId: 'path-cloudflare',
    d: 'M 220 155 Q 290 214 356 238',
  },
};

export const ProviderNetworkGraph: React.FC<ProviderNetworkGraphProps> = ({
  selectedId,
  failoverState,
  fallbackId,
  onSelect,
}) => {
  const { ref, isActive, prefersReducedMotion } = useVisibilityPause();
  const activeTargetId = failoverState === 'rerouted' ? fallbackId : selectedId;

  return (
    <div
      ref={ref}
      data-cursor="demo"
      className="relative rounded-2xl bg-[#101010] border border-[#2B2B2B] p-4 sm:p-5 overflow-hidden"
    >
      <div className="flex items-center justify-between text-[10.5px] font-mono text-[#737373] mb-2">
        <span>DIRECT CLIENT ROUTING TOPOLOGY</span>
        <span className="text-[#A3A3A3]">CLICK NODE TO INSPECT</span>
      </div>

      <svg
        viewBox="0 0 440 310"
        className="w-full h-auto max-h-[330px] select-none"
        role="img"
        aria-label="VEERA AI BYOK Provider Routing Network"
      >
        <defs>
          <radialGradient id="veeraCoreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(229,229,229,0.18)" />
            <stop offset="100%" stopColor="rgba(12,12,12,0)" />
          </radialGradient>
        </defs>

        {/* Ambient core glow */}
        <circle cx="220" cy="155" r="78" fill="url(#veeraCoreGlow)" />

        {/* Orbital reference rings */}
        <circle
          cx="220"
          cy="155"
          r="98"
          fill="none"
          stroke="#222222"
          strokeDasharray="3 5"
          strokeWidth="1"
        />

        {/* Curved conduits & animated silver data pulses */}
        {SITE_CONFIG.SUPPORTED_PROVIDERS.map((provider) => {
          const cfg = NODE_COORDS[provider.id];
          if (!cfg) return null;
          const isPrimary = provider.id === activeTargetId;
          const isLimited = failoverState === 'rate_limited' && provider.id === selectedId;

          const strokeColor = isLimited
            ? '#F59E0B'
            : isPrimary
            ? '#E5E5E5'
            : '#2F2F2F';

          return (
            <g key={provider.id}>
              <path
                id={cfg.pathId}
                d={cfg.d}
                fill="none"
                stroke={strokeColor}
                strokeWidth={isPrimary || isLimited ? '1.8' : '1.1'}
                strokeOpacity={isPrimary || isLimited ? 0.92 : 0.7}
                className="transition-all duration-300"
              />

              {isActive && !prefersReducedMotion && (isPrimary || isLimited) && (
                <circle r="3.4" fill={isLimited ? '#F59E0B' : '#FAFAFA'}>
                  <animateMotion dur="1.55s" repeatCount="indefinite">
                    <mpath href={`#${cfg.pathId}`} />
                  </animateMotion>
                </circle>
              )}
            </g>
          );
        })}

        {/* Central VEERA AI Core Node */}
        <g transform="translate(220, 155)">
          <rect
            x="-44"
            y="-22"
            width="88"
            height="44"
            rx="12"
            fill="#161616"
            stroke="#525252"
            strokeWidth="1.2"
          />
          <text
            x="0"
            y="-2"
            textAnchor="middle"
            fill="#FAFAFA"
            fontSize="10.5"
            fontWeight="700"
            letterSpacing="1.6"
            fontFamily="Inter, sans-serif"
          >
            VEERA AI
          </text>
          <text
            x="0"
            y="11"
            textAnchor="middle"
            fill="#A3A3A3"
            fontSize="7.5"
            fontFamily="monospace"
          >
            LOCAL ROUTER
          </text>
        </g>

        {/* 4 Interactive Provider Nodes */}
        {SITE_CONFIG.SUPPORTED_PROVIDERS.map((provider) => {
          const cfg = NODE_COORDS[provider.id];
          if (!cfg) return null;
          const isActiveNode = provider.id === activeTargetId;
          const isRateLimited = failoverState === 'rate_limited' && provider.id === selectedId;
          const shortName = provider.id === 'cloudflare' ? 'Cloudflare' : provider.name;

          return (
            <g
              key={provider.id}
              transform={`translate(${cfg.x}, ${cfg.y})`}
              onClick={() => onSelect(provider)}
              className="cursor-pointer group"
              role="button"
              tabIndex={0}
              aria-label={`Inspect ${provider.name}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect(provider);
                }
              }}
            >
              <rect
                x="-62"
                y="-24"
                width="124"
                height="48"
                rx="12"
                fill={isActiveNode ? '#1F1F1F' : '#141414'}
                stroke={
                  isRateLimited
                    ? '#F59E0B'
                    : isActiveNode
                    ? '#FAFAFA'
                    : '#333333'
                }
                strokeWidth={isActiveNode || isRateLimited ? '1.5' : '1'}
                className="transition-all duration-200"
              />
              <circle
                cx="-45"
                cy="-6"
                r="3"
                fill={
                  isRateLimited
                    ? '#F59E0B'
                    : isActiveNode
                    ? '#22C55E'
                    : '#737373'
                }
              />
              <text
                x="-36"
                y="-3"
                fill="#FAFAFA"
                fontSize="10"
                fontWeight="600"
                fontFamily="Inter, sans-serif"
              >
                {shortName}
              </text>
              <text
                x="-48"
                y="11"
                fill="#A3A3A3"
                fontSize="7.5"
                fontFamily="monospace"
              >
                {provider.capabilities[0]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
