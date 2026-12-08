import React, { useEffect, useRef } from 'react';
import { useVisibilityPause } from '../hooks/useVisibilityPause';

interface Particle {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  vx: number;
  vy: number;
  size: number;
  depth: number;
  phase: number;
}

/**
 * Procedural Carbon & Silver canvas engine rendering:
 * - 3D-projected flowing silver wave ribbons
 * - Pointer-responsive depth particle field
 * - Subtle architectural orbital arcs & radial silver light
 * Pauses offscreen, in background tabs, and under prefers-reduced-motion.
 */
export const HeroBackdropCanvas: React.FC = () => {
  const { ref: containerRef, isActive, prefersReducedMotion } = useVisibilityPause('120px');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.35, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const isNarrow = window.innerWidth < 768;
    const lowCores = typeof navigator !== 'undefined' && (navigator.hardwareConcurrency || 8) <= 4;
    const particleCount = isNarrow ? 26 : lowCores ? 42 : 68;
    const waveSteps = isNarrow ? 34 : 56;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;

    const particles: Particle[] = Array.from({ length: particleCount }, (_, idx) => {
      const bx = ((idx * 137.5) % 100) / 100;
      const by = ((idx * 53.7) % 100) / 100;
      return {
        x: bx * width,
        y: by * height,
        baseX: bx,
        baseY: by,
        vx: 0,
        vy: 0,
        size: 0.8 + (idx % 4) * 0.45,
        depth: 0.35 + ((idx * 17) % 10) * 0.065,
        phase: idx * 0.47,
      };
    });

    const resize = () => {
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const p of particles) {
        p.x = p.baseX * width;
        p.y = p.baseY * height;
      }
    };

    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(container);

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const rect = container.getBoundingClientRect();
      pointerRef.current.x = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
      pointerRef.current.y = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
      pointerRef.current.active = true;
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave, { passive: true });

    const drawStaticOrFrame = (timeSec: number) => {
      ctx.clearRect(0, 0, width, height);

      const px = pointerRef.current.x * width;
      const py = pointerRef.current.y * height;
      const scrollParallax = Math.min(140, (window.scrollY || 0) * 0.14);

      // 1. Volumetric silver radial backdrop
      const grad = ctx.createRadialGradient(
        width * 0.5 + (pointerRef.current.x - 0.5) * 90,
        height * 0.24 - scrollParallax * 0.4,
        10,
        width * 0.5,
        height * 0.34,
        Math.max(width, height) * 0.62
      );
      grad.addColorStop(0, 'rgba(229, 229, 229, 0.085)');
      grad.addColorStop(0.45, 'rgba(163, 163, 163, 0.028)');
      grad.addColorStop(1, 'rgba(12, 12, 12, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // 2. Subtle inclined silver orbital light trails
      ctx.save();
      ctx.translate(width * 0.5, height * 0.32 - scrollParallax * 0.25);
      for (let ring = 0; ring < 2; ring++) {
        ctx.save();
        ctx.rotate((ring === 0 ? -0.14 : 0.11) + Math.sin(timeSec * 0.18 + ring) * 0.02);
        const rx = Math.min(width * (0.38 + ring * 0.12), 540 + ring * 130);
        const ry = rx * (0.24 + ring * 0.05);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = ring === 0 ? 'rgba(229, 229, 229, 0.09)' : 'rgba(163, 163, 163, 0.05)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Moving orbital silver pulse point
        const angle = timeSec * (ring === 0 ? 0.32 : -0.22) + ring * 2.1;
        const ox = Math.cos(angle) * rx;
        const oy = Math.sin(angle) * ry;
        const dotGrad = ctx.createRadialGradient(ox, oy, 0, ox, oy, 18);
        dotGrad.addColorStop(0, 'rgba(250, 250, 250, 0.42)');
        dotGrad.addColorStop(1, 'rgba(250, 250, 250, 0)');
        ctx.fillStyle = dotGrad;
        ctx.beginPath();
        ctx.arc(ox, oy, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // 3. Flowing 3D-projected silver wave ribbons
      const ribbonCount = 5;
      for (let r = 0; r < ribbonCount; r++) {
        const yCenter = height * (0.34 + r * 0.055) - scrollParallax * (0.18 + r * 0.04);
        ctx.beginPath();
        for (let i = 0; i <= waveSteps; i++) {
          const u = i / waveSteps;
          const x = u * width;
          const pointerPull =
            pointerRef.current.active
              ? Math.exp(-Math.pow((x - px) / 220, 2)) * (pointerRef.current.y - 0.5) * 32
              : 0;
          const y =
            yCenter +
            Math.sin(u * 4.2 + timeSec * (0.55 + r * 0.07) + r * 0.9) * (14 + r * 3.5) +
            Math.cos(u * 2.1 - timeSec * 0.35 + r) * 8 +
            pointerPull;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(229, 229, 229, ${0.035 + (ribbonCount - r) * 0.011})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // 4. Interactive depth particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const driftX = Math.sin(timeSec * 0.4 * p.depth + p.phase) * 14 * p.depth;
        const driftY = Math.cos(timeSec * 0.35 * p.depth + p.phase * 1.3) * 10 * p.depth;
        const targetX = p.baseX * width + driftX;
        const targetY = p.baseY * height + driftY - scrollParallax * p.depth * 0.5;

        if (pointerRef.current.active && !prefersReducedMotion) {
          const dx = p.x - px;
          const dy = p.y - py;
          const dist = Math.hypot(dx, dy);
          if (dist < 150 && dist > 0.1) {
            const force = ((150 - dist) / 150) * 1.4 * p.depth;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        }

        p.vx += (targetX - p.x) * 0.045;
        p.vy += (targetY - p.y) * 0.045;
        p.vx *= 0.86;
        p.vy *= 0.86;
        p.x += p.vx;
        p.y += p.vy;

        const alpha = 0.12 + p.depth * 0.28;
        ctx.fillStyle = `rgba(229, 229, 229, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    if (prefersReducedMotion || !isActive) {
      drawStaticOrFrame(1.2);
      return () => {
        ro?.disconnect();
        window.removeEventListener('pointermove', onPointerMove);
        container.removeEventListener('pointerleave', onPointerLeave);
      };
    }

    let rafId = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      if (document.hidden) {
        rafId = requestAnimationFrame(loop);
        return;
      }
      drawStaticOrFrame((now - t0) / 1000);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [isActive, prefersReducedMotion, containerRef]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none overflow-hidden"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
};
