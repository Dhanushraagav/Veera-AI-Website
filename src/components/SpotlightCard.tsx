import React, { useRef } from 'react';
import { cn } from '../utils/cn';

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  contentClassName?: string;
}

/**
 * Carbon & Silver elevated surface with cursor-following radial silver lighting
 * and border illumination driven directly via DOM CSS custom properties (zero re-renders).
 */
export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className,
  contentClassName,
  onPointerMove,
  onPointerLeave,
  ...rest
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(e);
    if (e.pointerType !== 'mouse' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    cardRef.current.style.setProperty('--card-x', `${e.clientX - rect.left}px`);
    cardRef.current.style.setProperty('--card-y', `${e.clientY - rect.top}px`);
    cardRef.current.style.setProperty('--card-opacity', '1');
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerLeave?.(e);
    if (!cardRef.current) return;
    cardRef.current.style.setProperty('--card-opacity', '0');
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn('carbon-card spotlight-surface rounded-2xl', className)}
      {...rest}
    >
      <div className={cn('relative z-10 h-full flex flex-col justify-between gap-6', contentClassName)}>
        {children}
      </div>
    </div>
  );
};
