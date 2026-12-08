import React, { useEffect, useRef } from 'react';

/**
 * Restrained ambient silver spotlight overlay synchronized via requestAnimationFrame.
 * Automatically disabled on touch devices, hidden tabs, and prefers-reduced-motion.
 * Preserves the native system cursor so clicking never lags or shifts.
 */
export const CustomCursor: React.FC = () => {
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches || window.matchMedia?.('(hover: none)').matches;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (isCoarse || reducedMotion) return;

    const target = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.25, active: false };
    const current = { x: target.x, y: target.y, opacity: 0 };
    let rafId: number | null = null;

    const tick = () => {
      if (document.hidden) {
        rafId = null;
        return;
      }

      const dx = target.x - current.x;
      const dy = target.y - current.y;
      const targetOpacity = target.active ? 1 : 0;
      const dOpacity = targetOpacity - current.opacity;

      current.x += dx * 0.14;
      current.y += dy * 0.14;
      current.opacity += dOpacity * 0.12;

      if (glowRef.current) {
        glowRef.current.style.setProperty('--cursor-x', `${current.x.toFixed(1)}px`);
        glowRef.current.style.setProperty('--cursor-y', `${current.y.toFixed(1)}px`);
        glowRef.current.style.opacity = current.opacity.toFixed(3);
      }

      if (Math.abs(dx) > 0.35 || Math.abs(dy) > 0.35 || Math.abs(dOpacity) > 0.01) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const schedule = () => {
      if (rafId === null && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      target.active = true;
      schedule();
    };

    const onPointerLeave = () => {
      target.active = false;
      schedule();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={glowRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-30 hidden md:block transition-opacity duration-300"
      style={{
        opacity: 0,
        background:
          'radial-gradient(520px circle at var(--cursor-x, 50%) var(--cursor-y, 20%), rgba(229, 229, 229, 0.042), transparent 65%)',
      }}
    />
  );
};
