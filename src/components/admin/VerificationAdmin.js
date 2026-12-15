'use client';

import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Ban, Dices, Phone } from 'lucide-react';
import {
  adminCancelAmbassador, adminDownloadCsv, adminDrawSample, adminRecordCall, adminSampleFor, adminVerification,
} from '@/api/impact';
import { useAuth } from '@/components/AuthProvider';
import AdminPage, { Busy, Loading, Msg, inputCls } from '@/components/admin/AdminPage';
import { formatDate, formatNumber } from '@/lib/format';
import { cn } from '@/lib/cn';

const RESULTS = [
  { key: 'confirmed', label: 'Confirmed', tone: 'bg-success/15 text-light-text' },
  { key: 'not_confirmed', label: 'Could not confirm', tone: 'bg-error/10 text-danger' },
  { key: 'no_answer', label: 'No answer', tone: 'bg-amber-dim text-light-text' },
];
const RESULT_TONE = { pending: 'bg-light-surface text-light-text-muted', ...Object.fromEntries(RESULTS.map((r) => [r.key, r.tone])) };
const RESULT_LABEL = { pending: 'To call', ...Object.fromEntries(RESULTS.map((r) => [r.key, r.label])) };

function CallRow({ row, onSaved }) {
  const [note, setNote] = useState(row.note || '');
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);
  const record = async (result) => {
    setBusy(result);
    setError(null);
    try {
      await adminRecordCall(row.id, { result, note });
      onSaved();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(null);
    }
  };
  return (
    <li className="space-y-2 px-4 py-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[14px] font-semibold text-light-text">{row.name}</p>
          <p className="text-[12px] text-light-text-muted">
            {row.state || '—'} · certificate {row.udin || '—'} · {row.countedAt ? `certified ${formatDate(row.countedAt)}` : row.status}
          </p>
        </div>
        {row.phone ? (
          <a href={`tel:+91${row.phone}`} className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1.5 text-[13px] font-semibold text-primary">
            <Phone size={14} /> {row.phone}
          </a>
        ) : <span className="text-[12px] text-light-text-muted">No phone · {row.email}</span>}
        <span className={cn('rounded-full px-2.5 py-1 text-[11px] font-semibold', RESULT_TONE[row.result])}>{RESULT_LABEL[row.result]}</span>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input className={inputCls} placeholder="Note from the call (e.g. did Adobe Express course, liked it)" value={note} onChange={(e) => setNote(e.target.value)} aria-label="Call note" />
        {RESULTS.map((r) => (
          <Busy key={r.key} on={busy === r.key} onClick={() => record(r.key)} className={cn('whitespace-nowrap', row.result === r.key && 'border-primary')}>
            {r.label}
          </Busy>
        ))}
      </div>
      {error && <Msg error={error} />}
    </li>
  );
}

