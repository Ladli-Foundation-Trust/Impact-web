'use client';

import { Award, BadgeCheck, CheckCircle2, Crown, Home, Lock, ScrollText, ShieldCheck, Star, Trophy } from 'lucide-react';
import { PRIZES, TRUST, TRUST_STATS } from '@/config/content';
import { CERTIFICATE_NOTE, CONTACT_NOTE, LEVELS, SPECIAL_REWARD, inr, prizeGroups } from '@/lib/challenge';
import Reveal from '@/components/fx/Reveal';
import CountUp from '@/components/fx/CountUp';
import { useInView } from '@/components/fx/hooks';
import { highlight } from '@/components/fx/Highlight';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';

// `highlight`: part of the title to mark with the highlighter pen;
// `highlightTone`: 'yellow' (default) or 'pink'; `wide`: let the intro use the
// full row instead of wrapping early.
export function SectionHeading({ eyebrow, title, intro, center = false, wide = false, className, highlight: part, highlightTone = 'yellow' }) {
  return (
    <Reveal className={cn(wide ? 'max-w-none' : 'max-w-2xl', center && 'mx-auto text-center', className)}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className="h-section mt-2">{highlight(title, part, { tone: highlightTone })}</h2>
      {intro && <p className="mt-3 text-[15px] leading-relaxed text-light-text-muted sm:text-[16px]">{intro}</p>}
    </Reveal>
  );
}

// One icon + one unlock animation per level (same set as the calculator).
const LEVEL_FX = [
  { Icon: Star, anim: 'unlock-pop' },
  { Icon: BadgeCheck, anim: 'unlock-flip' },
  { Icon: ScrollText, anim: 'unlock-drop' },
  { Icon: Award, anim: 'unlock-spin' },
  { Icon: Trophy, anim: 'unlock-burst', gold: true },
];

// Reward text → label + copy kind ('soft' | 'hard' = soft + hard copy |
// 'home' = a physical item such as a trophy). Reward strings end in
// "(soft copy)" or "(soft copy + hard copy)" (lib/challenge LEVELS).
function parseReward(text, level) {
  const s = String(text);
  const m = s.match(/\s*\((soft copy(?:\s*\+\s*hard copy)?)\)\s*$/i);
  if (m) return { label: s.slice(0, m.index), copy: /hard/i.test(m[1]) ? 'hard' : 'soft' };
  return { label: s, copy: (level.physical || []).includes(s)};
}

const rewardsOf = (level) => {
  if (Array.isArray(level.rewards) && level.rewards.length) return level.rewards;
  return level.reward ? [level.reward] : [];
};

const COPY_TAG = {
  soft: { text: 'Soft copy', className: 'bg-primary/10 text-primary' },
  hard: { text: 'Soft + hard copy', className: 'bg-amber-dim text-light-text' },
};

function CopyTag({ copy }) {
  const tag = COPY_TAG[copy];
  if (!tag) return null;
  return (
    <span className={cn('inline-block whitespace-nowrap rounded-full px-1.5 py-px align-middle text-[10px] font-bold uppercase tracking-wide', tag.className)}>
      {tag.text}
    </span>
  );
}

// One milestone's own rewards (never summed with other milestones). The
// guaranteed cash (Impact Hero) is pulled out into its own highlight.
function RewardList({ level, on }) {
  const items = rewardsOf(level).filter((r) => !/₹/.test(r)).map((r) => parseReward(r, level));
  return (
    <>
      {level.cash > 0 && (
        <div className="mt-3 rounded-lg border border-amber/50 bg-amber-dim px-3 py-2">
          <span className="text-[10px] font-bold uppercase tracking-wide text-amber">Guaranteed</span>
          <p className="text-[22px] font-extrabold leading-tight text-light-text">{inr(level.cash)}</p>
          <p className="text-[12px] font-medium text-light-text-muted">cash prize</p>
        </div>
      )}
      <ul className="mt-3 space-y-1.5">
        {items.map(({ label, copy }) => (
          <li key={label} className="flex gap-1.5 text-[13px] leading-snug text-light-text-muted">
            <CheckCircle2 size={14} className={cn('mt-0.5 shrink-0', on ? 'text-primary' : 'text-light-text-muted')} />
            <span>{label} <CopyTag copy={copy} /></span>
          </li>
        ))}
      </ul>
    </>
  );
}

