'use client';

import { TIMELINE } from '@/config/content';
import { useNow } from '@/components/fx/hooks';
import Reveal from '@/components/fx/Reveal';
import { cn } from '@/lib/cn';

// Real dates for the "today" marker, from content.TIMELINE (`at`). Steps
// without a fixed date never get the marker.
const DATES = TIMELINE.map((t) => (t.at ? new Date(`${t.at}T00:00:00+05:30`).getTime() : Infinity));

export default function Timeline() {
  const now = useNow(60 * 60 * 1000);
  // Index of the last milestone already reached.
  const reached = now == null ? -1 : DATES.reduce((acc, d, i) => (now >= d ? i : acc), -1);
  return (
    <ol className="relative grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {TIMELINE.map((t, i) => {
        const past = i < reached;
        const today = i === reached;
        return (
          <Reveal as="li" key={t.date} delay={i * 80} className={cn(
            'card relative p-4 transition',
            t.strong && 'border-primary',
            today && 'border-accent shadow-glow-pink',
            past && 'opacity-60',
          )}>
            {today && (
              <span className="chip absolute -top-3 left-4 bg-accent text-white">
                <span className="relative flex h-1.5 w-1.5"><span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-white" /><span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" /></span>
                We&apos;re here
              </span>
            )}
            <p className={cn('text-[17px] font-extrabold', t.strong ? 'text-primary' : 'text-light-text')}>{t.date}</p>
            <p className="mt-1 text-[13px] leading-snug text-light-text-muted">{t.label}</p>
          </Reveal>
        );
      })}
    </ol>
  );
}
