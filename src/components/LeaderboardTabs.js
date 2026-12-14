'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import {
  AmbassadorBoard, Podium, ReelBoard, UpdatedAt, WeeklyBoard, useLeaderboard,
} from '@/components/Leaderboards';
import TeacherBoard from '@/components/teachers/TeacherBoard';
import { cn } from '@/lib/cn';

const TABS = [
  { key: 'ambassadors', label: 'Impact Ambassadors' },
  { key: 'reels', label: 'Reels' },
  { key: 'teachers', label: 'Teachers' },
  { key: 'week', label: 'This week' },
];

export default function LeaderboardTabs() {
  const params = useSearchParams();
  const router = useRouter();
  const tab = TABS.some((t) => t.key === params.get('tab')) ? params.get('tab') : 'ambassadors';
  const { data, loading, error } = useLeaderboard();
  const ambassadors = data?.ambassadors || [];

  return (
    <div>
      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div role="tablist" aria-label="Leaderboards" className="inline-flex rounded-full bg-light-surface p-1">
          {TABS.map((t) => (
            <button
              key={t.key}
              role="tab"
              type="button"
              aria-selected={tab === t.key}
              onClick={() => router.replace(`/leaderboard${t.key === 'ambassadors' ? '' : `?tab=${t.key}`}`, { scroll: false })}
              className={cn(
                'whitespace-nowrap rounded-full px-4 py-2 text-[14px] font-semibold transition',
                tab === t.key ? 'bg-white text-primary shadow-sm' : 'text-light-text-muted hover:text-light-text',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div key={tab} className="mt-6 animate-pop space-y-4" role="tabpanel">
        {error && <p className="text-[14px] text-danger">Couldn&apos;t load the leaderboard. Please refresh.</p>}
        {tab === 'ambassadors' && (
          <>
            {ambassadors.length > 0 && <div className="card px-4 pb-0 pt-8"><Podium rows={ambassadors} /></div>}
            <AmbassadorBoard rows={ambassadors} loading={loading} from={ambassadors.length > 0 ? 3 : 0} />
          </>
        )}
        {tab === 'reels' && <ReelBoard rows={data?.reels} loading={loading} />}
        {tab === 'week' && <WeeklyBoard week={data?.week} loading={loading} />}
        {tab === 'teachers' && <TeacherBoard limit={100} />}
        {tab !== 'teachers' && <UpdatedAt at={data?.builtAt} />}
      </div>
    </div>
  );
}
