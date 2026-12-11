'use client';

import { useEffect, useState } from 'react';
import { Crown, Medal, Trophy } from 'lucide-react';
import { fetchLeaderboard } from '@/api/impact';
import { formatNumber, timeAgo } from '@/lib/format';
import { cn } from '@/lib/cn';
import { useSummary } from '@/components/LiveStats';
import { HERO_THRESHOLD } from '@/config/content';

// One request shared by every section on a page (cached for a minute).
let cache = { at: 0, promise: null };
const loadLeaderboard = () => {
  if (!cache.promise || Date.now() - cache.at > 60 * 1000) {
    cache = { at: Date.now(), promise: fetchLeaderboard().catch((err) => { cache.promise = null; throw err; }) };
  }
  return cache.promise;
};

export function useLeaderboard() {
  const [state, setState] = useState({ loading: true, data: null, error: null });
  useEffect(() => {
    let alive = true;
    loadLeaderboard()
      .then((data) => alive && setState({ loading: false, data, error: null }))
      .catch((error) => alive && setState({ loading: false, data: null, error }));
    return () => { alive = false; };
  }, []);
  return state;
}

const RankBadge = ({ rank }) => (
  <span
    className={cn(
      'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] font-bold',
      rank === 1 ? 'bg-amber text-white' : rank <= 3 ? 'bg-amber-dim text-light-text' : 'bg-light-surface text-light-text-muted',
    )}
  >
    {rank}
  </span>
);

function EmptyRow({ children }) {
  return <li className="px-4 py-8 text-center text-[14px] text-light-text-muted">{children}</li>;
}

function SkeletonRows({ n = 5 }) {
  return Array.from({ length: n }).map((_, i) => (
    <li key={i} className="flex items-center gap-3 px-4 py-3.5" aria-hidden="true">
      <span className="h-8 w-8 animate-pulse rounded-full bg-light-surface" />
      <span className="flex-1 space-y-1.5">
        <span className="block h-3 w-1/2 animate-pulse rounded bg-light-surface" />
        <span className="block h-2.5 w-1/3 animate-pulse rounded bg-light-surface" />
      </span>
      <span className="h-5 w-10 animate-pulse rounded bg-light-surface" />
    </li>
  ));
}

const initials = (name) => String(name || '?').split(/\s+/).map((p) => p[0]).join('').slice(0, 2).toUpperCase();

// Top 3 on a podium: 2 · 1 · 3, bars rise in when shown.
export function Podium({ rows, unit = 'skilled' }) {
  const top = (rows || []).slice(0, 3);
  if (top.length === 0) return null;
  const order = [top[1], top[0], top[2]];
  const heights = ['h-24', 'h-32', 'h-20'];
  const tones = ['bg-primary/70', 'bg-primary', 'bg-primary/50'];
  return (
    <div className="grid grid-cols-3 items-end gap-2 sm:gap-4" aria-label="Top three">
      {order.map((p, i) => (
        <div key={i} className="flex min-w-0 flex-col items-center text-center">
          {p ? (
            <>
              <div className="relative">
                {p.rank === 1 && <Crown size={22} className="absolute -top-6 left-1/2 -translate-x-1/2 text-amber" aria-hidden="true" />}
                <span
                  className={cn(
                    'flex items-center justify-center rounded-full font-extrabold text-white ring-4 ring-white animate-pop',
                    p.rank === 1 ? 'h-16 w-16 bg-amber text-[20px]' : 'h-12 w-12 bg-primary-dark text-[15px]',
                  )}
                  style={{ animationDelay: `${300 + i * 120}ms` }}
                >
                  {initials(p.name)}
                </span>
              </div>
              <p className="mt-2 w-full truncate text-[13px] font-bold text-light-text sm:text-[15px]">{p.name}</p>
              <p className="w-full truncate text-[11px] text-light-text-muted">{p.institution || p.state || ' '}</p>
              <p className="mt-1 text-[16px] font-extrabold text-light-text">{formatNumber(p.count)} <span className="text-[11px] font-medium text-light-text-muted">{unit}</span></p>
            </>
          ) : (
            <p className="text-[12px] text-light-text-muted">Spot open</p>
          )}
          <div
            className={cn('mt-2 flex w-full origin-bottom items-start justify-center rounded-t-lg pt-2 text-[22px] font-extrabold text-white animate-rise', heights[i], tones[i])}
            style={{ animationDelay: `${i * 120}ms` }}
          >
            {p ? p.rank : ''}
          </div>
        </div>
      ))}
    </div>
  );
}

