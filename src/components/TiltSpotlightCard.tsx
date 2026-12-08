import React, { useRef } from 'react';
import { cn } from '../utils/cn';

interface TiltSpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  maxTilt?: number;
  showPerimeterBeam?: boolean;
}

/**
 * Advanced interactive Bento surface pairing:
 * - Cursor-responsive 3D perspective tilt (capped gently for legibility)
 * - Radial silver spotlight & border reflection via CSS variables
 * - Optional traveling silver perimeter beam accent
 * Zero React re-renders during pointer movement; disabled on coarse touch & reduced motion.
 */
export const TiltSpotlightCard: React.FC<TiltSpotlightCardProps> = ({
  children,
  className,
  maxTilt = 3.2,
  showPerimeterBeam = false,
  onPointerMove,
  onPointerLeave,
  ...rest
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(e);
    if (e.pointerType !== 'mouse' || !cardRef.current) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const nx = x / Math.max(1, rect.width) - 0.5;
    const ny = y / Math.max(1, rect.height) - 0.5;

    const rotY = (nx * maxTilt * 2).toFixed(2);
    const rotX = (-ny * maxTilt * 2).toFixed(2);

    cardRef.current.style.setProperty('--card-x', `${x}px`);
    cardRef.current.style.setProperty('--card-y', `${y}px`);
    cardRef.current.style.setProperty('--card-opacity', '1');
    cardRef.current.style.transform = `perspective(1100px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(0)`;
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerLeave?.(e);
    if (!cardRef.current) return;
    cardRef.current.style.setProperty('--card-opacity', '0');
    cardRef.current.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg) translateZ(0)';
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      data-cursor="demo"
      className={cn(
        'carbon-card spotlight-surface rounded-2xl overflow-hidden transform-gpu will-change-transform transition-transform duration-300 ease-out group',
        className
      )}
      {...rest}
    >
      {showPerimeterBeam && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 right-0 h-[1px] overflow-hidden z-20 opacity-40 group-hover:opacity-90 transition-opacity"
        >
          <div className="perimeter-beam h-full w-2/5 bg-gradient-to-r from-transparent via-[#FAFAFA] to-transparent" />
        </div>
      )}
      <div className="relative z-10 h-full flex flex-col justify-between">{children}</div>
    </div>
  );
};
