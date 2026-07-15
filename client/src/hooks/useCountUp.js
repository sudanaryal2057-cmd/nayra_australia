import { useEffect, useRef, useState } from 'react';

// Animates from 0 up to `target` once `start` becomes true, over `duration` ms.
// Returns the current value (already rounded to `decimals` places).
export function useCountUp(target, start, duration = 1200, decimals = 0) {
  const [value, setValue] = useState(0);
  const startedRef = useRef(false);

  useEffect(() => {
    if (!start || startedRef.current) return;
    startedRef.current = true;

    const prefersReduced = typeof window !== 'undefined'
      && window.matchMedia
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setValue(target);
      return;
    }

    let raf;
    const startTime = performance.now();
    const ease = (t) => 1 - Math.pow(1 - t, 3); // cubic ease-out, feels premium

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const current = target * ease(progress);
      setValue(Number(current.toFixed(decimals)));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [start, target, duration, decimals]);

  return value;
}

export default useCountUp;