export function AmbassadorBoard({ rows, loading, limit, from = 0 }) {
  const list = (rows || []).slice(from, limit || undefined);
  return (
    <ul className="card divide-y divide-light-border overflow-hidden">
      {loading && <SkeletonRows />}
      {!loading && list.length === 0 && (
        <EmptyRow>{from > 0 ? 'Ranks 4–10 are still open. One person skilled puts you on the board.' : 'No one is on the board yet. Get certified and skill your first friend to be the first name here.'}</EmptyRow>
      )}
      {list.map((a) => (
        <li key={`${a.rank}-${a.name}`} className="flex items-center gap-3 px-4 py-3 transition hover:bg-light-surface/60">
          <RankBadge rank={a.rank} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold text-light-text">{a.name}</p>
            <p className="truncate text-[12px] text-light-text-muted">
              {[a.institution, a.state].filter(Boolean).join(' · ') || '—'}
            </p>
          </div>
          {a.level && (
            <span className="chip hidden bg-primary/10 text-primary sm:inline-flex">{a.level}</span>
          )}
          <div className="text-right">
            <p className="text-[17px] font-extrabold text-light-text">{formatNumber(a.count)}</p>
            <p className="text-[11px] text-light-text-muted">skilled</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ReelBoard({ rows, loading, limit }) {
  const list = (rows || []).slice(0, limit || undefined);
  return (
    <ul className="card divide-y divide-light-border overflow-hidden">
      {loading && <SkeletonRows />}
      {!loading && list.length === 0 && (
        <EmptyRow>The most-engaged reels appear here once entries come in and the team adds engagement counts.</EmptyRow>
      )}
      {list.map((r) => (
        <li key={r.rank} className="flex items-center gap-3 px-4 py-3">
          <RankBadge rank={r.rank} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold text-light-text">{r.name}</p>
            <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-[12px] font-semibold text-primary">
              Watch on {r.platform === 'youtube' ? 'YouTube' : 'Instagram'}
            </a>
          </div>
          <div className="text-right">
            <p className="text-[17px] font-extrabold text-light-text">{formatNumber(r.engagement)}</p>
            <p className="text-[11px] text-light-text-muted">shares, saves, comments</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function WeeklyBoard({ week, loading }) {
  const winner = week?.ambassadorOfTheWeek;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="card relative overflow-hidden p-5">
        <div className="dot-grid-dark absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="relative">
          <p className="eyebrow flex items-center gap-1.5"><Crown size={14} /> Ambassador of the Week</p>
          {winner ? (
            <>
              <p className="mt-3 text-[24px] font-extrabold text-light-text">{winner.name}</p>
              <p className="text-[13px] text-light-text-muted">{[winner.institution, winner.state].filter(Boolean).join(' · ')}</p>
              <p className="mt-3 text-[14px] font-semibold text-primary">{formatNumber(winner.count)} people skilled last week</p>
            </>
          ) : (
            <p className="mt-3 text-[14px] text-light-text-muted">
              {loading ? 'Loading…' : 'Announced every Monday from 14 Dec. This week’s race is on the right.'}
            </p>
          )}
        </div>
      </div>
      <div className="card p-5">
        <p className="eyebrow flex items-center gap-1.5"><Medal size={14} /> This week so far</p>
        {week?.thisWeek?.length ? (
          <ol className="mt-3 space-y-2">
            {week.thisWeek.map((w) => (
              <li key={w.rank} className="flex items-center justify-between text-[14px]">
                <span className="font-semibold text-light-text">{w.rank}. {w.name}</span>
                <span className="font-bold text-light-text">{formatNumber(w.count)}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-3 text-[14px] text-light-text-muted">{loading ? 'Loading…' : 'No one has skilled anyone this week yet. Be the first!'}</p>
        )}
      </div>
    </div>
  );
}

export function HeroRace({ heroes }) {
  const campaign = useSummary()?.campaign;
  const total = campaign?.heroCount || 20;
  const threshold = campaign?.heroThreshold || HERO_THRESHOLD;
  const list = heroes || [];
  return (
    <div className="card p-5">
      <p className="eyebrow flex items-center gap-1.5"><Trophy size={14} /> Impact Hero race · first {total} to skill {formatNumber(threshold)} win ₹2,100</p>
      <div className="mt-4 grid grid-cols-10 gap-1.5" aria-label={`${list.length} of ${total} Impact Hero spots taken`}>
        {Array.from({ length: total }).map((_, i) => (
          <span
            key={i}
            title={list[i] ? list[i].name : 'Open'}
            className={cn('h-3 rounded-full', list[i] ? 'bg-amber' : 'bg-light-surface')}
          />
        ))}
      </div>
      {list.length > 0 && (
        <ol className="mt-4 grid gap-2 sm:grid-cols-2">
          {list.map((h) => (
            <li key={h.position} className="flex items-center gap-2 text-[14px]">
              <RankBadge rank={h.position} />
              <span className="font-semibold text-light-text">{h.name}</span>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-3 text-[12px] text-light-text-muted">{total - list.length} of {total} Impact Hero spots still open.</p>
    </div>
  );
}

export function UpdatedAt({ at }) {
  if (!at) return null;
  return (
    <p className="text-[12px] text-light-text-muted">
      Provisional · updated {timeAgo(at)}. Final counts are set after verification (16–22 Jan).
    </p>
  );
}
