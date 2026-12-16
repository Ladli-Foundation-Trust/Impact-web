'use client';

// Admin → Teachers (Teach for Impact): every teacher with their code,
// institution, counts and rank. Staff can search and open an uploaded ID
// proof; admins can suspend a teacher for fraud (code stops, students stop
// counting, off the board) and reinstate them. No approval step: codes work
// from sign-up.

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Download, FileText, Search } from 'lucide-react';
import { adminDownloadCsv, adminListTeachers, adminOpenTeacherIdProof, adminSetTeacherStatus } from '@/api/impact';
import { useAuth } from '@/components/AuthProvider';
import AdminPage, { Busy, Loading, Msg, inputCls } from '@/components/admin/AdminPage';
import { formatDate, formatNumber } from '@/lib/format';
import { cn } from '@/lib/cn';

const FILTERS = [
  { key: '', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'suspended', label: 'Suspended' },
];

function TeacherRow({ t, isAdmin, onChanged }) {
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState('');

  const setStatus = async (status) => {
    let reason = '';
    if (status === 'suspended') {
      reason = window.prompt(`Why suspend ${t.name}? (fraud reason, shown to the teacher)`) || '';
      if (!reason.trim()) return;
    } else if (!window.confirm(`Reinstate ${t.name}? Their code works again and held students are re-checked.`)) {
      return;
    }
    setBusy(status);
    setError('');
    try {
      await adminSetTeacherStatus(t.userId, { status, reason });
      onChanged();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(null);
    }
  };

  const openProof = async () => {
    setBusy('proof');
    setError('');
    try { await adminOpenTeacherIdProof(t.userId); } catch (e) { setError(e.message); } finally { setBusy(null); }
  };

  return (
    <tr className={cn('border-t border-light-border align-top', t.status === 'suspended' && 'bg-error/5')}>
      <td className="px-3 py-2">
        <p className="font-semibold text-light-text">{t.name}</p>
        <p className="text-light-text-muted">{t.code} · {t.phone || '—'}</p>
        <p className="text-light-text-muted">{t.email}</p>
        {t.codeStatus ? (
          <span className={cn(
            'mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-bold',
            t.codeStatus === 'active' ? 'bg-primary/10 text-primary' : t.codeStatus === 'locked' ? 'bg-amber-dim text-light-text' : 'bg-error/10 text-danger',
          )}>
            {t.codeStatus === 'active' ? 'Certified · code unlocked' : t.codeStatus === 'locked' ? 'Certificate pending · code locked' : 'Suspended'}
          </span>
        ) : null}
      </td>
      <td className="px-3 py-2">
        <p className="text-light-text">{t.institution}</p>
        <p className="text-light-text-muted">{[t.institutionType, t.subjectRole].filter(Boolean).join(' · ')}</p>
        <p className="text-light-text-muted">{[t.city, t.state].filter(Boolean).join(', ')}</p>
      </td>
      <td className="px-3 py-2 text-right">
        <p className="font-bold text-light-text">{formatNumber(t.counts.counted)}</p>
        <p className="text-[11px] text-light-text-muted">{formatNumber(t.counts.pending)} pending · {formatNumber(t.counts.rejected)} not counted</p>
      </td>
      <td className="px-3 py-2 text-center font-bold text-primary">{t.rank ? `#${t.rank}` : '—'}</td>
      <td className="px-3 py-2">
        <p className="text-light-text">{formatDate(t.joinedAt)}</p>
        <p className="text-light-text-muted">{t.showNamePublic ? 'Name public' : 'Name hidden'}</p>
        {t.idProof ? (
          <button type="button" onClick={openProof} disabled={busy === 'proof'} className="mt-1 inline-flex items-center gap-1 text-[12px] font-semibold text-primary">
            <FileText size={12} /> ID proof
          </button>
        ) : <p className="text-[12px] text-light-text-muted">No ID proof</p>}
      </td>
      <td className="px-3 py-2">
        <span className={cn('rounded-full px-2.5 py-1 text-[12px] font-semibold', t.status === 'active' ? 'bg-success/15 text-light-text' : 'bg-error/10 text-danger')}>
          {t.status === 'active' ? 'Active' : 'Suspended'}
        </span>
        {t.suspendReason ? <p className="mt-1 text-[12px] text-light-text-muted">{t.suspendReason}</p> : null}
        {error ? <p className="mt-1 text-[12px] text-danger">{error}</p> : null}
      </td>
      <td className="px-3 py-2 text-right">
        {isAdmin && (t.status === 'active'
          ? <Busy on={busy === 'suspended'} onClick={() => setStatus('suspended')} className="border-danger/40 text-danger">Suspend</Busy>
          : <Busy on={busy === 'active'} onClick={() => setStatus('active')}>Reinstate</Busy>)}
      </td>
    </tr>
  );
}

