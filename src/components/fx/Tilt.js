'use client';

import { useRef } from 'react';
import { useReducedMotion } from '@/components/fx/hooks';
import { cn } from '@/lib/cn';

// Card that tilts toward the pointer with a soft glow following it.
// Pointer-only (no effect on touch); off under reduced motion.
export default function Tilt({ className, children, max = 7 }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();

  const onMove = (e) => {
    if (reduced || e.pointerType !== 'mouse') return;
    const el = ref.current;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * max}deg) rotateY(${(x - 0.5) * max}deg) translateY(-4px)`;
    el.style.setProperty('--mx', `${x * 100}%`);
    el.style.setProperty('--my', `${y * 100}%`);
  };
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = '';
  };

  return (
    <div ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} className={cn('tilt relative', className)}>
      <span className="tilt-glow" aria-hidden="true" />
      {children}
    </div>
  );
}
