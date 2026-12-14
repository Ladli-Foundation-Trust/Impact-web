'use client';

import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, ShieldAlert, Timer, Wifi } from 'lucide-react';
import { adminFlags, adminReviewFlag } from '@/api/impact';
import AdminPage, { Busy, Loading, Msg, inputCls } from '@/components/admin/AdminPage';
import { cn } from '@/lib/cn';

const STATUS_TONE = {
  counted: 'bg-success/15 text-light-text',
  pending: 'bg-light-surface text-light-text-muted',
  rejected: 'bg-error/10 text-danger',
};

function FlagCard({ flag, onReviewed }) {
  const [note, setNote] = useState(flag.review?.note || '');
  const [picked, setPicked] = useState(() => new Set(flag.learners.filter((l) => l.status !== 'rejected').map((l) => l.id)));
  const [busy, setBusy] = useState(null);
  const [msg, setMsg] = useState({});

  const review = async (status) => {
    if (status === 'confirmed' && !picked.size) {
      setMsg({ error: 'Tick the learners to reject.' });
      return;
    }
    if (status === 'confirmed' && !window.confirm(`Reject ${picked.size} learner(s)? They will stop counting for their ambassadors.`)) return;
    setBusy(status);
    setMsg({});
    try {
      const res = await adminReviewFlag({ key: flag.key, status, note, referralIds: [...picked] });
      setMsg({ ok: status === 'cleared' ? 'Marked as fine.' : `${res.rejected} learner(s) rejected.` });
      onReviewed();
    } catch (e) {
      setMsg({ error: e.message });
    } finally {
      setBusy(null);
    }
  };

  const Icon = flag.kind === 'ip' ? Wifi : Timer;
  return (
    <div className={cn('card p-5', flag.review && 'opacity-80')}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-error/10 text-danger"><Icon size={18} /></span>
          <div>
            <p className="text-[15px] font-bold text-light-text">
              {flag.kind === 'ip'
                ? `${flag.count} ${flag.track === 'teacher' ? 'students of a teacher' : 'learners'} signed up from one network (${flag.ip})`
                : `Course finished in ${flag.minutes} minute${flag.minutes === 1 ? '' : 's'}`}
            </p>
            {flag.kind === 'ip' && (
              <p className="text-[13px] text-light-text-muted">
                {flag.track === 'teacher' ? 'Teachers' : 'Ambassadors'}: {flag.ambassadors.map((a) => `${a.code} (${a.n})`).join(', ')}
              </p>
            )}
          </div>
        </div>
        {flag.review && (
          <span className={cn('rounded-full px-3 py-1 text-[12px] font-semibold', flag.review.status === 'cleared' ? 'bg-success/15 text-light-text' : 'bg-error/10 text-danger')}>
            {flag.review.status === 'cleared' ? 'Marked fine' : 'Confirmed fraud'}
          </span>
        )}
      </div>

      <ul className="mt-4 max-h-56 space-y-1 overflow-y-auto">
        {flag.learners.map((l) => (
          <li key={l.id}>
            <label className="flex items-center gap-3 rounded-md px-2 py-1.5 text-[13px] hover:bg-light-surface">
              <input
                type="checkbox"
                className="h-4 w-4 accent-primary"
                checked={picked.has(l.id)}
                disabled={l.status === 'rejected'}
                onChange={(e) => setPicked((prev) => {
                  const next = new Set(prev);
                  if (e.target.checked) next.add(l.id); else next.delete(l.id);
                  return next;
                })}
              />
              <span className="flex-1 text-light-text">{l.name}</span>
              <span className="text-light-text-muted">{l.code}</span>
              <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-semibold', STATUS_TONE[l.status])}>{l.status}</span>
            </label>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input className={inputCls} placeholder={flag.kind === 'ip' ? 'Note, e.g. Lab session at XYZ College, teacher confirmed' : 'Note'} value={note} onChange={(e) => setNote(e.target.value)} aria-label="Review note" />
        <Busy on={busy === 'cleared'} onClick={() => review('cleared')}><CheckCircle2 size={14} /> Looks fine</Busy>
        <Busy on={busy === 'confirmed'} onClick={() => review('confirmed')} className="border-danger/40 text-danger hover:bg-error/10"><ShieldAlert size={14} /> Reject ticked</Busy>
      </div>
      <div className="mt-2"><Msg {...msg} /></div>
    </div>
  );
}

export default function FlagsAdmin() {
  const [minSameIp, setMinSameIp] = useState(5);
  const [fastMinutes, setFastMinutes] = useState(20);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [showReviewed, setShowReviewed] = useState(false);

  const load = useCallback(async () => {
    try {
      setData(await adminFlags({ minSameIp, fastMinutes }));
      setError(null);
    } catch (e) {
      setError(e.message);
    }
  }, [minSameIp, fastMinutes]);
  useEffect(() => { load(); }, [load]);

  const visible = (list) => (list || []).filter((f) => showReviewed || !f.review);

  return (
    <AdminPage
      title="Fair-play flags"
      intro="Signups from one network and courses finished implausibly fast. Shared classroom or lab computers are allowed when a teacher confirms the session: mark those as fine."
    >
      <div className="card mb-6 flex flex-wrap items-end gap-4 p-4">
        <label className="text-[13px] font-semibold text-light-text">
          Flag a network with at least
          <input type="number" min={2} className={`${inputCls} mt-1 w-28`} value={minSameIp} onChange={(e) => setMinSameIp(Number(e.target.value) || 5)} /> learners
        </label>
        <label className="text-[13px] font-semibold text-light-text">
          Flag courses finished in under
          <input type="number" min={1} className={`${inputCls} mt-1 w-28`} value={fastMinutes} onChange={(e) => setFastMinutes(Number(e.target.value) || 20)} /> minutes
        </label>
        <label className="flex items-center gap-2 text-[13px] text-light-text">
          <input type="checkbox" className="h-4 w-4 accent-primary" checked={showReviewed} onChange={(e) => setShowReviewed(e.target.checked)} /> Show reviewed
        </label>
      </div>
      <Msg error={error} />
      {!data && !error && <Loading />}
      {data && (
        <div className="space-y-8">
          <div>
            <h2 className="mb-3 text-[18px] font-bold text-light-text">Same network ({visible(data.ip).length})</h2>
            {visible(data.ip).length === 0 ? <p className="text-[14px] text-light-text-muted">Nothing to review.</p> : (
              <div className="space-y-4">{visible(data.ip).map((f) => <FlagCard key={f.key} flag={f} onReviewed={load} />)}</div>
            )}
          </div>
          <div>
            <h2 className="mb-3 text-[18px] font-bold text-light-text">Finished too fast ({visible(data.fast).length})</h2>
            {visible(data.fast).length === 0 ? <p className="text-[14px] text-light-text-muted">Nothing to review.</p> : (
              <div className="grid gap-4 lg:grid-cols-2">{visible(data.fast).map((f) => <FlagCard key={f.key} flag={f} onReviewed={load} />)}</div>
            )}
          </div>
        </div>
      )}
    </AdminPage>
  );
}
