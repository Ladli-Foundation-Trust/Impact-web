'use client';

import { useEffect, useState } from 'react';
import { Award, Download, Loader2, PartyPopper, Trophy } from 'lucide-react';
import { fetchMyWinnings } from '@/api/impact';
import { BADGE_SIZES, drawBadge } from '@/lib/badge';
import { OFFICIAL } from '@/config/site';

// ── Shareable level badges ────────────────────────────────────────────────

export function BadgesSection({ levels, count, name }) {
  const [busy, setBusy] = useState(null);
  const reached = levels.map((l, i) => ({ ...l, i })).filter((l) => count >= l.min);

  const download = async (level, size) => {
    setBusy(`${level.key}-${size}`);
    try {
      const url = await drawBadge({ size, name, level: level.name, levelIndex: level.i, count });
      const a = document.createElement('a');
      a.href = url;
      a.download = `impact-badge-${level.key}-${size}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="card p-5">
      <p className="flex items-center gap-2 text-[16px] font-bold text-light-text"><Award size={18} className="text-amber" /> Share your level badge</p>
      {reached.length === 0 ? (
        <p className="mt-2 text-[14px] text-light-text-muted">
          Your first level badge unlocks at {levels[0]?.min}+ verified registrations ({levels[0]?.name}). Share it on Instagram and LinkedIn.
        </p>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {reached.map((l) => (
            <li key={l.key} className="flex items-center gap-3 rounded-lg bg-light-surface p-3">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber text-[16px] font-extrabold text-primary-dark">{l.i + 1}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-bold text-light-text">{l.name}</p>
                <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                  {Object.entries(BADGE_SIZES).map(([size, s]) => (
                    <button
                      key={size}
                      type="button"
                      disabled={Boolean(busy)}
                      onClick={() => download(l, size)}
                      className="inline-flex items-center gap-1 text-[12px] font-semibold text-primary disabled:opacity-50"
                    >
                      {busy === `${l.key}-${size}` ? <Loader2 size={12} className="animate-spin" /> : <Download size={12} />} {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-[12px] text-light-text-muted">Images sized for Instagram and LinkedIn, on your current count. The PDF badge is in My Rewards above.</p>
    </div>
  );
}

// Certificates, letters and the badge PDF: see components/rewards/MyRewards.js
// ("My Rewards", shared with the Teach for Impact dashboard).

// ── Winners ───────────────────────────────────────────────────────────────

const STATUS = {
  pending: 'Being verified',
  verified: 'Verified',
  paid: 'Paid',
};

export function WinningsSection() {
  const [data, setData] = useState(null);
  useEffect(() => {
    fetchMyWinnings().then(setData).catch(() => {});
  }, []);

  if (!data?.published || !data.items.length) return null;

  return (
    <div className="space-y-4">
      {data.items.map((item) => (
        <div key={item.id} className="rounded-xl border-2 border-amber bg-amber-dim p-5 md:p-6">
          <div className="flex flex-wrap items-start gap-4">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-amber text-white"><Trophy size={24} /></span>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-wide text-primary-dark">
                <PartyPopper size={16} /> You won · {item.trackLabel}
              </p>
              <p className="mt-1 text-[22px] font-extrabold text-light-text">{item.prize}</p>
              {item.amount > 0 && <p className="text-[18px] font-bold text-light-text">₹{item.amount.toLocaleString('en-IN')}</p>}
              <p className="mt-2 text-[14px] font-semibold text-light-text">
                {item.status === 'paid' ? 'Your prize has been paid.' : 'Our team will contact you about your prize.'}
              </p>
              <p className="mt-1 text-[13px] text-light-text-muted">Status: {STATUS[item.status] || STATUS.pending}</p>
            </div>
          </div>
          <p className="mt-4 text-[12px] text-light-text-muted">
            We contact winners only from {OFFICIAL.email}. Never share an OTP or PIN with anyone.
          </p>
        </div>
      ))}
    </div>
  );
}
