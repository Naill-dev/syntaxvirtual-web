import { useEffect, useRef, useState } from 'react';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Small 3D tilt for mouse users only. One delegated listener, no render loop. */
export function useTilt() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || reduced()) return;
    const move = (e: PointerEvent) => {
      const el = (e.target as Element).closest?.<HTMLElement>('#portfolio .group, #hero .lg\\:col-span-5 > div');
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--rx', `${((0.5 - (e.clientY - r.top) / r.height) * 4).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width - 0.5) * 5).toFixed(2)}deg`);
    };
    document.addEventListener('pointermove', move, { passive: true });
    return () => document.removeEventListener('pointermove', move);
  }, []);
}

/** Counts to a new value in 300ms; input is never blocked. */
export function useTween(value: number) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (reduced()) { setShown(value); return; }
    const start = performance.now();
    const a = from.current;
    let id = requestAnimationFrame(function step(t) {
      const k = Math.min(1, Math.max(0, (t - start) / 300));
      from.current = Math.round(a + (value - a) * (1 - (1 - k) ** 3));
      setShown(from.current);
      if (k < 1) id = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(id);
  }, [value]);
  return shown;
}
