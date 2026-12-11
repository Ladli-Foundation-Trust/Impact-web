'use client';

import { useEffect, useState } from 'react';
import { Zap } from 'lucide-react';
import { useLeaderboard } from '@/components/Leaderboards';
import { useReducedMotion } from '@/components/fx/hooks';
import { timeAgo } from '@/lib/format';

// "Riya S. from Delhi just skilled someone · 5 min ago", cycling through
// the latest events. Falls back to a nudge when there are none yet.
export default function ActivityTicker() {
  const { data } = useLeaderboard();
  const reduced = useReducedMotion();
  const events = (data?.recent || []).slice(0, 12);
  const [i, setI] = useState(0);

  useEffect(() => {
    if (events.length < 2 || reduced) return undefined;
    const t = setInterval(() => setI((x) => (x + 1) % events.length), 3800);
    return () => clearInterval(t);
  }, [events.length, reduced]);

  const e = events[i % Math.max(events.length, 1)];
  const where = e ? e.institution || e.state : null;

  return (
    <div className="card flex items-center gap-3 px-4 py-3 shadow-lift" role="status" aria-live="polite">
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent-dark">
        <span className="absolute inset-0 animate-pulse-ring rounded-full bg-accent/30" aria-hidden="true" />
        <Zap size={17} />
      </span>
      <p key={e ? `${e.name}-${e.at}` : 'empty'} className="min-w-0 flex-1 animate-tick truncate text-[14px] text-light-text">
        {e ? (
          <>
            <span className="font-bold">{e.name}</span>
            {where ? <> from <span className="font-semibold">{where}</span></> : null} just skilled someone
            <span className="text-light-text-muted"> · {timeAgo(e.at)}</span>
          </>
        ) : (
          <>Ambassadors are getting started. <span className="font-semibold">Skill one friend and your name shows here.</span></>
        )}
      </p>
    </div>
  );
}
