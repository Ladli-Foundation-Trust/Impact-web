'use client';

import { useEffect, useState } from 'react';
import { useInView, useReducedMotion } from '@/components/fx/hooks';

const fmt = (n) => Math.round(n).toLocaleString('en-IN');

// Counts from 0 to `value` once visible. Width is reserved with the final
// number (invisible) so nothing shifts while it counts.
export default function CountUp({ value = 0, duration = 1600, prefix = '', suffix = '', className }) {
  const [ref, inView] = useInView({ threshold: 0.4 });
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(0);
  const target = Number(value) || 0;

  useEffect(() => {
    if (!inView) return undefined;
    if (reduced || target === 0) {
      setShown(target);
      return undefined;
    }
    let raf;
    const start = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - (1 - p) ** 3;
      setShown(target * eased);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, target, duration, reduced]);

  return (
    <span ref={ref} className={className} style={{ display: 'inline-grid' }}>
      <span aria-hidden="true" style={{ gridArea: '1/1', visibility: 'hidden' }}>{prefix}{fmt(target)}{suffix}</span>
      <span style={{ gridArea: '1/1' }} aria-label={`${prefix}${fmt(target)}${suffix}`}>
        <span aria-hidden="true">{prefix}{fmt(shown)}{suffix}</span>
      </span>
    </span>
  );
}
