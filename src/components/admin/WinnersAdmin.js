'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Download, Plus, Trash2 } from 'lucide-react';
import {
  adminCreateWinner, adminDeleteWinner, adminDownloadCsv, adminListWinners, adminTeacherPrizeSuggestions, adminUpdateWinner,
} from '@/api/impact';
import { useAuth } from '@/components/AuthProvider';
import AdminPage, { Busy, Loading, Msg, inputCls } from '@/components/admin/AdminPage';
import { cn } from '@/lib/cn';
import { PRIZE_LADDER } from '@/lib/challenge';

const TRACKS = [
  { v: 'ambassador', l: 'Impact Ambassador (rank)' },
  { v: 'reel', l: 'Best Reel' },
  { v: 'teacher', l: 'Teach for Impact' },
];
const ORDINAL = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];
// Presets from the final prize table (ranks 1–10); amounts can be edited.
const PRESETS = {
  ambassador: PRIZE_LADDER.ambassador.map((amt, i) => [i === 0 ? 'Rank 1 · National Impact Ambassador' : `Rank ${i + 1}`, amt]),
  reel: PRIZE_LADDER.reel.map((amt, i) => [ORDINAL[i], amt]),
  teacher: PRIZE_LADDER.teacher.map((amt, i) => [`Teach for Impact · Rank ${i + 1}`, amt]),
};

// Teach for Impact: who should get each prize rank, from the live teacher
// standings and each rank's minimum (a rank nobody meets stays empty).
function TeacherSuggestions({ isAdmin, onAdded }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(null);
  const load = useCallback(() => {
    adminTeacherPrizeSuggestions().then(setData).catch((e) => setError(e.message));
  }, []);
  useEffect(() => { load(); }, [load]);

  const add = async (row) => {
    setBusy(row.rank);
    setError('');
    try {
      await adminCreateWinner({
        track: 'teacher',
        prize: `Teach for Impact · Rank ${row.rank}`,
        amount: row.amount,
        userId: row.winner.userId,
      });
      load();
      onAdded();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <details className="card p-4" open>
      <summary className="cursor-pointer text-[15px] font-bold text-light-text">Teach for Impact: suggested prize winners</summary>
      <p className="mt-1 text-[13px] text-light-text-muted">
        From the current teacher leaderboard and each rank&apos;s minimum. Do the verification calls first
        (<Link href="/admin/verification?track=teacher" className="font-semibold text-primary underline">Verification → Teachers</Link>), then add each winner.
      </p>
      {error ? <p className="mt-2 text-[13px] text-danger">{error}</p> : null}
      {!data ? <Loading /> : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[13px]">
            <thead className="bg-light-surface text-[12px] uppercase tracking-wide text-light-text-muted">
              <tr>
                <th className="px-3 py-2">Prize</th><th className="px-3 py-2">Min</th><th className="px-3 py-2">Suggested teacher</th>
                <th className="px-3 py-2 text-right">Students</th><th className="px-3 py-2" />
              </tr>
            </thead>
            <tbody>
              {data.prizes.map((r) => (
                <tr key={r.rank} className="border-t border-light-border align-top">
                  <td className="px-3 py-2 font-semibold">Rank {r.rank} · ₹{r.amount.toLocaleString('en-IN')}</td>
                  <td className="px-3 py-2 text-light-text-muted">{r.min ? r.min.toLocaleString('en-IN') : '—'}</td>
                  <td className="px-3 py-2">
                    {r.winner ? (
                      <>
                        <p className="font-semibold text-light-text">{r.winner.name} <span className="font-normal text-light-text-muted">({r.winner.code})</span></p>
                        <p className="text-light-text-muted">{[r.winner.institution, r.winner.city].filter(Boolean).join(' · ')} · {r.winner.phone || r.winner.email} · board #{r.winner.boardRank}</p>
                      </>
                    ) : <span className="text-light-text-muted">Nobody meets the minimum: prize not given</span>}
                  </td>
                  <td className="px-3 py-2 text-right font-bold">{r.winner ? r.winner.count.toLocaleString('en-IN') : ''}</td>
                  <td className="px-3 py-2 text-right">
                    {r.winner?.addedAsWinner ? <span className="text-[12px] font-semibold text-success">Added ✓</span>
                      : r.winner && isAdmin ? <Busy on={busy === r.rank} onClick={() => add(r)}><Plus size={14} /> Add as winner</Busy> : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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

        <TeacherSuggestions isAdmin={isAdmin} onAdded={load} />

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
