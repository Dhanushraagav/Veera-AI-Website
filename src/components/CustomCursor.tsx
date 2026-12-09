import React, { useEffect, useRef } from 'react';

type CursorVariant = 'default' | 'interactive' | 'demo' | 'download';

/**
 * Precision dual-layer Carbon & Silver cursor system:
 * - Preserves normal system pointer and zero-delay native clicks
 * - Ambient radial silver spotlight
 * - Smooth interpolated trailing ring that morphs cleanly for links, CTAs, and interactive demos
 * - Expanding monochrome silver ripple feedback on clicks
 * Automatically disabled on touch devices and when prefers-reduced-motion is active.
 */
export const CustomCursor: React.FC = () => {
  const spotlightRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const rippleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer =
      window.matchMedia?.('(pointer: fine)').matches && window.matchMedia?.('(hover: hover)').matches;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    const target = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.3, visible: false };
    const spot = { x: target.x, y: target.y, opacity: 0 };
    const ring = { x: target.x, y: target.y, size: 28, opacity: 0 };
    let targetSize = 28;
    let isPressed = false;
    let currentVariant: CursorVariant = 'default';
    let rafId: number | null = null;
    let rippleTimeout: ReturnType<typeof setTimeout> | null = null;

    const resolveVariant = (el: EventTarget | null): CursorVariant => {
      if (!(el instanceof Element)) return 'default';
      if (el.closest('a[download], [data-cursor="download"]')) return 'download';
      if (el.closest('[data-cursor="demo"]')) return 'demo';
      if (el.closest('a, button, [role="button"], [data-cursor="interactive"]')) return 'interactive';
      return 'default';
    };

    const updateVariantStyles = (variant: CursorVariant) => {
      if (variant === currentVariant) return;
      currentVariant = variant;

      if (variant === 'download') targetSize = 52;
      else if (variant === 'interactive') targetSize = 42;
      else if (variant === 'demo') targetSize = 46;
      else targetSize = 26;

      if (labelRef.current) {
        if (variant === 'demo') {
          labelRef.current.textContent = 'INTERACT';
          labelRef.current.style.opacity = '1';
        } else if (variant === 'download') {
          labelRef.current.textContent = 'GET';
          labelRef.current.style.opacity = '1';
        } else {
          labelRef.current.textContent = '';
          labelRef.current.style.opacity = '0';
        }
      }

      if (ringRef.current) {
        ringRef.current.style.borderColor =
          variant === 'default' ? 'rgba(229, 229, 229, 0.28)' : 'rgba(250, 250, 250, 0.72)';
        ringRef.current.style.backgroundColor =
          variant === 'interactive' || variant === 'download'
            ? 'rgba(229, 229, 229, 0.06)'
            : 'transparent';
      }
    };

    const tick = () => {
      if (document.hidden) {
        rafId = null;
        return;
      }

      const desiredOpacity = target.visible ? 1 : 0;
      spot.x += (target.x - spot.x) * 0.12;
      spot.y += (target.y - spot.y) * 0.12;
      spot.opacity += (desiredOpacity - spot.opacity) * 0.1;

      ring.x += (target.x - ring.x) * 0.22;
      ring.y += (target.y - ring.y) * 0.22;
      const desiredSize = isPressed ? targetSize * 0.8 : targetSize;
      ring.size += (desiredSize - ring.size) * 0.22;
      ring.opacity += (desiredOpacity - ring.opacity) * 0.18;

      if (spotlightRef.current) {
        spotlightRef.current.style.setProperty('--cx', `${spot.x.toFixed(1)}px`);
        spotlightRef.current.style.setProperty('--cy', `${spot.y.toFixed(1)}px`);
        spotlightRef.current.style.opacity = spot.opacity.toFixed(3);
      }

      if (ringRef.current) {
        const half = ring.size / 2;
        ringRef.current.style.width = `${ring.size.toFixed(1)}px`;
        ringRef.current.style.height = `${ring.size.toFixed(1)}px`;
        ringRef.current.style.transform = `translate3d(${(ring.x - half).toFixed(1)}px, ${(ring.y - half).toFixed(1)}px, 0)`;
        ringRef.current.style.opacity = ring.opacity.toFixed(3);
      }

      const settled =
        Math.abs(target.x - spot.x) < 0.25 &&
        Math.abs(target.y - spot.y) < 0.25 &&
        Math.abs(target.x - ring.x) < 0.25 &&
        Math.abs(target.y - ring.y) < 0.25 &&
        Math.abs(desiredSize - ring.size) < 0.2 &&
        Math.abs(desiredOpacity - ring.opacity) < 0.01;

      if (!settled) {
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
      if (e.pointerType !== 'mouse') return;
      target.x = e.clientX;
      target.y = e.clientY;
      target.visible = true;
      updateVariantStyles(resolveVariant(e.target));
      schedule();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      isPressed = true;
      schedule();

      if (rippleRef.current) {
        const el = rippleRef.current;
        el.style.transition = 'none';
        el.style.opacity = '0.6';
        el.style.transform = `translate3d(${e.clientX - 18}px, ${e.clientY - 18}px, 0) scale(0.4)`;
        // Force style flush once on discrete click for crisp ripple trigger
        void el.offsetWidth;
        el.style.transition = 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1), opacity 420ms ease-out';
        el.style.opacity = '0';
        el.style.transform = `translate3d(${e.clientX - 18}px, ${e.clientY - 18}px, 0) scale(1.85)`;
        if (rippleTimeout) clearTimeout(rippleTimeout);
        rippleTimeout = setTimeout(() => {
          if (rippleRef.current) rippleRef.current.style.opacity = '0';
        }, 430);
      }
    };

    const onPointerUp = () => {
      isPressed = false;
      schedule();
    };

    const onPointerLeave = () => {
      target.visible = false;
      schedule();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onPointerLeave);
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (rippleTimeout) clearTimeout(rippleTimeout);
    };
  }, []);

  return (
    <>
      {/* Ambient cursor wash with seamless radial outer falloff */}
      <div
        ref={spotlightRef}
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-30 hidden md:block"
        style={{
          opacity: 0,
          background:
            'radial-gradient(620px circle at var(--cx, 50%) var(--cy, 25%), rgba(229, 229, 229, 0.045) 0%, rgba(229, 229, 229, 0.015) 40%, rgba(12, 12, 12, 0) 72%)',
        }}
      />

      {/* Smooth trailing cursor ring */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-50 hidden md:flex items-center justify-center rounded-full border will-change-transform"
        style={{
          width: 26,
          height: 26,
          opacity: 0,
          borderColor: 'rgba(229, 229, 229, 0.28)',
          transition: 'border-color 200ms ease, background-color 200ms ease',
        }}
      >
        <span
          ref={labelRef}
          className="text-[8px] font-mono tracking-[0.14em] text-[#FAFAFA] opacity-0 transition-opacity duration-150 select-none"
        />
      </div>

      {/* Discrete click feedback ripple */}
      <div
        ref={rippleRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-9 h-9 rounded-full border border-[#E5E5E5]/70 pointer-events-none z-50 hidden md:block will-change-transform"
        style={{ opacity: 0 }}
      />
    </>
  );
};