function AmbassadorCalls({ amb, onChanged, isAdmin }) {
  const [rows, setRows] = useState(null);
  const [cancelNote, setCancelNote] = useState('');
  const [msg, setMsg] = useState({});
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { learners } = await adminSampleFor(amb.userId);
    setRows(learners);
  }, [amb.userId]);
  useEffect(() => { load().catch((e) => setMsg({ error: e.message })); }, [load]);

  const cancel = async () => {
    if (!cancelNote.trim()) { setMsg({ error: 'Write the reason first.' }); return; }
    if (!window.confirm(`Cancel ALL of ${amb.name}'s counted learners? This removes them from the leaderboard.`)) return;
    setBusy(true);
    try {
      const res = await adminCancelAmbassador(amb.userId, cancelNote);
      setMsg({ ok: `${res.rejected} learners rejected.` });
      onChanged();
    } catch (e) {
      setMsg({ error: e.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="border-t border-light-border bg-light-surface/50">
      {!rows ? <div className="px-4"><Loading /></div> : rows.length === 0 ? (
        <p className="px-4 py-4 text-[13px] text-light-text-muted">No sample yet. Use “Draw sample”.</p>
      ) : (
        <ul className="divide-y divide-light-border">
          {rows.map((r) => <CallRow key={r.id} row={r} onSaved={() => { load(); onChanged(); }} />)}
        </ul>
      )}
      <div className="space-y-2 px-4 py-4">
        <div className="flex flex-wrap gap-2">
          <Busy onClick={() => adminDownloadCsv(`referrals?code=${amb.code}`, `learners-${amb.code}.csv`)}>All learners (CSV)</Busy>
        </div>
        {isAdmin && amb.alert && (
          <div className="flex flex-col gap-2 rounded-lg border border-error/30 bg-white p-3 sm:flex-row">
            <input className={inputCls} placeholder="Reason for cancelling the whole count" value={cancelNote} onChange={(e) => setCancelNote(e.target.value)} aria-label="Cancel reason" />
            <Busy on={busy} onClick={cancel} className="whitespace-nowrap border-danger/40 text-danger"><Ban size={14} /> Cancel whole count</Busy>
          </div>
        )}
        <Msg {...msg} />
      </div>
    </div>
  );
}

const TRACK_TABS = [
  { key: 'ambassador', label: 'Impact Ambassadors', intro: "Call a random 10% of each top-50 ambassador's learners. A learner who can't confirm is removed. If more than 1 in 5 sampled learners can't confirm, review the ambassador's whole count. Before adding milestone cash winners (2,000+ and 10,000+), make sure each of them has been checked too.", draw: 'Draw samples for top 50' },
  { key: 'teacher', label: 'Teachers', intro: "Call a random 5% of the students of each of the 10 highest-ranked teachers. A student who can't confirm is removed. If more than 1 in 5 can't confirm, review the teacher (suspend them from Admin → Teachers if it is fraud). Before adding milestone cash winners (2,000+ and 10,000+), make sure each of them has been checked too.", draw: 'Draw samples for the 10 highest' },
];

export default function VerificationAdmin() {
  const { user } = useAuth();
  const [track, setTrack] = useState('ambassador');
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('track') === 'teacher') setTrack('teacher');
  }, []);
  const tab = TRACK_TABS.find((t) => t.key === track);
  const [list, setList] = useState(null);
  const [open, setOpen] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({});

  const load = useCallback(async () => {
    try {
      setList(null);
      const { ambassadors } = await adminVerification(track);
      setList(ambassadors);
    } catch (e) {
      setMsg({ error: e.message });
    }
  }, [track]);
  useEffect(() => { load(); }, [load]);

  const draw = async (userId) => {
    setBusy(userId || 'all');
    setMsg({});
    try {
      const { added } = await adminDrawSample(userId ? { userId, track } : { track });
      setMsg({ ok: added ? `${added} learners added to the call list.` : 'Samples are already full.' });
      await load();
    } catch (e) {
      setMsg({ error: e.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <AdminPage
      title="Verification calls"
      intro={tab.intro}
      actions={<Busy on={busy === 'all'} onClick={() => draw()}><Dices size={14} /> {tab.draw}</Busy>}
    >
      <div className="mb-4 inline-flex rounded-full bg-light-surface p-1" role="tablist" aria-label="Track">
        {TRACK_TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={track === t.key}
            onClick={() => { setTrack(t.key); setOpen(null); setMsg({}); }}
            className={cn('rounded-full px-4 py-2 text-[13px] font-semibold', track === t.key ? 'bg-white text-primary shadow-sm' : 'text-light-text-muted')}
          >
            {t.label}
          </button>
        ))}
      </div>
      <Msg {...msg} />
      {!list ? <Loading /> : list.length === 0 ? (
        <p className="text-[14px] text-light-text-muted">No ranked {track === 'teacher' ? 'teachers' : 'ambassadors'} yet.</p>
      ) : (
        <ul className="card mt-4 divide-y divide-light-border overflow-hidden">
          {list.map((a) => (
            <li key={a.userId}>
              <div className="flex flex-wrap items-center gap-3 px-4 py-3">
                <span className="w-8 text-[13px] font-bold text-light-text-muted">#{a.rank}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold text-light-text">{a.name} <span className="font-normal text-light-text-muted">· {a.code}</span></p>
                  <p className="text-[12px] text-light-text-muted">
                    {formatNumber(a.count)} counted · sample {a.sampled}/{a.target} · ✓ {a.confirmed} · ✗ {a.not_confirmed} · no answer {a.no_answer} · to call {a.pending}
                  </p>
                </div>
                {a.alert && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-error/10 px-2.5 py-1 text-[12px] font-semibold text-danger">
                    <AlertTriangle size={13} /> {Math.round(a.failRate * 100)}% failed
                  </span>
                )}
                {a.sampled < a.target && (
                  <Busy on={busy === a.userId} onClick={() => draw(a.userId)}><Dices size={14} /> Draw sample</Busy>
                )}
                <Busy onClick={() => setOpen(open === a.userId ? null : a.userId)}>{open === a.userId ? 'Close' : 'Calls'}</Busy>
              </div>
              {open === a.userId && <AmbassadorCalls amb={a} onChanged={load} isAdmin={user?.role === 'admin'} />}
            </li>
          ))}
        </ul>
      )}
    </AdminPage>
  );
}
