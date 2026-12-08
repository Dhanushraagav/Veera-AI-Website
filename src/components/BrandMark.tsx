import React from 'react';

interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  showBadge?: boolean;
  version?: string;
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  size = 'md',
  showWordmark = true,
  showBadge = false,
  version,
  className = '',
}) => {
  const boxSize = {
    sm: 'w-7 h-7 rounded-lg',
    md: 'w-9 h-9 rounded-xl',
    lg: 'w-11 h-11 rounded-xl',
  }[size];

  const textSize = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  }[size];

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <div
        className={`relative flex items-center justify-center ${boxSize} bg-[#141414] border border-[#333333] shrink-0 overflow-hidden transition-colors duration-200 group-hover:border-[#525252]`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-3/4 h-3/4"
          aria-hidden="true"
        >
          <path
            d="M5.7 6.8L12 17.9L18.3 6.8"
            stroke="#E5E5E5"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M8.9 6.8L12 12.4L15.1 6.8"
            stroke="#A3A3A3"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {showWordmark && (
        <div className="flex items-center gap-2.5 leading-none">
          <span
            className={`inline-flex items-center gap-1.5 font-semibold tracking-[0.18em] text-[#FAFAFA] ${textSize}`}
          >
            <span>VEERA</span>
            <span className="text-[#E5E5E5]">AI</span>
          </span>
          {showBadge && version && (
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full bg-[#1C1C1C] border border-[#333333] text-[10px] font-mono text-[#A3A3A3]">
              v{version}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
