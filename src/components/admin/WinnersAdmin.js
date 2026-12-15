'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Download, Plus, Trash2 } from 'lucide-react';
import {
  adminCashSuggestions, adminCreateWinner, adminDeleteWinner, adminDownloadCsv, adminListWinners, adminUpdateWinner,
} from '@/api/impact';
import { useAuth } from '@/components/AuthProvider';
import AdminPage, { Busy, Loading, Msg, inputCls } from '@/components/admin/AdminPage';
import { cn } from '@/lib/cn';
import { LEVELS, PRIZE_LADDER, SPECIAL_REWARD, inr, num } from '@/lib/challenge';

const TRACKS = [
  { v: 'ambassador', l: 'Impact Ambassador' },
  { v: 'reel', l: 'Best Reel' },
  { v: 'teacher', l: 'Teach for Impact' },
];
const ORDINAL = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];
// Prize labels match the backend's cash suggestions (impactWinners
// CASH_PRIZE), so a winner added by hand is still recognised as added.
const milestoneCash = () => [
  [`Impact Hero · Guaranteed ${inr(LEVELS.find((l) => l.key === 'hero')?.cash || 10000)}`, LEVELS.find((l) => l.key === 'hero')?.cash || 10000],
  [`10,000 registrations · Guaranteed ${inr(SPECIAL_REWARD.guaranteed)}`, SPECIAL_REWARD.guaranteed],
  [`${inr(SPECIAL_REWARD.competition)} Cash Prize Competition winner`, SPECIAL_REWARD.competition],
];
// Presets (amounts can be edited). Impact Ambassador and Teach for Impact:
// milestone cash only. Best Reel: ranks 1–10.
const PRESETS = {
  ambassador: milestoneCash(),
  reel: PRIZE_LADDER.reel.map((amt, i) => [ORDINAL[i], amt]),
  teacher: milestoneCash(),
};

const GROUP_INFO = {
  hero: 'Everyone at Impact Hero or above. Guaranteed.',
  special: 'Everyone at 10,000 or above. Guaranteed.',
  competition: 'Only the 10,000+ qualifier with the highest verified count (ties: who reached it first). Not guaranteed.',
};

