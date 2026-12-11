'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { LiveCounters, useSummary } from '@/components/LiveStats';
import { AmbassadorBoard, Podium, ReelBoard, UpdatedAt, useLeaderboard } from '@/components/Leaderboards';
import Reveal from '@/components/fx/Reveal';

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
        <Reveal delay={120}>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-[18px] font-bold text-light-text">Most-loved reels</h3>
            <Link href="/leaderboard?tab=reels" className="inline-flex items-center gap-1 text-[13px] font-semibold text-primary hover:gap-2 transition-all">
              Full board <ArrowRight size={14} />
            </Link>
          </div>
          <ReelBoard rows={data?.reels} loading={loading} limit={5} />
        </Reveal>
      </div>
      <div className="mt-3"><UpdatedAt at={data?.builtAt} /></div>
    </div>
  );
}
