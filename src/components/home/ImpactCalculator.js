'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Award, BadgeCheck, Clock, Crown, HeartHandshake, Lock, ScrollText, Star, Trophy } from 'lucide-react';
import { CERTIFICATE_NOTE, CONTACT_NOTE, LEVELS, SPECIAL_REWARD, milestonesOf, prizeLine } from '@/lib/challenge';
import { formatNumber } from '@/lib/format';
import { useSummary, DEFAULT_END } from '@/components/LiveStats';
import { useNow } from '@/components/fx/hooks';
import { registerUrl } from '@/config/site';
import { useAuth } from '@/components/AuthProvider';
import { cn } from '@/lib/cn';

// The slider runs over STEPS positions; each rung sits an equal distance
// apart, so 50 and 10,000 are both easy to reach (a straight 0–12,000 scale
// would squash the first rungs into the left edge).
const STEPS = 1000;
const short = (v) => (v >= 1000 ? `${(v / 1000).toLocaleString('en-IN', { maximumFractionDigits: 1 })}k` : String(v));

function makeScale(mins) {
  const top = Math.round((mins[mins.length - 1] * 1.2) / 100) * 100;
  const anchors = [0, ...mins, top];
  const seg = STEPS / (anchors.length - 1);
  const toN = (pos) => {
    const i = Math.min(anchors.length - 2, Math.floor(pos / seg));
    const raw = anchors[i] + ((pos - i * seg) / seg) * (anchors[i + 1] - anchors[i]);
    const step = raw >= 1000 ? 50 : raw >= 100 ? 10 : 1;
    return Math.min(top, Math.round(raw / step) * step);
  };
  const toPos = (n) => {
    const v = Math.min(Math.max(n, 0), top);
    let i = 0;
    while (i < anchors.length - 2 && v > anchors[i + 1]) i += 1;
    const span = anchors[i + 1] - anchors[i] || 1;
    return (i + (v - anchors[i]) / span) * seg;
  };
  return { toN, toPos, top };
}

// One icon + one unlock animation per tier, bottom (first) to top (last).
const TIER_FX = [
  { Icon: Star, anim: 'unlock-pop' },
  { Icon: BadgeCheck, anim: 'unlock-flip' },
  { Icon: ScrollText, anim: 'unlock-drop' },
  { Icon: Award, anim: 'unlock-spin' },
  { Icon: Trophy, anim: 'unlock-burst', gold: true },
  { Icon: Crown, anim: 'unlock-crown', gold: true },
];

// Short reward line per milestone for the ladder list; the full list of the
// milestone reached is shown above it. Unknown keys fall back to the list.
const SHORT = {
  junior: 'Digital badge, Appreciation Certificate (soft copy)',
  volunteer: 'Digital badge, Volunteering and Impact Certificates (soft copy)',
  leader: '3 documents in soft + hard copy',
  champion: 'Trophy, plus 3 documents in soft + hard copy',
  hero: 'Guaranteed ₹10,000, trophy, plus 3 documents in soft + hard copy',
};
const shortOf = (t) =>
  t.special
    ? `Cash for the top 10: ${prizeLine(t)}`
    : SHORT[t.key] || (t.rewards || [t.reward]).filter(Boolean).join(', ');

