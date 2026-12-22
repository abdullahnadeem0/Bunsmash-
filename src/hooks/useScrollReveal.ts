import { useEffect, useRef, useState } from 'react';

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

/**
 * Tracks when an element enters the viewport for crisp reveal animations.
 */
export function useInView<T extends HTMLElement = HTMLDivElement>(
  options: { threshold?: number; rootMargin?: string; once?: boolean } = {},
) {
  const ref = useRef<T>(null);
  const { threshold = 0.16, rootMargin = '0px 0px -60px 0px', once = true } = options;
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) observer.unobserve(el);
        } else if (!once) {
          setInView(false);
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, rootMargin, once]);

  return { ref, inView };
}

/**
 * Smoothly lerped scroll progress (0 -> 1) computed from a custom function on each frame.
 */
export function useSmoothScrollProgress(
  computeTarget: () => number,
  options: { lerp?: number; fallbackValue?: number } = {},
): number {
  const { lerp = 0.14, fallbackValue = 0 } = options;
  const reduced = usePrefersReducedMotion();
  const [progress, setProgress] = useState(reduced ? fallbackValue : 0);
  const computeRef = useRef(computeTarget);
  computeRef.current = computeTarget;

  useEffect(() => {
    if (reduced) {
      setProgress(fallbackValue);
      return;
    }

    let rafId = 0;
    let current = Math.max(0, Math.min(1, computeRef.current()));
    setProgress(current);

    const tick = () => {
      const target = Math.max(0, Math.min(1, computeRef.current()));
      const diff = target - current;
      current += diff * lerp;
      if (Math.abs(diff) < 0.0006) current = target;
      setProgress(current);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [lerp, reduced, fallbackValue]);

  return progress;
}
