'use client';

// Building blocks for the dashboard's journey sections (reel kit, ambassador
// kit, posters). Each section has an id so message links can jump to it
// (/dashboard?path=reel#judging).

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { copyText } from '@/lib/challenge';
import { cn } from '@/lib/cn';

export function Section({ id, icon: Icon, title, subtitle, children, className }) {
  return (
    <section id={id} className={cn('card scroll-mt-24 p-4 sm:p-6', className)}>
      <div className="mb-4 flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Icon size={19} />
        </span>
        <div>
          <h3 className="text-h3 text-light-text">{title}</h3>
          {subtitle ? <p className="mt-0.5 text-[13px] text-light-text-muted">{subtitle}</p> : null}
        </div>
      </div>
      {children}
    </section>
  );
}

export function CopyButton({ text, label = 'Copy', className }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        if (await copyText(text)) {
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        }
      }}
      className={cn('inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/10 px-3 py-1.5 text-[12px] font-bold text-primary hover:bg-primary/15', className)}
    >
      {done ? <><Check size={13} /> Copied</> : <><Copy size={13} /> {label}</>}
    </button>
  );
}
