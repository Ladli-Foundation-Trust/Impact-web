'use client';

import { useEffect, useState } from 'react';
import { fetchSummary } from '@/api/impact';
import CountUp from '@/components/fx/CountUp';
import { useNow } from '@/components/fx/hooks';
import { cn } from '@/lib/cn';
import { AGE_BAND } from '@/config/content';

// Closing instant: 31 Mar 2027, 11:59:59 pm IST (overridden by the backend).
export const DEFAULT_END = '2027-03-31T23:59:59+05:30';

let cache = { at: 0, promise: null };
const loadSummary = () => {
  if (!cache.promise || Date.now() - cache.at > 60 * 1000) {
    cache = { at: Date.now(), promise: fetchSummary().catch((err) => { cache.promise = null; throw err; }) };
  }
  return cache.promise;
};

export function useSummary() {
  const [summary, setSummary] = useState(null);
  useEffect(() => {
    let alive = true;
    loadSummary().then((s) => alive && setSummary(s)).catch(() => {});
    return () => { alive = false; };
  }, []);
  return summary;
}

// Live age band from the admin settings, with the content.js fallback until
// the summary loads.
export function useAgeBand() {
  const c = useSummary()?.campaign;
  return Number.isInteger(c?.ageMin) && Number.isInteger(c?.ageMax) ? { min: c.ageMin, max: c.ageMax } : AGE_BAND;
}

// One digit block; re-keys on change so the new value ticks in.
function Unit({ value, label, light }) {
  const v = String(value).padStart(2, '0');
  return (
    <div className={cn('min-w-[58px] rounded-xl px-2.5 py-2 text-center sm:min-w-[66px]', light ? 'bg-white/15' : 'bg-primary-dark')}>
      <p className="overflow-hidden text-[26px] font-extrabold leading-none text-white tabular-nums sm:text-[30px]">
        <span key={v} className="inline-block animate-tick">{v}</span>
      </p>
      <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-white/75">{label}</p>
    </div>
  );
}

export function Countdown({ endAt = DEFAULT_END, light = true }) {
  const now = useNow(1000);
  if (now == null) return <div className="h-[66px]" aria-hidden="true" />;
  const ms = Math.max(0, new Date(endAt || DEFAULT_END).getTime() - now);
  if (ms === 0) return <p className="text-[15px] font-semibold text-white">Entries have closed. Winners are announced after verification.</p>;
  const d = Math.floor(ms / 86400000);
  const h = Math.floor((ms % 86400000) / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return (
    <div className="flex gap-1.5 sm:gap-2" role="timer" aria-label={`${d} days ${h} hours ${m} minutes left`}>
      <Unit value={d} label="days" light={light} />
      <Unit value={h} label="hrs" light={light} />
      <Unit value={m} label="min" light={light} />
      <Unit value={s} label="sec" light={light} />
    </div>
  );
}

export function LiveCounters({ summary }) {
  const t = summary?.totals;
  const items = [
    { value: t?.peopleSkilled, label: 'people skilled by ambassadors' },
    { value: t?.ambassadors, label: 'active Impact Ambassadors' },
    { value: t?.certifiedInWindow, label: 'certificates earned in the challenge' },
  ];
  return (
    <dl className="grid gap-3 sm:grid-cols-3">
      {items.map((i) => (
        <div key={i.label} className="card relative overflow-hidden p-5 shadow-lift">
          <span className="absolute right-4 top-4 flex h-2.5 w-2.5" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-success" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-success" />
          </span>
          <dd className="text-[32px] font-extrabold leading-none text-light-text">
            {t ? <CountUp value={i.value || 0} /> : '—'}
          </dd>
          <dt className="mt-2 text-[13px] text-light-text-muted">{i.label}</dt>
        </div>
      ))}
    </dl>
  );
}
