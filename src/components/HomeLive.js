'use client';

import Link from 'next/link';
import { ArrowRight, Film } from 'lucide-react';
import { LiveCounters, useSummary } from '@/components/LiveStats';
import { AmbassadorBoard, Podium, ReelBoard, UpdatedAt, useLeaderboard } from '@/components/Leaderboards';
import Reveal from '@/components/fx/Reveal';
import { PRIZE_LADDER, inr } from '@/lib/challenge';

export function HomeCounters() {
  const summary = useSummary();
  return <LiveCounters summary={summary} />;
}

export function HomeLeaderboards() {
  const { data, loading } = useLeaderboard();
  const ambassadors = data?.ambassadors || [];
  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        <Reveal>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-[18px] font-bold text-light-text">Top Impact Ambassadors</h3>
            <Link href="/leaderboard" className="inline-flex items-center gap-1 text-[13px] font-semibold text-primary hover:gap-2 transition-all">
              Full board <ArrowRight size={14} />
            </Link>
          </div>
          {ambassadors.length > 0 && (
            <div className="card mb-3 px-4 pb-0 pt-8"><Podium rows={ambassadors} /></div>
          )}
          <AmbassadorBoard rows={ambassadors} loading={loading} from={ambassadors.length > 0 ? 3 : 0} limit={6} />
        </Reveal>
        <Reveal delay={120} className="flex flex-col">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-[18px] font-bold text-light-text">Most-loved reels</h3>
            <Link href="/leaderboard?tab=reels" className="inline-flex items-center gap-1 text-[13px] font-semibold text-primary hover:gap-2 transition-all">
              Full board <ArrowRight size={14} />
            </Link>
          </div>
          <ReelBoard rows={data?.reels} loading={loading} limit={5} />
          {/* Grows to line up with the taller ambassador column */}
          <Link href="/best-reel" className="group mt-3 flex flex-1 items-center gap-4 rounded-xl bg-primary-dark p-5 text-white transition duration-300 hover:-translate-y-1 hover:shadow-lift">
            <span className="icon-float inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent"><Film size={22} /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-[17px] font-bold">Your reel could be here</span>
              <span className="mt-0.5 block text-[14px] text-white/80">Best Reel 1st prize: <span className="font-bold text-[#FFD23F]">{inr(PRIZE_LADDER.reel[0])}</span></span>
            </span>
            <ArrowRight size={20} className="shrink-0 transition group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </div>
      <div className="mt-3"><UpdatedAt at={data?.builtAt} /></div>
    </div>
  );
}
