import { useEffect, useRef, useState } from 'react';

interface UseVisibilityPauseResult {
  ref: React.RefObject<HTMLDivElement | null>;
  isActive: boolean;
  prefersReducedMotion: boolean;
}

/**
 * Observes element viewport visibility, tab visibility, and user reduced-motion preference
 * so offscreen or hidden-tab demonstrations consume zero unnecessary CPU/RAF cycles.
 */
export function useVisibilityPause(rootMargin = '80px'): UseVisibilityPauseResult {
  const ref = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document === 'undefined' ? true : !document.hidden
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onMqChange = () => setPrefersReducedMotion(Boolean(mq?.matches));
    mq?.addEventListener?.('change', onMqChange);

    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    let observer: IntersectionObserver | null = null;
    if (ref.current && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) setInView(entry.isIntersecting);
        },
        { rootMargin, threshold: 0.05 }
      );
      observer.observe(ref.current);
    }

    return () => {
      mq?.removeEventListener?.('change', onMqChange);
      document.removeEventListener('visibilitychange', onVisibility);
      observer?.disconnect();
    };
  }, [rootMargin]);

  return {
    ref,
    isActive: inView && tabVisible && !prefersReducedMotion,
    prefersReducedMotion,
  };
}
