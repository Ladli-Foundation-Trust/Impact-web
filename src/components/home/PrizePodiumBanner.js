import { ArrowRight, Trophy } from 'lucide-react';
import { SPECIAL_REWARD, inr, prizeGroups } from '@/lib/challenge';
import { registerUrl } from '@/config/site';
import { cn } from '@/lib/cn';

// Home cash-rewards banner: pitch + CTA on the left, animated podium on the
// right. Moved here from LmsWeb's guest home banner (2026-12-15). All motion
// is pure CSS in globals.css (.sfa-ch-*, .sfa-pod-*, .sfa-prize-*), so it is a
// server component and renders with first paint.
//
// The podium is the top 3 of the top-10 cash prizes (SPECIAL_REWARD): the
// highest verified counts among participants with 10,000+, separately for
// Impact Ambassador and Teach for Impact.

// Centre (place 1) is tallest and carries the pop/glow/sparkle animation.
const PODIUM = {
  1: { col: 'w-[124px] sm:w-[150px]', bar: 'h-[96px] sm:h-[116px]', amt: 'text-[24px] sm:text-[30px]' },
  2: { col: 'w-[88px] sm:w-[104px]', bar: 'h-[66px] sm:h-[80px]', amt: 'text-[17px] sm:text-[21px]' },
  3: { col: 'w-[88px] sm:w-[104px]', bar: 'h-[46px] sm:h-[56px]', amt: 'text-[17px] sm:text-[21px]' },
};

function PodiumStep({ place, amount, tone, note, label }) {
  const p = PODIUM[place];
  const gold = place === 1;
  return (
    <span className={cn('relative flex flex-col items-center', p.col)}>
      {gold ? <span className="sfa-pod-rays" aria-hidden /> : null}
      <span className={cn('sfa-pod-in relative flex flex-col items-center', `sfa-pod-in-${place}`)}>
        <span className={cn('sfa-pod-medal', `sfa-pod-medal-${tone}`, gold ? 'h-10 w-10 text-[16px]' : 'h-8 w-8 text-[13px]')}>
          {gold ? <Trophy size={18} aria-hidden /> : <span className="font-black" aria-hidden>{place}</span>}
        </span>
        <span className={cn('mt-2 whitespace-nowrap font-black leading-none', p.amt, gold && 'sfa-prize-amount')}>
          {gold ? <span className="sfa-prize-glow" aria-hidden /> : null}
          <span className={cn('sfa-prize-text', !gold && `sfa-prize-text-${tone}`)}>{amount}</span>
          {gold ? (
            <>
              <span className="sfa-spark sfa-spark-1" aria-hidden>✦</span>
              <span className="sfa-spark sfa-spark-2" aria-hidden>✦</span>
              <span className="sfa-spark sfa-spark-3" aria-hidden>✦</span>
            </>
          ) : null}
        </span>
        <span className="mt-1.5 text-center text-[10px] font-semibold leading-tight text-white/75 sm:text-[11px]">{note}</span>
      </span>
      <span className={cn('sfa-pod-bar mt-3 w-full', `sfa-pod-bar-${tone}`, `sfa-pod-in-${place}`, p.bar)}>
        <span className="px-1 text-center text-[10px] font-extrabold uppercase leading-tight tracking-wide text-white/90 sm:text-[11px]">{label}</span>
      </span>
    </span>
  );
}

export default function PrizePodiumBanner({ className }) {
  const [first, second, third, rest] = prizeGroups();
  return (
    <a
      href={registerUrl()}
      className={cn(
        'sfa-ch-banner group relative flex flex-col gap-7 overflow-hidden rounded-[24px] bg-primary-dark px-5 pb-6 pt-7 text-white sm:px-8 lg:flex-row lg:items-center lg:gap-10 lg:px-10 lg:py-8',
        className,
      )}
    >
      <span className="sfa-ch-dots pointer-events-none absolute inset-0" aria-hidden />
      <span className="sfa-ch-blob pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/25 blur-3xl" aria-hidden />
      <span className="sfa-ch-blob sfa-ch-blob-2 pointer-events-none absolute -bottom-28 -left-20 h-64 w-64 rounded-full bg-amber/15 blur-3xl" aria-hidden />

      {/* Left: pitch + CTA */}
      <span className="relative flex min-w-0 flex-1 flex-col items-start">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 py-1 pl-1 pr-3 text-[11px] font-bold uppercase tracking-[0.14em] text-accent">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white">
            <Trophy size={15} className="sfa-ch-float text-amber" />
          </span>
          <span className="sfa-live-dot" aria-hidden />
          New · Skill for All Challenge
        </span>
        <span className="mt-4 block text-[24px] font-extrabold leading-tight sm:text-[30px]">
          Learn <span className="sfa-mark sfa-mark-1">free</span>. Get <span className="sfa-mark sfa-mark-2">certified</span>.
          <span className="block text-white/80">Make a reel or skill friends.</span>
        </span>
        <span className="mt-2 block text-[14px] text-white/70 sm:text-[15px]">
          Skill 2,000+ people for a guaranteed <span className="sfa-pool font-extrabold">₹10,000</span>. Reach 10,000+
          and the 10 highest counts win up to {inr(SPECIAL_REWARD.prizes[0])}.
        </span>
        <span className="sfa-cta mt-6 hidden items-center gap-1.5 rounded-full bg-gradient-to-r from-accent to-primary px-7 py-3.5 text-[15px] font-bold lg:inline-flex">
          Register free &amp; start <ArrowRight size={17} className="sfa-cta-arrow" />
        </span>
      </span>

      {/* Right: cash rewards podium */}
      <span className="relative flex shrink-0 flex-col items-center">
        <span className="sfa-confetti-wrap" aria-hidden>
          {Array.from({ length: 10 }).map((_, i) => (
            <span key={i} className="sfa-confetti" />
          ))}
        </span>
        <span className="sfa-offer-blink relative rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.18em] text-white">
          💰 Top 10 cash prizes
        </span>
        <span className="relative mt-4 flex items-end justify-center gap-2 sm:gap-3">
          <PodiumStep place={2} amount={inr(second.amount)} tone="silver" note="2nd highest count" label="2nd" />
          <PodiumStep place={1} amount={inr(first.amount)} tone="gold" note="Highest count" label="1st" />
          <PodiumStep place={3} amount={inr(third.amount)} tone="bronze" note="3rd highest count" label="3rd" />
        </span>
        <span className="relative mt-3 text-[14px] font-bold">{rest.label}: {inr(rest.amount)} each</span>
        <span className="relative mt-1 max-w-[340px] text-center text-[11px] text-white/60">
          At 10,000+ registrations. Impact Ambassador and Teach for Impact each have their own top 10.
        </span>
      </span>

      {/* Mobile CTA */}
      <span className="sfa-cta relative inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-accent to-primary px-6 py-3.5 text-[15px] font-bold lg:hidden">
        Register free &amp; start <ArrowRight size={17} className="sfa-cta-arrow" />
      </span>
    </a>
  );
}