// 10,000+: the top-10 cash prizes by verified count (never shown as
// guaranteed).
function SpecialRewardCard({ special, count, preview, unit }) {
  const reached = preview || count >= special.min;
  return (
    <Reveal variant="scale" className="relative isolate overflow-hidden rounded-2xl bg-primary-dark p-5 text-white shadow-lift sm:p-7">
      <div className="dot-grid pointer-events-none absolute inset-0 -z-10 opacity-30" aria-hidden="true" />
      <div className="aurora-blob pointer-events-none -right-16 -top-16 -z-10 h-56 w-56 bg-accent/40" aria-hidden="true" />
      <div className="grid gap-4 lg:grid-cols-[0.8fr_2fr] lg:items-stretch lg:gap-5">
        <div className="flex flex-col justify-center">
          <span className={cn('inline-flex h-11 w-11 items-center justify-center rounded-full', reached ? 'bg-amber text-white' : 'bg-white/10 text-white/70')}>
            {reached ? <Crown size={20} /> : <Lock size={16} />}
          </span>
          <p className="mt-3 text-[11px] font-bold uppercase tracking-wide text-white/70">{special.name || 'Special Cash Rewards'}</p>
          <p className="mt-1 text-[40px] font-extrabold leading-none text-[#FFD23F]">{formatNumber(special.min)}+</p>
          <p className="text-[12px] font-medium text-white/70">{unit}</p>
          {!preview && !reached && (
            <p className="mt-3 text-[12px] font-semibold text-white/85">
              {formatNumber(count)} / {formatNumber(special.min)}+ · {formatNumber(special.min - count)} to go
            </p>
          )}
          {!preview && reached && (
            <p className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-[#FFD23F]"><BadgeCheck size={14} /> Reached</p>
          )}
        </div>

        <div className="rounded-xl bg-white p-4 text-light-text sm:p-5">
          <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
            <Trophy size={13} /> Top 10 · highest counts win
          </span>
          <ul className="mt-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
            {prizeGroups(special).map((g, i) => (
              <li key={g.label} className={cn('rounded-lg p-3', i === 0 ? 'bg-amber-dim' : 'bg-light-surface')}>
                <p className="text-[12px] font-bold text-light-text-muted">{g.label}</p>
                <p className="mt-1 text-[22px] font-extrabold leading-none sm:text-[24px]">{inr(g.amount)}</p>
                {g.each && <p className="mt-1 text-[12px] text-light-text-muted">each</p>}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[13px] leading-snug text-light-text-muted">
            Everyone with {formatNumber(special.min)}+ verified registrations is ranked by count. Impact Ambassador and Teach for
            Impact each have their own top 10.
          </p>
        </div>
      </div>
    </Reveal>
  );
}

// Reward ladder (Impact Ambassador and Teach for Impact share it) as a
// staircase that unlocks from the bottom up, then the 10,000 special cash
// rewards card. Desktop: five rising steps, each step's pillar fills upward,
// then the level's badge plays its own unlock animation; the 10,000 card sits
// under the staircase. Mobile: a vertical ladder with level 1 at the bottom
// and the 10,000 card on top. Without `count` (marketing pages) every level
// unlocks in turn when scrolled into view; with `count` (dashboard) only
// reached levels unlock and the next one shows how close you are.
// `levels` may come from the backend (campaign.levels) or milestonesOf();
// a `special` entry in it is moved to the 10,000 card. `special`: the
// backend's campaign.specialReward, or false to hide the card. `header`: a
// SectionHeading; on desktop it fills the empty corner above steps 1 and 2
// (its own grid row, so it can never overlap them), on mobile it sits on top.
export function LevelLadder({ levels: allLevels = LEVELS, count = null, special, unit = 'people skilled', header }) {
  const [ref, inView] = useInView({ threshold: 0.2 });
  const preview = count == null;
  const levels = allLevels.filter((l) => !l.special);
  const fromList = allLevels.find((l) => l.special);
  const sp = special === false ? null : { ...SPECIAL_REWARD, ...(fromList ? { min: fromList.min } : {}), ...(special || {}) };
  const last = levels.length - 1;

  const state = levels.map((level, i) => {
    const below = i === 0 ? 0 : levels[i - 1].min;
    const reached = preview || count >= level.min;
    const isNext = !preview && !reached && count >= below;
    return {
      reached,
      isNext,
      frac: reached ? 1 : isNext ? Math.max(0, count - below) / (level.min - below) : 0,
      isCurrent: !preview && reached && (i === last || count < levels[i + 1].min),
    };
  });
  const reachedCount = state.filter((s) => s.reached).length;
  const nextFrac = state.find((s) => s.isNext)?.frac || 0;
  const railPct = reachedCount === 0 ? 0 : Math.min(100, ((reachedCount - 1 + (reachedCount <= last ? nextFrac : 0)) / last) * 100);

  return (
    <div ref={ref} className="flex flex-col gap-6">
    {header && <div className="lg:hidden">{header}</div>}
    <div className="relative order-2 lg:order-1">
      {/* Mobile rail, filling from the bottom */}
      <div className="absolute bottom-8 left-[22px] top-8 w-[3px] -translate-x-1/2 overflow-hidden rounded-full bg-light-border lg:hidden" aria-hidden="true">
        <div className="absolute inset-x-0 bottom-0 rounded-full bg-primary transition-[height] duration-[1800ms] ease-out" style={{ height: inView ? `${railPct}%` : 0 }} />
      </div>

      <div className="lg:grid lg:grid-cols-5 lg:grid-rows-[1fr_auto] lg:items-end lg:gap-x-3">
      {header && <div className="hidden self-start pb-6 pr-6 lg:col-span-2 lg:col-start-1 lg:row-start-1 lg:block">{header}</div>}
      <ol className="relative flex flex-col-reverse gap-4 lg:contents">
        {levels.map((level, i) => {
          const s = state[i];
          const on = inView && s.reached;
          const fx = LEVEL_FX[i] || LEVEL_FX[0];
          const delay = preview ? 200 + i * 320 : 150 + i * 200;
          return (
            <li
              key={level.key || level.name}
              className={cn('relative flex gap-4 lg:flex-col lg:gap-0', i < 2 ? 'lg:row-start-2' : 'lg:row-span-2 lg:row-start-1')}
              style={{ '--tier-delay': `${delay}ms` }}
            >
              <span
                className={cn(
                  'relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full ring-4 ring-white transition-colors duration-500 lg:-mb-5 lg:ml-4',
                  on ? cn(fx.anim, fx.gold ? 'bg-amber text-white' : 'bg-primary text-white') : 'bg-light-surface text-light-text-muted',
                  on && s.isCurrent && 'tier-current',
                )}
              >
                {on ? <fx.Icon size={20} /> : <Lock size={16} />}
              </span>

              <div
                className={cn(
                  'tier card card-hover relative flex-1 p-4 shadow-card lg:rounded-b-none lg:border-b-0 lg:pt-8 lg:hover:translate-y-0',
                  on && 'is-on',
                  fx.gold && 'tier-gold',
                  on && (fx.gold ? 'border-amber/50' : 'border-primary/30'),
                )}
              >
                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-light-text-muted">Level {i + 1}</span>
                    {on && s.isCurrent && (
                      <span className="tier-tag rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">You&apos;re here</span>
                    )}
                    {on && !preview && !s.isCurrent && <BadgeCheck size={18} className="text-primary" aria-label="Reached" />}
                  </div>
                  <p className={cn('mt-1 text-[30px] font-extrabold leading-none transition-colors duration-500', on ? (fx.gold ? 'text-amber' : 'text-primary') : 'text-light-text-muted')}>
                    {formatNumber(level.min)}+
                  </p>
                  <p className="text-[12px] font-medium text-light-text-muted">{unit}</p>
                  <p className={cn('mt-3 text-[15px] font-bold', on ? 'text-light-text' : 'text-light-text-muted')}>{level.name}</p>
                  <RewardList level={level} on={on} />
                  {s.isNext && (
                    <p className="mt-3 text-[12px] font-semibold text-primary">
                      {formatNumber(count)} / {formatNumber(level.min)}+ · {formatNumber(level.min - count)} to go
                    </p>
                  )}
                </div>
              </div>

              {/* Desktop step the card stands on: taller for each level, fills from the bottom */}
              <div className="relative hidden overflow-hidden bg-primary/5 lg:block" style={{ height: 14 + i * 18 }} aria-hidden="true">
                <div
                  className={cn('ladder-pillar absolute inset-0 origin-bottom', fx.gold ? 'bg-amber' : 'bg-primary')}
                  style={{ transform: `scaleY(${inView ? s.frac : 0})` }}
                />
              </div>
            </li>
          );
        })}
      </ol>
      </div>
      {/* Floor the steps stand on */}
      <div className="hidden h-[3px] rounded-full bg-light-border lg:block" aria-hidden="true" />
    </div>
    {sp && (
      <div className="order-1 lg:order-2">
        <SpecialRewardCard special={sp} count={count} preview={preview} unit={unit} />
      </div>
    )}
    <p className="order-3 flex items-start gap-2 text-[13px] leading-relaxed text-light-text-muted">
      <Home size={15} className="mt-0.5 shrink-0 text-primary" />
      <span>
        Digital badges download as soon as you reach a milestone. {CERTIFICATE_NOTE} {CONTACT_NOTE}
      </span>
    </p>
    </div>
  );
}

const cashNumber = (cash) => Number(String(cash).replace(/[^\d]/g, '')) || 0;

// Prize cards for one ranked track (Best Reel): ranks 1–3 as cards (rank 1 gets a slow gold
// shimmer), ranks 4–10 as a compact list under them.
function TrackPrizes({ track, compact, showTrack }) {
  const rows = PRIZES.filter((p) => p.track === track);
  const top = rows.filter((p) => p.rank <= 3);
  const rest = rows.filter((p) => p.rank > 3);
  const total = rows.reduce((sum, p) => sum + cashNumber(p.cash), 0);
  return (
    <div>
      {showTrack && (
        <p className="mb-3 text-[16px] font-bold text-light-text">
          {track} <span className="font-semibold text-light-text-muted">· ₹{total.toLocaleString('en-IN')} in all</span>
        </p>
      )}
      <div className={cn('grid gap-3 sm:grid-cols-2', !compact && 'lg:grid-cols-3')}>
        {top.map((p, i) => (
          <Reveal key={`${p.track}-${p.prize}`} delay={i * 70} variant="scale">
            <div className={cn('h-full rounded-xl p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lift', p.rank === 1 ? 'shimmer-border' : 'card')}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[12px] font-semibold uppercase tracking-wide text-light-text-muted">{p.track}</p>
                  <p className="mt-1 text-[15px] font-bold text-light-text">{p.prize}</p>
                </div>
                <span className={cn('inline-flex h-11 w-11 items-center justify-center rounded-full', p.rank === 1 ? 'icon-float bg-amber text-white' : 'bg-primary/10 text-primary')} aria-hidden="true">
                  {p.rank === 1 ? <Trophy size={20} /> : <Star size={18} />}
                </span>
              </div>
              <p className="mt-2 text-[30px] font-extrabold leading-none text-light-text">
                <CountUp value={cashNumber(p.cash)} prefix="₹" />
              </p>
              {p.also ? <p className="mt-3 text-[13px] leading-snug text-light-text-muted">{p.also}</p> : null}
            </div>
          </Reveal>
        ))}
      </div>
      {rest.length > 0 && (
        <Reveal className="mt-3">
          <ol className="card grid grid-cols-1 gap-2 p-3 sm:grid-cols-2 lg:grid-cols-7">
            {rest.map((p) => (
              <li key={`${p.track}-${p.prize}`} className="flex items-center justify-between gap-3 rounded-lg bg-light-surface px-3 py-2 text-[14px] sm:last:col-span-2 lg:flex-col lg:gap-0.5 lg:last:col-span-1">
                <span className="text-light-text-muted">{p.prize}</span>
                <span className="font-bold text-light-text">{p.cash}</span>
              </li>
            ))}
          </ol>
        </Reveal>
      )}
    </div>
  );
}

// Best Reel prizes. Impact Ambassador and Teach for Impact: see LevelLadder.
export function PrizeCards({ track, compact = false }) {
  if (track) return <TrackPrizes track={track} compact={compact} />;
  return <TrackPrizes track="Best Reel" compact={compact} showTrack />;
}

// Compact table version (used where space is tight).
export function PrizeTable({ track }) {
  const rows = track ? PRIZES.filter((p) => p.track === track) : PRIZES;
  return (
    <div className="card overflow-hidden">
      <table className="w-full text-left text-[14px]">
        <thead className="bg-light-surface text-[12px] uppercase tracking-wide text-light-text-muted">
          <tr>
            {!track && <th className="px-4 py-3 font-semibold">Track</th>}
            <th className="px-4 py-3 font-semibold">Prize</th>
            <th className="px-4 py-3 text-right font-semibold">Cash</th>
            <th className="hidden px-4 py-3 font-semibold md:table-cell">Also gets</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={`${p.track}-${p.prize}`} className="border-t border-light-border align-top transition hover:bg-light-surface/60">
              {!track && <td className="px-4 py-3 font-medium text-light-text-muted">{p.track}</td>}
              <td className="px-4 py-3 font-semibold text-light-text">
                {p.prize}
                <span className="mt-1 block text-[12px] font-normal text-light-text-muted md:hidden">{p.also}</span>
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right font-bold text-light-text">{p.cash}</td>
              <td className="hidden px-4 py-3 text-light-text-muted md:table-cell">{p.also}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TrustStrip() {
  return (
    <Reveal className="card grid gap-5 p-5 md:grid-cols-[1.2fr_1fr] md:p-6">
      <div>
        <p className="eyebrow">Why people trust us</p>
        <p className="mt-2 text-[20px] font-bold leading-snug text-light-text">
          Ladli Foundation Trust has run free skilling programmes for over a decade.
        </p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {TRUST.map((t) => (
            <li key={t} className="chip bg-light-surface text-light-text">
              <ShieldCheck size={14} className="text-primary" /> {t}
            </li>
          ))}
        </ul>
      </div>
      <dl className="grid grid-cols-3 gap-2 self-center sm:gap-3">
        {TRUST_STATS.map((s) => (
          <div key={s.label} className="rounded-lg bg-light-surface p-3 text-center">
            <dt className="sr-only">{s.label}</dt>
            <dd className="text-[20px] font-extrabold text-primary sm:text-[22px]">{s.value}</dd>
            <dd className="text-[11px] leading-tight text-light-text-muted">{s.label}</dd>
          </div>
        ))}
      </dl>
    </Reveal>
  );
}

export function SafetyNote({ className }) {
  return (
    <p className={cn('flex items-start gap-2 rounded-lg bg-amber-dim px-4 py-3 text-[13px] font-medium text-light-text', className)}>
      <Award size={16} className="mt-0.5 shrink-0 text-amber" />
      The course is 100% free. We never ask for money, OTPs or bank details, and neither will a genuine Impact Ambassador.
    </p>
  );
}