// Milestone cash for Impact Ambassador or Teach for Impact: who qualifies
// for each prize, from the latest standings (provisional). Verify first, then
// add each winner.
function CashSuggestions({ track, isAdmin, onAdded }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(null);
  const load = useCallback(() => {
    adminCashSuggestions(track).then((d) => { setData(d); setError(''); }).catch((e) => setError(e.message));
  }, [track]);
  useEffect(() => { load(); }, [load]);

  const add = async (group, person) => {
    setBusy(`${group.key}-${person.userId}`);
    setError('');
    try {
      await adminCreateWinner({ track, prize: group.prize, amount: group.amount, userId: person.userId });
      load();
      onAdded();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(null);
    }
  };

  const label = TRACKS.find((t) => t.v === track)?.l;
  return (
    <details className="card p-4" open>
      <summary className="cursor-pointer text-[15px] font-bold text-light-text">{label}: milestone cash prizes</summary>
      <p className="mt-1 text-[13px] text-light-text-muted">
        From the latest standings (provisional). Do the verification calls first
        (<Link href={`/admin/verification?track=${track}`} className="font-semibold text-primary underline">Verification</Link>), then add each winner.
      </p>
      {error ? <p className="mt-2 text-[13px] text-danger">{error}</p> : null}
      {!data ? (error ? null : <Loading />) : (
        <div className="mt-3 space-y-4">
          {data.groups.map((g) => (
            <div key={g.key} className="rounded-lg border border-light-border">
              <div className="flex flex-wrap items-baseline justify-between gap-2 bg-light-surface px-3 py-2">
                <p className="text-[14px] font-bold text-light-text">{g.prize} <span className="font-semibold text-primary">· {inr(g.amount)}</span></p>
                <p className="text-[12px] text-light-text-muted">From {num(g.min)} · {GROUP_INFO[g.key] || (g.guaranteed ? 'Guaranteed.' : 'Not guaranteed.')}</p>
              </div>
              {g.people.length === 0 ? (
                <p className="px-3 py-3 text-[13px] text-light-text-muted">Nobody qualifies yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-left text-[13px]">
                    <tbody>
                      {g.people.map((p) => (
                        <tr key={p.userId} className="border-t border-light-border align-top">
                          <td className="px-3 py-2">
                            <p className="font-semibold text-light-text">{p.name || '—'} <span className="font-normal text-light-text-muted">({p.code})</span></p>
                            <p className="text-light-text-muted">{[p.city, p.phone || p.email].filter(Boolean).join(' · ')} · board #{p.boardRank}</p>
                          </td>
                          <td className="px-3 py-2 text-right font-bold">{num(p.count)}</td>
                          <td className="px-3 py-2 text-right">
                            {p.added ? <span className="text-[12px] font-semibold text-success">Added ✓</span>
                              : isAdmin ? <Busy on={busy === `${g.key}-${p.userId}`} onClick={() => add(g, p)}><Plus size={14} /> Add as winner</Busy> : null}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </details>
  );
}
const STATUSES = ['awaiting_details', 'details_submitted', 'verified', 'paid', 'withdrawn'];
const STATUS_LABEL = {
  awaiting_details: 'Waiting for details',
  details_submitted: 'Details received',
  verified: 'Verified',
  paid: 'Paid',
  withdrawn: 'Withdrawn',
};

export default function WinnersAdmin() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [rows, setRows] = useState(null);
  const [msg, setMsg] = useState({});
  const [busy, setBusy] = useState(null);
  const [form, setForm] = useState({ track: 'ambassador', prize: PRESETS.ambassador[0][0], amount: String(PRESETS.ambassador[0][1]), referralCode: '' });

  const load = useCallback(async () => {
    try {
      const { winners } = await adminListWinners();
      setRows(winners);
    } catch (e) {
      setMsg({ error: e.message });
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const add = async (e) => {
    e.preventDefault();
    setBusy('add');
    setMsg({});
    try {
      await adminCreateWinner({
        track: form.track,
        prize: form.prize,
        amount: Number(form.amount) || 0,
        referralCode: form.referralCode,
      });
      setMsg({ ok: 'Winner added.' });
      setForm((f) => ({ ...f, referralCode: '' }));
      await load();
    } catch (err) {
      setMsg({ error: err.message });
    } finally {
      setBusy(null);
    }
  };

  const update = async (id, patch) => {
    setBusy(id);
    try {
      await adminUpdateWinner(id, patch);
      await load();
    } catch (err) {
      setMsg({ error: err.message });
    } finally {
      setBusy(null);
    }
  };

  const remove = async (w) => {
    if (!window.confirm(`Remove ${w.user?.fullName || 'this winner'} (${w.prize})?`)) return;
    setBusy(w._id);
    try {
      await adminDeleteWinner(w._id);
      await load();
    } catch (err) {
      setMsg({ error: err.message });
    } finally {
      setBusy(null);
    }
  };

  const pickTrack = (track) => {
    const [prize, amount] = PRESETS[track][0];
    setForm((f) => ({ ...f, track, prize, amount: String(amount) }));
  };

  return (
    <AdminPage
      title="Winners"
      intro={<>Add winners after verification. They appear on the Hall of Fame and see a payout form once you publish results in <Link href="/admin/settings" className="font-semibold text-primary underline">Settings</Link>.</>}
      actions={isAdmin && (
        <Busy on={busy === 'csv'} onClick={async () => { setBusy('csv'); try { await adminDownloadCsv('winners', 'impact-winners.csv'); } catch (e) { setMsg({ error: e.message }); } finally { setBusy(null); } }}>
          <Download size={14} /> Finance sheet (CSV)
        </Busy>
      )}
    >
      <div className="space-y-6">
        <Msg {...msg} />
        {isAdmin && (
          <form onSubmit={add} className="card grid gap-3 p-4 md:grid-cols-[200px_1fr_120px_1fr_auto] md:items-end">
            <label className="text-[13px] font-semibold text-light-text">
              Track
              <select className={`${inputCls} mt-1`} value={form.track} onChange={(e) => pickTrack(e.target.value)}>
                {TRACKS.map((t) => <option key={t.v} value={t.v}>{t.l}</option>)}
              </select>
            </label>
            <label className="text-[13px] font-semibold text-light-text">
              Prize
              <input className={`${inputCls} mt-1`} list="prize-presets" value={form.prize} onChange={(e) => setForm({ ...form, prize: e.target.value })} />
              <datalist id="prize-presets">{PRESETS[form.track].map(([p]) => <option key={p} value={p} />)}</datalist>
            </label>
            <label className="text-[13px] font-semibold text-light-text">
              Cash (₹)
              <input type="number" min={0} className={`${inputCls} mt-1`} value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
            </label>
            <label className="text-[13px] font-semibold text-light-text">
              Winner&apos;s referral / class code
              <input className={`${inputCls} mt-1 uppercase`} value={form.referralCode} onChange={(e) => setForm({ ...form, referralCode: e.target.value })} />
            </label>
            <Busy type="submit" on={busy === 'add'} onClick={undefined} className="btn-primary"><Plus size={14} /> Add</Busy>
          </form>
        )}

        <CashSuggestions track="ambassador" isAdmin={isAdmin} onAdded={load} />
        <CashSuggestions track="teacher" isAdmin={isAdmin} onAdded={load} />

        {!rows ? <Loading /> : rows.length === 0 ? (
          <p className="text-[14px] text-light-text-muted">No winners added yet.</p>
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-[13px]">
              <thead className="bg-light-surface text-[12px] uppercase tracking-wide text-light-text-muted">
                <tr>
                  <th className="px-3 py-2">Winner</th>
                  <th className="px-3 py-2">Prize</th>
                  <th className="px-3 py-2 text-right">Cash</th>
                  <th className="px-3 py-2">Payout details</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2" />
                </tr>
              </thead>
              <tbody>
                {rows.map((w) => (
                  <tr key={w._id} className={cn('border-t border-light-border align-top', w.status === 'withdrawn' && 'opacity-50')}>
                    <td className="px-3 py-2">
                      <p className="font-semibold text-light-text">{w.user?.fullName || '—'}</p>
                      <p className="text-light-text-muted">{w.user ? `${w.user.uniqueUserId} · ${w.user.phoneNo || w.user.email}` : ''}</p>
                    </td>
                    <td className="px-3 py-2">
                      <p className="text-light-text">{w.prize}</p>
                      <p className="text-light-text-muted">{TRACKS.find((t) => t.v === w.track)?.l || w.track}</p>
                    </td>
                    <td className="px-3 py-2 text-right font-bold">{w.amount ? `₹${w.amount.toLocaleString('en-IN')}` : '—'}</td>
                    <td className="px-3 py-2 text-light-text-muted">
                      {w.details?.legalName
                        ? <>{w.details.legalName}<br />a/c ••{w.details.accountLast4} · {w.details.ifsc}<br />{w.details.idType} ••{w.details.idLast4}</>
                        : w.amount ? 'Not submitted yet' : 'Not needed'}
                    </td>
                    <td className="px-3 py-2">
                      <select
                        aria-label="Status"
                        disabled={!isAdmin || busy === w._id}
                        className="rounded-full border border-light-border bg-white px-2 py-1 text-[12px]"
                        value={w.status}
                        onChange={(e) => update(w._id, { status: e.target.value })}
                      >
                        {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                      </select>
                    </td>
                    <td className="px-3 py-2 text-right">
                      {isAdmin && (
                        <button type="button" onClick={() => remove(w)} className="rounded-full p-1.5 text-light-text-muted hover:bg-error/10 hover:text-danger" aria-label="Remove winner">
                          <Trash2 size={15} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminPage>
  );
}
