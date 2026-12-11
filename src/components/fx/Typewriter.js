'use client';

import { useEffect, useState } from 'react';
import { useReducedMotion } from '@/components/fx/hooks';

// Types each phrase, pauses, deletes, moves on. Reserves the width of the
// longest phrase so the layout never jumps. Reduced motion: rotates whole
// phrases without typing.
export default function Typewriter({ phrases, className, typeMs = 70, holdMs = 1800 }) {
  const reduced = useReducedMotion();
  const [i, setI] = useState(0);
  const [len, setLen] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const phrase = phrases[i % phrases.length];

  useEffect(() => {
    if (reduced) {
      const t = setTimeout(() => setI((x) => x + 1), holdMs + 800);
      return () => clearTimeout(t);
    }
    let t;
    if (!deleting && len < phrase.length) t = setTimeout(() => setLen(len + 1), typeMs);
    else if (!deleting) t = setTimeout(() => setDeleting(true), holdMs);
    else if (len > 0) t = setTimeout(() => setLen(len - 1), typeMs / 2);
    else {
      setDeleting(false);
      setI((x) => x + 1);
    }
    return () => clearTimeout(t);
  }, [len, deleting, phrase, reduced, typeMs, holdMs]);

  const longest = phrases.reduce((a, b) => (b.length > a.length ? b : a), '');
  return (
    <span className={className} style={{ display: 'inline-grid' }} aria-label={phrases.join(' ')}>
      <span aria-hidden="true" style={{ gridArea: '1/1', visibility: 'hidden' }}>{longest}</span>
      <span aria-hidden="true" style={{ gridArea: '1/1' }}>
        {reduced ? phrase : phrase.slice(0, len)}
        {!reduced && <span className="ml-0.5 inline-block w-[3px] animate-caret bg-current align-[-0.1em]" style={{ height: '0.9em' }} />}
      </span>
    </span>
  );
}