export default function TeachersAdmin() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [msg, setMsg] = useState({});
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setData(await adminListTeachers({ status: status || undefined, q: query || undefined, page, limit: 50 }));
    } catch (e) {
      setMsg({ error: e.message });
    }
  }, [status, query, page]);
  useEffect(() => { load(); }, [load]);

  const pages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <AdminPage
      title="Teachers (Teach for Impact)"
      intro={<>Every teacher account. Codes work from sign-up; there is no approval step. Suspend only for fraud. Milestone cash winners: see <Link href="/admin/winners" className="font-semibold text-primary underline">Winners</Link>.</>}
      actions={
        <Busy on={busy} onClick={async () => { setBusy(true); try { await adminDownloadCsv('teachers', `teach-for-impact-teachers-${new Date().toISOString().slice(0, 10)}.csv`); } catch (e) { setMsg({ error: e.message }); } finally { setBusy(false); } }}>
          <Download size={14} /> All teachers (CSV)
        </Busy>
      }
    >
      <div className="space-y-4">
        <Msg {...msg} />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="inline-flex rounded-full bg-light-surface p-1">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => { setStatus(f.key); setPage(1); }}
                className={cn('rounded-full px-4 py-1.5 text-[13px] font-semibold', status === f.key ? 'bg-white text-primary shadow-sm' : 'text-light-text-muted')}
              >
                {f.label}
                {data?.totals && f.key ? ` (${formatNumber(data.totals[f.key] || 0)})` : ''}
              </button>
            ))}
          </div>
          <form className="flex flex-1 gap-2" onSubmit={(e) => { e.preventDefault(); setQuery(q.trim()); setPage(1); }}>
            <input className={inputCls} placeholder="Search name, email, mobile, class code, institution, city" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search teachers" />
            <Busy type="submit" onClick={undefined}><Search size={14} /> Search</Busy>
          </form>
        </div>

        {!data ? <Loading /> : data.items.length === 0 ? (
          <p className="text-[14px] text-light-text-muted">No teachers found.</p>
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-[13px]">
              <thead className="bg-light-surface text-[12px] uppercase tracking-wide text-light-text-muted">
                <tr>
                  <th className="px-3 py-2">Teacher</th>
                  <th className="px-3 py-2">Institution</th>
                  <th className="px-3 py-2 text-right">Certified students</th>
                  <th className="px-3 py-2 text-center">Rank</th>
                  <th className="px-3 py-2">Joined</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2" />
                </tr>
              </thead>
              <tbody>
                {data.items.map((t) => <TeacherRow key={t.userId} t={t} isAdmin={isAdmin} onChanged={load} />)}
              </tbody>
            </table>
          </div>
        )}
        {pages > 1 ? (
          <div className="flex items-center justify-between text-[13px]">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="font-semibold text-primary disabled:text-light-text-muted">Previous</button>
            <span className="text-light-text-muted">Page {page} of {pages} · {formatNumber(data.total)} teachers</span>
            <button type="button" disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="font-semibold text-primary disabled:text-light-text-muted">Next</button>
          </div>
        ) : null}
      </div>
    </AdminPage>
  );
}
