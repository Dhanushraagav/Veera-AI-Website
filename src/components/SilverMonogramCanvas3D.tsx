import React, { useEffect, useRef } from 'react';
import {
  AmbientLight,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PointLight,
  Scene,
  Shape,
  TorusGeometry,
  WebGLRenderer,
} from 'three';
import { useVisibilityPause } from '../hooks/useVisibilityPause';

/**
 * Lazy-loaded Three.js WebGL procedural 3D Silver V Monogram:
 * - Custom extruded & beveled geometric V + inner silver facet prism
 * - Inclined dual metallic orbital rings
 * - Smooth cursor-driven quaternion damping
 * - Full GPU disposal and offscreen/hidden tab pausing
 */
interface SilverMonogramCanvas3DProps {
  className?: string;
}

const SilverMonogramCanvas3D: React.FC<SilverMonogramCanvas3DProps> = ({
  className = 'w-[180px] h-[180px] sm:w-[210px] sm:h-[210px] mx-auto',
}) => {
  const { ref: containerRef, isActive } = useVisibilityPause('140px');
  const hostRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ rx: 0, ry: 0 });
  const isActiveRef = useRef(isActive);

  useEffect(() => {
    isActiveRef.current = isActive;
  }, [isActive]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    const width = host.clientWidth || 220;
    const height = host.clientHeight || 220;
    renderer.setSize(width, height);
    host.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0, 6.2);

    // Metallic rim & key silver lighting
    const ambient = new AmbientLight(0xffffff, 0.55);
    scene.add(ambient);

    const keyLight = new DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(3.5, 4.2, 5.2);
    scene.add(keyLight);

    const rimLight = new DirectionalLight(0xd4d4d4, 1.45);
    rimLight.position.set(-4.0, -2.5, 3.0);
    scene.add(rimLight);

    const fillLight = new PointLight(0xfafafa, 1.1, 14);
    fillLight.position.set(0, 2.2, 4.2);
    scene.add(fillLight);

    const rootGroup = new Group();
    scene.add(rootGroup);

    // Build outer beveled Silver V shape matching BrandMark proportions
    const outerShape = new Shape();
    outerShape.moveTo(-1.12, 0.96);
    outerShape.lineTo(-0.7, 0.96);
    outerShape.lineTo(0, -0.35);
    outerShape.lineTo(0.7, 0.96);
    outerShape.lineTo(1.12, 0.96);
    outerShape.lineTo(0.22, -0.96);
    outerShape.lineTo(-0.22, -0.96);
    outerShape.closePath();

    const outerGeo = new ExtrudeGeometry(outerShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.035,
      bevelSegments: 4,
    });
    outerGeo.center();

    const outerMat = new MeshStandardMaterial({
      color: 0xefefef,
      metalness: 0.88,
      roughness: 0.18,
    });
    const outerMesh = new Mesh(outerGeo, outerMat);
    rootGroup.add(outerMesh);

    // Inner nested secondary metallic V prism
    const innerShape = new Shape();
    innerShape.moveTo(-0.56, 0.94);
    innerShape.lineTo(-0.34, 0.94);
    innerShape.lineTo(0, 0.24);
    innerShape.lineTo(0.34, 0.94);
    innerShape.lineTo(0.56, 0.94);
    innerShape.lineTo(0.11, -0.02);
    innerShape.lineTo(-0.11, -0.02);
    innerShape.closePath();

    const innerGeo = new ExtrudeGeometry(innerShape, {
      depth: 0.28,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 3,
    });
    innerGeo.center();

    const innerMat = new MeshStandardMaterial({
      color: 0xa3a3a3,
      metalness: 0.9,
      roughness: 0.26,
    });
    const innerMesh = new Mesh(innerGeo, innerMat);
    innerMesh.position.set(0, 0.36, 0.03);
    rootGroup.add(innerMesh);

    // Dual inclined silver orbital rings
    const ringGeo1 = new TorusGeometry(1.62, 0.012, 16, 96);
    const ringGeo2 = new TorusGeometry(1.88, 0.009, 16, 96);
    const ringMat = new MeshStandardMaterial({
      color: 0xd4d4d4,
      metalness: 0.85,
      roughness: 0.22,
      transparent: true,
      opacity: 0.72,
    });

    const ring1 = new Mesh(ringGeo1, ringMat);
    ring1.rotation.set(1.12, 0.32, 0);
    scene.add(ring1);

    const ring2 = new Mesh(ringGeo2, ringMat);
    ring2.rotation.set(-0.95, -0.42, 0.3);
    scene.add(ring2);

    const onResize = () => {
      if (!host) return;
      const w = host.clientWidth || 220;
      const h = host.clientHeight || 220;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    ro?.observe(host);

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const rect = host.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      pointerRef.current.ry = Math.max(-0.45, Math.min(0.45, (e.clientX - cx) / 360));
      pointerRef.current.rx = Math.max(-0.35, Math.min(0.35, (e.clientY - cy) / 360));
    };

    const onPointerLeave = () => {
      pointerRef.current.rx = 0;
      pointerRef.current.ry = 0;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    host.addEventListener('pointerleave', onPointerLeave, { passive: true });

    let rafId = 0;
    const t0 = performance.now();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      if (!isActiveRef.current || document.hidden) return;

      const elapsed = (now - t0) / 1000;
      const targetRotY = Math.sin(elapsed * 0.65) * 0.24 + pointerRef.current.ry;
      const targetRotX = Math.cos(elapsed * 0.45) * 0.08 + pointerRef.current.rx;

      rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.07;
      rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.07;
      rootGroup.position.y = Math.sin(elapsed * 1.1) * 0.05;

      ring1.rotation.z = elapsed * 0.25;
      ring2.rotation.z = -elapsed * 0.18;

      renderer.render(scene, camera);
    };

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      host.removeEventListener('pointerleave', onPointerLeave);
      outerGeo.dispose();
      innerGeo.dispose();
      ringGeo1.dispose();
      ringGeo2.dispose();
      outerMat.dispose();
      innerMat.dispose();
      ringMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div ref={containerRef} className={className}>
      <div ref={hostRef} className="w-full h-full" />
    </div>
  );
};

export default SilverMonogramCanvas3D;