// "How many people will you skill?" → the milestone reached and its own
// rewards (never summed across milestones), volunteering hours and the
// weekly pace needed.
export default function ImpactCalculator() {
  const id = useId();
  const summary = useSummary();
  const { isAuthed } = useAuth();
  const now = useNow(60 * 1000);
  const campaign = summary?.campaign || {};
  const levels = campaign.levels?.length ? campaign.levels : LEVELS;
  const special = campaign.specialReward || SPECIAL_REWARD;
  const hoursPer = summary?.campaign?.volunteerHoursPerPerson || 1;
  const [n, setN] = useState(500);

  // Previous value, so tiers unlocked in one jump cascade upwards in turn.
  const prevRef = useRef(n);
  const prev = prevRef.current;
  useEffect(() => {
    prevRef.current = n;
  }, [n]);

  // The five levels, then the 10,000+ top-10 cash prizes as the final rung.
  const tiers = useMemo(
    () => milestonesOf({ levels, specialReward: special }).map((t) => (t.special ? { ...t, prizes: special.prizes } : t)),
    [levels, special],
  );
  const scale = useMemo(() => makeScale(tiers.map((t) => t.min)), [tiers]);
  const quick = tiers.map((t) => t.min);

  // `current`: the level (title) reached; `reached`: the highest milestone
  // reached (the 10,000 rung included); `next`: the next milestone.
  const { current, reached, next } = useMemo(() => {
    let cur = null;
    let top = null;
    let nxt = null;
    for (const t of tiers) {
      if (n >= t.min) {
        top = t;
        if (!t.special) cur = t;
      } else if (!nxt) nxt = t;
    }
    return { current: cur, reached: top, next: nxt };
  }, [n, tiers]);
  const reachedRewards = reached ? (reached.rewards || [reached.reward]).filter(Boolean) : [];

  const endAt = new Date(summary?.campaign?.endAt || DEFAULT_END).getTime();
  const weeksLeft = now ? Math.max(1, Math.ceil((endAt - now) / (7 * 86400000))) : null;
  const perWeek = weeksLeft ? Math.ceil(n / weeksLeft) : null;
  const pct = (v) => (scale.toPos(v) / STEPS) * 100;
  const fresh = tiers.filter((t) => t.min > prev && t.min <= n).map((t) => t.min);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* ── Left: the slider ───────────────────────────────────────── */}
      <div className="card flex flex-col p-5 shadow-lift sm:p-6">
        <label htmlFor={`${id}-r`} className="text-[15px] font-semibold text-light-text">
          How many people will you skill by 31 Mar?
        </label>
        <div className="relative mt-2 flex items-end gap-2">
          <p className="text-[56px] font-extrabold leading-none tracking-[-2px] text-primary tabular-nums" aria-live="polite">{formatNumber(n)}</p>
          <span className="pb-2 text-[16px] font-semibold text-light-text-muted">people</span>
          {current && (
            <span key={current.name} className="levelup-toast absolute -top-2 right-0 inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-[12px] font-bold text-white shadow-primary-cta">
              <Star size={12} fill="currentColor" /> {current.name} unlocked
            </span>
          )}
        </div>

        {/* Custom track; the real <input> sits invisibly on top for drag + keyboard. */}
        <div className="relative mt-9 h-11">
          <input
            id={`${id}-r`}
            type="range"
            min={0}
            max={STEPS}
            step={1}
            value={Math.round(scale.toPos(n))}
            onChange={(e) => setN(scale.toN(Number(e.target.value)))}
            className="impact-range-ghost peer"
            aria-valuetext={`${formatNumber(n)} people${current ? `, ${current.name}` : ''}`}
          />
          <div className="pointer-events-none absolute inset-x-[15px] top-1/2 -translate-y-1/2" aria-hidden="true">
            <div className="relative h-3 rounded-full bg-[#ece4f1]">
              <div className="slider-fill absolute inset-y-0 left-0 rounded-full bg-primary" style={{ width: `${pct(n)}%` }} />
            </div>
            {tiers.map((t, i) => {
              const on = n >= t.min;
              const gold = TIER_FX[i]?.gold;
              return (
                <span
                  key={t.min}
                  className={cn(
                    'slider-node absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2',
                    on ? (gold ? 'is-on border-white bg-amber' : 'is-on border-white bg-primary') : 'border-[#d9cce3] bg-white',
                  )}
                  style={{ left: `${pct(t.min)}%` }}
                />
              );
            })}
            {/* Thumb + value bubble */}
            <div className="slider-thumb absolute top-1/2" style={{ left: `${pct(n)}%` }}>
              <span className="absolute bottom-[26px] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-primary-dark px-2.5 py-1 text-[12px] font-bold text-white shadow-lift">
                {formatNumber(n)}
                <span className="absolute left-1/2 top-full -translate-x-1/2 border-x-[5px] border-t-[5px] border-x-transparent border-t-primary-dark" />
              </span>
              <span className="thumb-halo absolute left-1/2 top-1/2 h-[30px] w-[30px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/25" />
              <span className="absolute left-1/2 top-1/2 h-[30px] w-[30px] -translate-x-1/2 -translate-y-1/2 thumb-core rounded-full border-[6px] border-primary bg-white shadow-[0_4px_14px_rgba(129,50,135,0.4)]" />
            </div>
          </div>
        </div>
        <div className="relative mx-[15px] h-5" aria-hidden="true">
          {tiers.map((t, i) => (
            <span
              key={t.min}
              className={cn(
                'absolute -translate-x-1/2 text-[10px] font-bold transition-colors',
                n >= t.min ? (TIER_FX[i]?.gold ? 'text-amber' : 'text-primary') : 'text-light-text-muted',
              )}
              style={{ left: `${pct(t.min)}%` }}
            >
              {short(t.min)}+
            </span>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {quick.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setN(q)}
              className={cn(
                'rounded-full border px-3 py-1.5 text-[13px] font-semibold transition active:scale-95',
                n === q ? 'border-primary bg-primary text-white shadow-primary-cta' : 'border-light-border text-light-text hover:-translate-y-0.5 hover:border-primary/40',
              )}
            >
              {formatNumber(q)}+
            </button>
          ))}
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-light-surface p-3">
            <dt className="flex items-center gap-1.5 text-[12px] font-semibold text-light-text-muted"><HeartHandshake size={14} /> Volunteering</dt>
            <dd className="mt-1 text-[24px] font-extrabold text-light-text tabular-nums">{formatNumber(n * hoursPer)} <span className="text-[13px] font-semibold text-light-text-muted">hours</span></dd>
          </div>
          <div className="rounded-xl bg-light-surface p-3">
            <dt className="flex items-center gap-1.5 text-[12px] font-semibold text-light-text-muted"><Clock size={14} /> Your pace</dt>
            <dd className="mt-1 text-[24px] font-extrabold text-light-text tabular-nums">
              {perWeek == null ? '—' : formatNumber(perWeek)} <span className="text-[13px] font-semibold text-light-text-muted">a week</span>
            </dd>
          </div>
        </dl>
        {weeksLeft && n > 0 && (
          <p className="mt-3 text-[13px] text-light-text-muted">
            That&apos;s about {formatNumber(perWeek)} {perWeek === 1 ? 'person' : 'people'} a week for the {weeksLeft} weeks left. Sharing your link with one class of 40 can get you there fast.
          </p>
        )}

        {/* The milestone reached and its own rewards (not added to others) */}
        {reached && (
          <div key={reached.key || reached.min} className={cn('relative mt-4 animate-pop rounded-xl border p-4', reached.special || reached.cash > 0 ? 'border-amber/50 bg-amber-dim' : 'border-primary/20 bg-primary/5')}>
            <p className="text-[11px] font-bold uppercase tracking-wide text-light-text-muted">
              At {formatNumber(reached.min)}+: {reached.name}
            </p>
            <ul className="mt-2 space-y-1">
              {reachedRewards.map((r) => (
                <li key={r} className="flex gap-1.5 text-[13px] leading-snug text-light-text">
                  <BadgeCheck size={14} className="mt-0.5 shrink-0 text-primary" /> <span>{r}</span>
                </li>
              ))}
            </ul>
            {!reached.special && <p className="mt-2 text-[12px] text-light-text-muted">{CERTIFICATE_NOTE}</p>}
            {!reached.special && (reached.physical ? reached.physical.length > 0 : reached.min >= 500) && (
              <p className="mt-2 text-[12px] text-light-text-muted">{CONTACT_NOTE}</p>
            )}
          </div>
        )}

        {/* Below the first milestone: show what it brings, so the card is never empty */}
        {!reached && next && (
          <div className="relative mt-4 animate-pop rounded-xl border border-primary/20 bg-primary/5 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide text-light-text-muted">
              Your first reward, at {formatNumber(next.min)}+: {next.name}
            </p>
            <ul className="mt-2 space-y-1">
              {(next.rewards || [next.reward]).filter(Boolean).map((r) => (
                <li key={r} className="flex gap-1.5 text-[13px] leading-snug text-light-text">
                  <Lock size={14} className="mt-0.5 shrink-0 text-primary" /> <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-auto pt-4">
          {isAuthed ? (
            <Link href="/dashboard" className="btn-primary w-full">Start with my code</Link>
          ) : (
            <a href={registerUrl()} className="btn-primary w-full">Start: register free</a>
          )}
        </div>
      </div>

      {/* ── Right: the ladder, unlocking bottom → top ─────────────── */}
      <div className="card relative flex flex-col overflow-hidden p-5 shadow-lift sm:p-6">
        <div className="dot-grid-dark absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="relative">
          <p className="text-[13px] font-semibold uppercase tracking-wider text-light-text-muted">You&apos;d become</p>
          <p key={current?.name || 'none'} className="mt-1 animate-pop text-[28px] font-extrabold text-light-text sm:text-[32px]">
            {current ? current.name : 'An Impact Ambassador'}
          </p>
          <p className="text-[14px] text-light-text-muted">
            {next
              ? `${formatNumber(next.min - n)} more to ${next.name} (${formatNumber(next.min)}+)`
              : 'Every milestone reached. You are in the race for the top 10 cash prizes: the highest verified counts win.'}
          </p>
        </div>

        <ol className="relative mt-4 flex flex-1 flex-col-reverse gap-2.5">
          {tiers.map((t, i) => {
            const on = n >= t.min;
            const fx = TIER_FX[i] || TIER_FX[0];
            const below = i === 0 ? 0 : tiers[i - 1].min;
            // Rail segment from this rung down to the one below it.
            const seg = i === 0 ? 0 : Math.max(0, Math.min(1, (n - below) / (t.min - below)));
            const isCurrent = on && (i === tiers.length - 1 || n < tiers[i + 1].min);
            const isNext = !on && (i === 0 || n >= below);
            const delay = Math.max(0, fresh.indexOf(t.min)) * 110;
            return (
              <li
                key={t.key || t.min}
                className={cn('tier relative flex flex-1 items-start gap-3 rounded-xl border p-3', on ? 'is-on' : '', on ? (fx.gold ? 'border-amber/50' : 'border-primary/30') : 'border-light-border', fx.gold && 'tier-gold')}
                style={{ '--tier-delay': `${delay}ms` }}
              >
                {i > 0 && (
                  <span className="absolute left-[28px] top-[28px] w-[3px] -translate-x-1/2 overflow-hidden rounded-full bg-light-border" style={{ bottom: '-38px' }} aria-hidden="true">
                    <span className={cn('absolute inset-x-0 bottom-0 rounded-full transition-[height] duration-500 ease-out', fx.gold ? 'bg-amber' : 'bg-primary')} style={{ height: `${seg * 100}%` }} />
                  </span>
                )}
                <span
                  className={cn(
                    'relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                    on ? cn(fx.anim, fx.gold ? 'bg-amber text-white' : 'bg-primary text-white') : 'bg-light-surface text-light-text-muted ring-1 ring-light-border',
                    isCurrent && 'tier-current',
                  )}
                >
                  {on ? <fx.Icon size={16} /> : <Lock size={13} />}
                </span>
                <span className="relative z-10 min-w-0 flex-1 text-[13px] leading-snug">
                  <span className="flex items-center gap-2">
                    <span className={cn('font-bold', on ? 'text-light-text' : 'text-light-text-muted')}>{t.name} · {formatNumber(t.min)}+</span>
                    {isCurrent && <span className="tier-tag rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">You&apos;re here</span>}
                  </span>
                  <span className={cn('block', on ? 'text-light-text-muted' : 'text-light-text-muted/70')}>{shortOf(t)}</span>
                  {isNext && (
                    <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-light-border">
                      <span className="block h-full rounded-full bg-primary/70 transition-[width] duration-500" style={{ width: `${(Math.max(0, n - below) / (t.min - below)) * 100}%` }} />
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
