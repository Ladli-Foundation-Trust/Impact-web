'use client';

import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import Typewriter from '@/components/fx/Typewriter';
import { BrandTag } from '@/components/fx/Highlight';
import { Countdown, useAgeBand, useSummary } from '@/components/LiveStats';
import { useAuth } from '@/components/AuthProvider';
import { ageRange } from '@/config/content';
import { PRIZE_LADDER, SPECIAL_REWARD, inr } from '@/lib/challenge';
import { registerUrl } from '@/config/site';

const PHRASES = ['Tum seekho.', 'Doston ko sikhao.', 'Rewards jeeto.'];

// Each milestone's own reward (never summed across milestones).
const PRIZES = [
  ['₹10,000', 'guaranteed at 2,000+ people skilled'],
  [inr(SPECIAL_REWARD.prizes[0]), '1st prize at 10,000+, with cash for the top 10'],
  [inr(PRIZE_LADDER.reel[0]), 'Best Reel, 1st prize'],
];

const CTA =
  'inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-[16px] font-extrabold text-primary-dark shadow-[0_10px_30px_rgba(0,0,0,0.2)] transition hover:scale-[1.02] active:scale-[0.98]';

export default function Hero() {
  const summary = useSummary();
  const band = useAgeBand();
  const { isAuthed } = useAuth();
  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#813287] via-[#6A2A72] to-[#501C58] text-white">
      <div className="pointer-events-none absolute -right-40 -top-40 -z-10 h-[600px] w-[600px] rounded-full bg-accent/10 blur-3xl" aria-hidden="true" />

      <div className="hl-play container-x grid gap-8 pb-20 pt-8 md:pt-12 lg:gap-12 lg:grid-cols-[1.3fr_1fr] lg:items-center">
        <div>
          <p className="line-up inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-[12px] font-bold uppercase tracking-[1.2px] text-white/90 ring-1 ring-white/20">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-accent" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            Skill for All Challenge · Live now
          </p>

          <h1 className="mt-6 text-[38px] font-extrabold leading-[1.15] tracking-[-1.4px] sm:text-[50px] lg:text-[56px]">
            <span className="line-up block" style={{ '--d': '80ms' }}>
              <span className="text-[#FFD23F]">Free</span> <BrandTag /> course.
            </span>
            <span className="line-up block min-h-[1.15em] text-[#FF7AA2]" style={{ '--d': '180ms' }}>
              <Typewriter phrases={PHRASES} />
            </span>
          </h1>

          <p className="line-up mt-6 max-w-lg text-[16px] leading-relaxed text-white/80 sm:text-[17px]" style={{ '--d': '280ms' }}>
            Earn your certificate, then skill your friends or make the best reel. Ages {ageRange(band)}. Badges, certificates,
            medals, trophies and <span className="font-bold text-white">guaranteed cash</span> as you reach each milestone.
          </p>

          <div className="line-up mt-8 flex flex-wrap items-center gap-x-6 gap-y-4" style={{ '--d': '380ms' }}>
            {isAuthed ? (
              <Link href="/dashboard" className={CTA}>Open my Impact dashboard <ArrowRight size={17} /></Link>
            ) : (
              <a href={registerUrl()} className={CTA}>Register free <ArrowRight size={17} /></a>
            )}
            <a href="#calculator" className="text-[16px] font-bold text-white underline underline-offset-4 hover:text-white/80">
              What can I win?
            </a>
          </div>
        </div>

        <div className="line-up rounded-[22px] border border-white/15 bg-white/10 p-6 backdrop-blur-md" style={{ '--d': '250ms' }}>
          <p className="text-[12px] font-semibold uppercase tracking-wider text-white/70">Time left to qualify</p>
          <div className="mt-3"><Countdown endAt={summary?.campaign?.endAt} /></div>
          <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-5 text-[14px]">
            {PRIZES.map(([amt, line]) => (
              <li key={line} className="flex items-center gap-3">
                <CheckCircle2 size={17} className="shrink-0 text-accent" />
                <span><span className="font-bold text-white">{amt}</span> <span className="text-white/75">{line}</span></span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Wave into the next section */}
      <svg className="absolute bottom-[-1px] left-0 w-full text-white" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true" style={{ height: 48 }}>
        <path fill="currentColor" d="M0,32 C240,64 480,0 720,24 C960,48 1200,8 1440,28 L1440,60 L0,60 Z" />
      </svg>
    </section>
  );
}
