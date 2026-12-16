'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import { lookupStanding } from '@/api/impact';
import { formatNumber, timeAgo } from '@/lib/format';

// Leaderboard page: type your email or referral code to see how many people
// you have skilled and where you stand. Shows only your public name.
export default function MyStanding() {
  const [q, setQ] = useState('');
  const [state, setState] = useState({ loading: false, result: null, error: '' });

  const onSubmit = async (e) => {
    e.preventDefault();
    const value = q.trim();
    if (!value) {
      setState({ loading: false, result: null, error: 'Enter your email or referral code.' });
      return;
    }
    setState({ loading: true, result: null, error: '' });
    try {
      setState({ loading: false, result: await lookupStanding(value), error: '' });
    } catch (err) {
      const error = err?.status === 429
        ? 'Too many searches. Please try again in a few minutes.'
        : 'Couldn’t check right now. Please try again.';
      setState({ loading: false, result: null, error });
    }
  };

  const r = state.result;
  const board = r?.track === 'teacher' ? 'teachers' : 'Impact Ambassadors';

  return (
    <div className="card p-5">
      <p className="eyebrow flex items-center gap-1.5"><Search size={14} /> Find your standing</p>
      <form onSubmit={onSubmit} noValidate className="mt-3 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="standing-q" className="sr-only">Email or referral code</label>
        <input
          id="standing-q"
          type="text"
          autoComplete="email"
          placeholder="Your email or referral code"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="w-full rounded-[10px] border border-light-border px-3 py-3 text-[15px] outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        <button type="submit" className="btn-primary shrink-0" disabled={state.loading}>
          {state.loading ? 'Checking…' : 'Check'}
        </button>
      </form>

      <div aria-live="polite">
        {state.error && <p role="alert" className="mt-3 text-[14px] text-danger">{state.error}</p>}
        {r && !r.found && (
          <p className="mt-3 text-[14px] text-light-text-muted">
            We couldn’t find anyone with that email or referral code. Check it and try again.
          </p>
        )}
        {r?.found && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-light-surface p-4">
              <p className="text-[13px] text-light-text-muted">{r.name} · people skilled</p>
              <p className="mt-1 text-[28px] font-extrabold text-primary">{formatNumber(r.peopleSkilled)}</p>
              {r.level && <p className="text-[13px] font-semibold text-light-text">{r.level}</p>}
            </div>
            <div className="rounded-xl bg-light-surface p-4">
              <p className="text-[13px] text-light-text-muted">Current standing</p>
              {r.rank ? (
                <>
                  <p className="mt-1 text-[28px] font-extrabold text-light-text">#{formatNumber(r.rank)}</p>
                  <p className="text-[13px] text-light-text-muted">of {formatNumber(r.totalRanked)} {board}</p>
                </>
              ) : (
                <p className="mt-1 text-[14px] text-light-text-muted">
                  Not ranked yet. You get a rank once someone you invited earns their certificate.
                </p>
              )}
            </div>
            {r.rankUpdatedAt && (
              <p className="text-[12px] text-light-text-muted sm:col-span-2">
                Provisional · rank updated {timeAgo(r.rankUpdatedAt)}. Final counts are set after verification.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
