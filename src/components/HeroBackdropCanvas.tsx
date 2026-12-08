import React, { useEffect, useRef } from 'react';
import { useVisibilityPause } from '../hooks/useVisibilityPause';

interface PulsePacket {
  lane: number;
  t: number;
  speed: number;
  dir: 1 | -1;
}

/**
 * Veera AI Application-Specific Procedural Backdrop (Carbon & Silver):
 * 1. Dual peripheral acoustic voiceprint bars (Microphone & WASAPI Loopback motifs)
 * 2. Translucent DWM capture-exclusion architectural frame lines with parallax depth
 * 3. Crisp horizontal audio envelope traces feeding smoothly into the HUD preview
 * 4. Subtle signal packets traveling along clean flanking bus lines (keeping center text clear)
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
    const barColumnsPerSide = isNarrow ? 10 : lowCores ? 16 : 22;
    const waveSamples = isNarrow ? 48 : 88;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const packets: PulsePacket[] = [
      { lane: 0, t: 0.15, speed: 0.19, dir: 1 },
      { lane: 1, t: 0.62, speed: 0.15, dir: -1 },
      { lane: 2, t: 0.35, speed: 0.22, dir: 1 },
      { lane: 3, t: 0.78, speed: 0.17, dir: -1 },
    ];

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;

    const resize = () => {
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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

    const drawFrame = (timeSec: number, dtSec: number) => {
      ctx.clearRect(0, 0, width, height);

      const px = pointerRef.current.x * width;
      const py = pointerRef.current.y * height;
      const parallaxX = (pointerRef.current.x - 0.5) * 26;
      const parallaxY = (pointerRef.current.y - 0.5) * 18;
      const scrollParallax = Math.min(120, (window.scrollY || 0) * 0.12);

      // 1. Soft overhead volumetric silver wash centering attention on VEERA AI
      const topGlow = ctx.createRadialGradient(
        width * 0.5 + parallaxX * 1.1,
        height * 0.18 - scrollParallax * 0.35,
        12,
        width * 0.5,
        height * 0.28,
        Math.max(width, height) * 0.58
      );
      topGlow.addColorStop(0, 'rgba(229, 229, 229, 0.085)');
      topGlow.addColorStop(0.5, 'rgba(163, 163, 163, 0.025)');
      topGlow.addColorStop(1, 'rgba(12, 12, 12, 0)');
      ctx.fillStyle = topGlow;
      ctx.fillRect(0, 0, width, height);

      // 2. Monumental geometric "V" architectural blueprint hairlines framing the wordmark
      ctx.save();
      const vCenterX = width * 0.5 + parallaxX * 0.35;
      const vTopY = height * 0.06 - scrollParallax * 0.15;
      const vApexY = height * 0.48 - scrollParallax * 0.25;
      const halfSpan = Math.min(width * 0.42, 540);

      ctx.beginPath();
      ctx.moveTo(vCenterX - halfSpan, vTopY);
      ctx.lineTo(vCenterX, vApexY);
      ctx.lineTo(vCenterX + halfSpan, vTopY);
      ctx.strokeStyle = 'rgba(229, 229, 229, 0.055)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(vCenterX - halfSpan * 0.62, vTopY + 18);
      ctx.lineTo(vCenterX, vApexY - 58);
      ctx.lineTo(vCenterX + halfSpan * 0.62, vTopY + 18);
      ctx.strokeStyle = 'rgba(163, 163, 163, 0.04)';
      ctx.stroke();
      ctx.restore();

      // 3. DWM Exclusion & Region Crop Architectural Viewport Reticles (left & right corners)
      const framePadX = Math.max(20, width * 0.055);
      const framePadY = height * 0.11 - scrollParallax * 0.18;
      const frameW = width - framePadX * 2;
      const frameH = Math.min(height * 0.46, 520);
      const tick = isNarrow ? 14 : 22;

      ctx.strokeStyle = 'rgba(229, 229, 229, 0.13)';
      ctx.lineWidth = 1;
      const fx1 = framePadX - parallaxX * 0.22;
      const fy1 = framePadY - parallaxY * 0.18;
      const fx2 = fx1 + frameW;
      const fy2 = fy1 + frameH;

      // Four crisp capture-crop L-brackets framing the desktop stage
      ctx.beginPath();
      // Top-left
      ctx.moveTo(fx1, fy1 + tick);
      ctx.lineTo(fx1, fy1);
      ctx.lineTo(fx1 + tick, fy1);
      // Top-right
      ctx.moveTo(fx2 - tick, fy1);
      ctx.lineTo(fx2, fy1);
      ctx.lineTo(fx2, fy1 + tick);
      // Bottom-left
      ctx.moveTo(fx1, fy2 - tick);
      ctx.lineTo(fx1, fy2);
      ctx.lineTo(fx1 + tick, fy2);
      // Bottom-right
      ctx.moveTo(fx2 - tick, fy2);
      ctx.lineTo(fx2, fy2);
      ctx.lineTo(fx2, fy2 - tick);
      ctx.stroke();

      // 4. Flanking Live Acoustic Spectrum Visualizer Bars (Mic + WASAPI motif, clear of center text)
      const sideBandWidth = isNarrow ? width * 0.18 : Math.min(width * 0.21, 270);
      const centerBarY = height * 0.31 - scrollParallax * 0.2;

      for (const side of [-1, 1] as const) {
        const startX = side === -1 ? Math.max(16, width * 0.03) : width - Math.max(16, width * 0.03);
        const stepX = (sideBandWidth / barColumnsPerSide) * (side === -1 ? 1 : -1);

        for (let i = 0; i < barColumnsPerSide; i++) {
          const x = startX + i * stepX + parallaxX * 0.25 * side;
          const distFade = 1 - i / barColumnsPerSide;
          const baseEnv =
            0.22 +
            0.78 *
              Math.abs(
                Math.sin(timeSec * 1.45 + i * 0.48 + (side === 1 ? 1.4 : 0)) *
                  Math.cos(timeSec * 0.72 - i * 0.27)
              );

          let pointerBoost = 0;
          if (pointerRef.current.active && !prefersReducedMotion) {
            const dx = Math.abs(x - px);
            const dy = Math.abs(centerBarY - py);
            if (dx < 160 && dy < 220) {
              pointerBoost = (1 - dx / 160) * 0.45;
            }
          }

          const barH = (12 + baseEnv * (isNarrow ? 34 : 62) * (0.45 + pointerBoost)) * (0.4 + distFade * 0.6);
          const alpha = (0.045 + distFade * 0.11 + pointerBoost * 0.08).toFixed(3);

          ctx.fillStyle = `rgba(229, 229, 229, ${alpha})`;
          ctx.fillRect(Math.round(x), Math.round(centerBarY - barH * 0.5), 1.5, Math.round(barH));
        }
      }

      // 5. Crisp flanking signal bus lines with discrete silver packets (zero overlap on headline/buttons)
      const busLanesY = [height * 0.21, height * 0.42];
      const leftBusEnd = Math.max(40, width * 0.19);
      const rightBusStart = Math.min(width - 40, width * 0.81);

      busLanesY.forEach((baseY, laneRow) => {
        const y = baseY - scrollParallax * 0.16;
        ctx.strokeStyle = 'rgba(229, 229, 229, 0.05)';
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(leftBusEnd, y);
        ctx.moveTo(rightBusStart, y);
        ctx.lineTo(width, y);
        ctx.stroke();

        // Update & draw sharp 1.5px signal pulses along flank conduits only
        for (const pkt of packets) {
          if (pkt.lane !== laneRow * 2 && pkt.lane !== laneRow * 2 + 1) continue;
          if (!prefersReducedMotion && isActive) {
            pkt.t = (pkt.t + pkt.speed * dtSec * pkt.dir + 1) % 1;
          }
          const isLeft = pkt.lane % 2 === 0;
          const x = isLeft
            ? pkt.t * leftBusEnd
            : rightBusStart + pkt.t * (width - rightBusStart);

          ctx.fillStyle = 'rgba(250, 250, 250, 0.55)';
          ctx.fillRect(x - 6, y - 0.75, 12, 1.5);
        }
      });

      // 6. Dual acoustic envelope curves bridging Hero down into the VEERA HUD Preview
      const traceCount = 3;
      for (let t = 0; t < traceCount; t++) {
        const yBase = height * (0.58 + t * 0.028) - scrollParallax * (0.14 + t * 0.03);
        ctx.beginPath();
        for (let i = 0; i <= waveSamples; i++) {
          const u = i / waveSamples;
          const x = u * width;
          const envelope = Math.sin(u * Math.PI);
          const pointerMod =
            pointerRef.current.active
              ? Math.exp(-Math.pow((x - px) / 210, 2)) * (pointerRef.current.y - 0.5) * 22
              : 0;
          const y =
            yBase +
            envelope *
              (Math.sin(u * 9.5 + timeSec * (1.2 + t * 0.25) + t * 1.1) * (10 + t * 2.5) +
                Math.cos(u * 4.5 - timeSec * 0.75) * 5) +
            pointerMod;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(229, 229, 229, ${0.045 + (traceCount - t) * 0.015})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    };

    if (prefersReducedMotion || !isActive) {
      drawFrame(1.1, 0);
      return () => {
        ro?.disconnect();
        window.removeEventListener('pointermove', onPointerMove);
        container.removeEventListener('pointerleave', onPointerLeave);
      };
    }

    let rafId = 0;
    let prev = performance.now();
    const t0 = prev;
    const loop = (now: number) => {
      if (document.hidden) {
        prev = now;
        rafId = requestAnimationFrame(loop);
        return;
      }
      const dtSec = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;
      drawFrame((now - t0) / 1000, dtSec);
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
