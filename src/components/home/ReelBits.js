'use client';

import { CalendarClock, CheckCircle2 } from 'lucide-react';
import { useSummary } from '@/components/LiveStats';
import { useNow, useInView } from '@/components/fx/hooks';
import { REEL_SCORING } from '@/config/content';
import { formatDate } from '@/lib/format';

const DEFAULT_OPENS = '2026-12-10T00:00:00+05:30';

// "Form opens on <date>" before the date, "Entries are open" after.
export function ReelFormStatus() {
  const summary = useSummary();
  const now = useNow(60 * 1000);
  const opensAt = new Date(summary?.campaign?.reelOpensAt || DEFAULT_OPENS);
  const closesAt = summary?.campaign?.endAt ? new Date(summary.campaign.endAt) : null;
  if (now == null) return <div className="h-[52px]" aria-hidden="true" />;
  const open = now >= opensAt.getTime() && (!closesAt || now <= closesAt.getTime());
  const closed = closesAt && now > closesAt.getTime();
  return (
    <div className="inline-flex items-start gap-3 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-left backdrop-blur">
      {open ? <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-accent" /> : <CalendarClock size={20} className="mt-0.5 shrink-0 text-accent" />}
      <p className="text-[14px] text-white">
        {closed ? (
          <span className="font-bold">Entries have closed. Winners are announced after verification.</span>
        ) : open ? (
          <><span className="font-bold">Entries are open</span> until {formatDate(closesAt || '2027-01-15T23:59:59+05:30')}, 11:59 pm.</>
        ) : (
          <><span className="font-bold">Entry form opens {formatDate(opensAt, { day: 'numeric', month: 'long' })}.</span> Start filming now and post with the hashtags below.</>
        )}
      </p>
    </div>
  );
}

// Jury criteria as bars that grow when scrolled into view (solid colour).
export function ScoreBars() {
  const [ref, inView] = useInView({ threshold: 0.3 });
  return (
    <ul ref={ref} className="space-y-4">
      {REEL_SCORING.map((s, i) => (
        <li key={s.label}>
          <div className="flex items-center justify-between gap-4 text-[14px]">
            <span className="text-light-text">{s.label}</span>
            <span className="font-bold text-light-text">{s.marks}</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-light-surface">
            <div
              className="h-full origin-left rounded-full bg-primary transition-transform duration-1000 ease-out"
              style={{ width: `${(s.marks / 25) * 100}%`, transform: inView ? 'scaleX(1)' : 'scaleX(0)', transitionDelay: `${i * 120}ms` }}
            />
          </div>
        </li>
      ))}
      <li>
        <div className="flex items-center justify-between gap-4 text-[14px]">
          <span className="text-light-text">Engagement (top 50 only)</span>
          <span className="font-bold text-light-text">30</span>
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-light-surface">
          <div
            className="h-full origin-left rounded-full bg-accent transition-transform duration-1000 ease-out"
            style={{ width: '100%', transform: inView ? 'scaleX(1)' : 'scaleX(0)', transitionDelay: '500ms' }}
          />
        </div>
      </li>
    </ul>
  );
}
