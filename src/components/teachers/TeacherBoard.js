'use client';

// Teach for Impact public leaderboard: top teachers by verified students
// (provisional until verification). Teachers who didn't opt in show as
// "Teacher, <city>".

import { useEffect, useState } from 'react';
import { GraduationCap } from 'lucide-react';
import { fetchTeacherLeaderboard } from '@/api/impact';
import { formatNumber, timeAgo } from '@/lib/format';
import { cn } from '@/lib/cn';

export function useTeacherBoard() {
  const [state, setState] = useState({ loading: true, data: null, error: '' });
  useEffect(() => {
    let alive = true;
    const load = () => fetchTeacherLeaderboard()
      .then((data) => alive && setState({ loading: false, data, error: '' }))
      .catch((err) => alive && setState((s) => ({ ...s, loading: false, error: err.message || 'Could not load' })));
    load();
    const t = setInterval(load, 5 * 60 * 1000);
    return () => { alive = false; clearInterval(t); };
  }, []);
  return state;
}

export default function TeacherBoard({ limit, highlightRank }) {
  const { loading, data, error } = useTeacherBoard();
  const rows = (data?.teachers || []).slice(0, limit || undefined);
  const prizeFor = (rank) => data?.prizes?.find((p) => p.rank === rank);

  if (error) return <p className="text-[14px] text-danger">Couldn&apos;t load the teacher leaderboard. Please refresh.</p>;
  return (
    <div className="space-y-3">
      {data?.totals ? (
        <p className="text-[14px] text-light-text-muted">
          <span className="font-bold text-light-text">{formatNumber(data.totals.teachers)}</span> teachers have skilled{' '}
          <span className="font-bold text-light-text">{formatNumber(data.totals.students)}</span> students so far.
        </p>
      ) : null}
      <div className="card overflow-hidden">
        {loading && !data ? <p className="p-5 text-[14px] text-light-text-muted">Loading…</p> : null}
        {data && rows.length === 0 ? (
          <div className="flex items-center gap-3 p-5 text-[14px] text-light-text-muted">
            <GraduationCap size={20} className="text-primary" /> The teacher leaderboard appears once students start earning certificates.
          </div>
        ) : null}
        {rows.length ? (
          <ol className="divide-y divide-light-border">
            {rows.map((r) => {
              const prize = r.rank <= 10 ? prizeFor(r.rank) : null;
              return (
                <li key={`${r.rank}-${r.name}`} className={cn('flex items-center gap-3 px-4 py-3', highlightRank === r.rank && 'bg-primary/5')}>
                  <span className={cn('w-10 text-center text-[15px] font-extrabold', r.rank <= 3 ? 'text-amber' : 'text-primary')}>#{r.rank}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold text-light-text">{r.name}</span>
                    <span className="block truncate text-[12px] text-light-text-muted">{[r.institution, r.city, r.state].filter(Boolean).join(' · ')}</span>
                  </span>
                  <span className="text-right">
                    <span className="block text-[15px] font-bold text-light-text">{formatNumber(r.count)}</span>
                    <span className="block text-[11px] text-light-text-muted">{prize ? `₹${prize.amount.toLocaleString('en-IN')} prize rank` : 'students'}</span>
                  </span>
                </li>
              );
            })}
          </ol>
        ) : null}
      </div>
      <p className="text-[12px] text-light-text-muted">
        Provisional: counts update every few minutes and are verified before results. Each prize rank also needs a minimum number of students.
        {data?.builtAt ? ` Updated ${timeAgo(data.builtAt)}.` : ''}
      </p>
    </div>
  );
}
