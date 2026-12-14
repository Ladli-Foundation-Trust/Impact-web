'use client';

import { useEffect, useMemo, useState } from 'react';
import { Award, CalendarClock, Crown, Film, GraduationCap, Search, Trophy } from 'lucide-react';
import { fetchWinners } from '@/api/public';
import { useLeaderboard } from '@/components/Leaderboards';
import Reveal from '@/components/fx/Reveal';
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/cn';

const TRACKS = {
  ambassador: { label: 'Impact Ambassador', Icon: Crown, tone: 'bg-primary text-white' },
  hero: { label: 'Impact Hero', Icon: Trophy, tone: 'bg-amber text-white' },
  reel: { label: 'Best Reel', Icon: Film, tone: 'bg-accent text-white' },
  teacher: { label: 'Teach for Impact', Icon: GraduationCap, tone: 'bg-amber text-white' },
};
const ORDER = ['ambassador', 'teacher', 'reel', 'hero'];

function Winners({ winners }) {
  const groups = ORDER.map((k) => [k, winners.filter((w) => w.track === k)]).filter(([, list]) => list.length);
  return (
    <div className="space-y-10">
      {groups.map(([key, list]) => {
        const t = TRACKS[key] || TRACKS.ambassador;
        return (
          <div key={key}>
            <h2 className="flex items-center gap-2 text-[20px] font-bold text-light-text">
              <span className={cn('inline-flex h-8 w-8 items-center justify-center rounded-lg', t.tone)}><t.Icon size={16} /></span>
              {t.label}
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((w, i) => (
                <Reveal key={`${w.name}-${i}`} delay={i * 60} variant="scale">
                  <div className={cn('h-full rounded-xl p-5', i < 3 && key !== 'hero' ? 'shimmer-border' : 'card')}>
                    <p className="text-[12px] font-semibold uppercase tracking-wide text-light-text-muted">{w.prize}</p>
                    <p className="mt-1 text-[19px] font-extrabold text-light-text">{w.name}</p>
                    <p className="text-[13px] text-light-text-muted">{[w.institution, w.state].filter(Boolean).join(' · ') || ' '}</p>
                    {w.amount ? (
                      <p className="mt-3 text-[20px] font-extrabold text-light-text">
                        {typeof w.amount === 'number' ? `₹${w.amount.toLocaleString('en-IN')}` : w.amount}
                      </p>
                    ) : null}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ImpactWall({ wall, loading }) {
  const [q, setQ] = useState('');
  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return wall;
    return wall.filter((w) => [w.name, w.state, w.institution].filter(Boolean).join(' ').toLowerCase().includes(term));
  }, [wall, q]);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Impact Wall</p>
          <h2 className="h-section mt-1">Every ambassador who reached a level</h2>
          <p className="mt-2 text-[14px] text-light-text-muted">Skill 10 people to put your name here. {wall.length ? `${formatNumber(wall.length)} names so far.` : ''}</p>
        </div>
        <label className="relative block sm:w-72">
          <span className="sr-only">Search the Impact Wall</span>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-light-text-muted" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, college or state"
            className="w-full rounded-full border border-light-border py-2.5 pl-9 pr-4 text-[14px] outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </label>
      </div>

      {loading ? (
        <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-4" aria-hidden="true">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-16 animate-pulse rounded-xl bg-light-surface" />)}
        </div>
      ) : wall.length === 0 ? (
        <div className="card mt-6 p-10 text-center">
          <Award size={28} className="mx-auto text-primary" />
          <p className="mt-3 text-[16px] font-bold text-light-text">The wall is waiting for its first name</p>
          <p className="mt-1 text-[14px] text-light-text-muted">Get certified, become an Impact Ambassador, and skill 10 people to be the first.</p>
        </div>
      ) : list.length === 0 ? (
        <p className="mt-6 text-[14px] text-light-text-muted">No one matches &ldquo;{q}&rdquo;.</p>
      ) : (
        <ul className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((w, i) => (
            <li key={`${w.name}-${i}`} className="card card-hover flex items-center gap-3 p-3 animate-pop" style={{ animationDelay: `${Math.min(i, 20) * 30}ms` }}>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[13px] font-extrabold text-primary">
                {String(w.name || '?').split(/\s+/).map((p) => p[0]).join('').slice(0, 2).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-semibold text-light-text">{w.name}</span>
                <span className="block truncate text-[11px] text-light-text-muted">{[w.level, w.institution || w.state].filter(Boolean).join(' · ')}</span>
              </span>
              <span className="text-[14px] font-extrabold text-light-text">{formatNumber(w.count)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function HallOfFame() {
  const [state, setState] = useState({ loading: true, data: null });
  const board = useLeaderboard();

  useEffect(() => {
    let alive = true;
    fetchWinners()
      .then((data) => alive && setState({ loading: false, data }))
      .catch(() => alive && setState({ loading: false, data: null }));
    return () => { alive = false; };
  }, []);

  const published = Boolean(state.data?.published && state.data?.winners?.length);

  return (
    <div className="space-y-16">
      {state.loading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-light-surface" aria-hidden="true" />
      ) : published ? (
        <Winners winners={state.data.winners} />
      ) : (
        <Reveal className="relative isolate overflow-hidden rounded-2xl bg-primary-dark px-6 py-12 text-center text-white">
          <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
            <div className="aurora-blob -left-16 -top-16 h-64 w-64 animate-blob bg-primary" />
            <div className="aurora-blob -bottom-20 -right-10 h-64 w-64 animate-blob bg-accent" style={{ animationDelay: '-7s' }} />
          </div>
          <CalendarClock size={30} className="mx-auto text-amber" />
          <p className="mt-3 text-[26px] font-extrabold sm:text-[32px]">Winners announced after verification</p>
          <p className="mt-2 text-[15px] text-white/85">Counts close on 28 Feb 2027, and every top entry is verified before results.</p>
        </Reveal>
      )}
      <ImpactWall wall={board.data?.wall || []} loading={board.loading} />
    </div>
  );
}
