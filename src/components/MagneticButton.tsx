import React, { useRef } from 'react';
import { cn } from '../utils/cn';

interface MagneticLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  children: React.ReactNode;
  strength?: number;
}

/**
 * Refined magnetic pull for primary silver CTAs on fine desktop pointers.
 * Immediately returns cleanly on leave and stays static on touch/reduced-motion devices.
 */
export const MagneticLink: React.FC<MagneticLinkProps> = ({
  children,
  className,
  strength = 4.5,
  onPointerMove,
  onPointerLeave,
  ...rest
}) => {
  const elRef = useRef<HTMLAnchorElement>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    onPointerMove?.(e);
    if (e.pointerType !== 'mouse' || !elRef.current) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const rect = elRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    elRef.current.style.transform = `translate3d(${(nx * strength).toFixed(2)}px, ${(ny * strength).toFixed(2)}px, 0)`;
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLAnchorElement>) => {
    onPointerLeave?.(e);
    if (elRef.current) {
      elRef.current.style.transform = 'translate3d(0px, 0px, 0)';
    }
  };

  return (
    <a
      ref={elRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn('transform-gpu transition-transform duration-200 ease-out will-change-transform', className)}
      {...rest}
    >
      {children}
    </a>
  );
};
