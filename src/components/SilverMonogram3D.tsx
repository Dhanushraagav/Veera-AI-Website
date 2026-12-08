import React, { Suspense, lazy, useState } from 'react';

const LazyCanvas3D = lazy(() => import('./SilverMonogramCanvas3D'));

function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

interface SilverMonogram3DProps {
  variant?: 'hero' | 'closing';
}

const MonogramFallback: React.FC<SilverMonogram3DProps> = ({ variant = 'closing' }) => {
  const sizeClass =
    variant === 'hero'
      ? 'w-[116px] h-[116px] sm:w-[144px] sm:h-[144px]'
      : 'w-[170px] h-[170px] sm:w-[200px] sm:h-[200px]';

  return (
    <div className={`relative ${sizeClass} mx-auto flex items-center justify-center select-none`}>
      <div className="absolute inset-3 rounded-full border border-[#333333] rotate-12 pointer-events-none" />
      <div className="absolute inset-6 rounded-full border border-[#262626] -rotate-12 pointer-events-none" />
      <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#141414] border border-[#3A3A3A] flex items-center justify-center shadow-2xl">
        <svg viewBox="0 0 24 24" fill="none" className="w-10 h-10 sm:w-12 sm:h-12" aria-hidden="true">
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
    </div>
  );
};

/**
 * Progressive wrapper for the procedural 3D Silver V Monogram.
 * Lazy-loads Three.js cleanly and automatically falls back if WebGL or reduced motion prevents 3D.
 */
export const SilverMonogram3D: React.FC<SilverMonogram3DProps> = ({ variant = 'closing' }) => {
  const [webglSupported] = useState<boolean>(() => detectWebGLSupport());

  const sizeClass =
    variant === 'hero'
      ? 'w-[116px] h-[116px] sm:w-[144px] sm:h-[144px] mx-auto'
      : 'w-[180px] h-[180px] sm:w-[210px] sm:h-[210px] mx-auto';

  if (!webglSupported) {
    return <MonogramFallback variant={variant} />;
  }

  return (
    <Suspense fallback={<MonogramFallback variant={variant} />}>
      <LazyCanvas3D className={sizeClass} />
    </Suspense>
  );
};
