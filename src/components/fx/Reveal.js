'use client';

import { useInView } from '@/components/fx/hooks';
import { cn } from '@/lib/cn';

// Fades/slides children in when scrolled into view. `delay` (ms) staggers
// siblings. Reduced motion: shown immediately (see globals.css).
export default function Reveal({ as: Tag = 'div', delay = 0, variant = 'up', className, children, ...rest }) {
  const [ref, inView] = useInView({ threshold: 0.01, rootMargin: '0px' });
  return (
    <Tag
      ref={ref}
      data-variant={variant}
      className={cn('reveal', inView && 'is-visible', className)}
      style={{ '--reveal-delay': `${delay}ms` }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
