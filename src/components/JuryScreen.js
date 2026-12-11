'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft, Ban, CheckCircle2, ChevronRight, Download, ExternalLink, Loader2, RefreshCw, RotateCcw, Sparkles,
} from 'lucide-react';
import { adminDownloadCsv, adminListReels, adminScoreReel } from '@/api/impact';
import { MAIN_SITE_URL } from '@/config/site';
import { useAgeBand } from '@/components/LiveStats';
import { formatDate, formatNumber } from '@/lib/format';
import { cn } from '@/lib/cn';

// The plan's 100-mark scheme (backend: models/impactReelModel.js).
const CRITERIA = [
  { key: 'clarity', label: 'How clearly it explains Skillforall', max: 25 },
  { key: 'creativity', label: 'Creativity', max: 20 },
  { key: 'story', label: 'Real story, own voice', max: 15 },
  { key: 'captions', label: 'Captions and easy to read', max: 10 },
];
const ENGAGEMENT = { key: 'engagement', label: 'Engagement marks (top 50 only)', max: 30 };

const STATUS_TABS = [
  { key: 'submitted', label: 'To review' },
  { key: 'valid', label: 'Accepted' },
  { key: 'disqualified', label: 'Disqualified' },
  { key: '', label: 'All' },
];
const SORTS = [
  { key: 'submitted', label: 'Oldest first' },
  { key: 'total', label: 'Highest total' },
  { key: 'engagement', label: 'Most engagement' },
];
const STATUS_TONE = {
  submitted: 'bg-light-surface text-light-text-muted',
  valid: 'bg-success/15 text-light-text',
  disqualified: 'bg-error/10 text-danger',
};
const STATUS_LABEL = { submitted: 'To review', valid: 'Accepted', disqualified: 'Disqualified' };

const AGE_REF = new Date('2026-12-08T00:00:00+05:30');
function ageOn(dob) {
  if (!dob) return null;
  const b = new Date(dob);
  if (Number.isNaN(b.getTime())) return null;
  let age = AGE_REF.getFullYear() - b.getFullYear();
  const m = AGE_REF.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && AGE_REF.getDate() < b.getDate())) age -= 1;
  return age;
}

// Embeddable player URL for a canonical reel link.
function embedUrl(reel) {
  const ig = reel.url.match(/instagram\.com\/reel\/([^/]+)/);
  if (ig) return `https://www.instagram.com/reel/${ig[1]}/embed`;
  const yt = reel.url.match(/youtube\.com\/shorts\/([^/?]+)/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  return null;
}

const toField = (v) => (v == null ? '' : String(v));
const formFrom = (reel) => ({
  clarity: toField(reel.scores?.clarity),
  creativity: toField(reel.scores?.creativity),
  story: toField(reel.scores?.story),
  captions: toField(reel.scores?.captions),
  engagement: toField(reel.scores?.engagement),
  engagementCount: toField(reel.engagementCount),
  note: reel.juryNote || '',
  disqualifyReason: reel.disqualifyReason || '',
});

function ScoreInput({ id, label, max, value, onChange }) {
  const n = value === '' ? null : Number(value);
  const bad = n != null && (Number.isNaN(n) || n < 0 || n > max);
  return (
    <div>
      <label htmlFor={id} className="flex items-baseline justify-between gap-2 text-[13px] font-semibold text-light-text">
        {label} <span className="font-normal text-light-text-muted">/ {max}</span>
      </label>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        min={0}
        max={max}
        step="0.5"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={bad}
        className={cn(
          'mt-1 w-full rounded-[10px] border px-3 py-2 text-[15px] outline-none focus:ring-2',
          bad ? 'border-danger focus:ring-danger/20' : 'border-light-border focus:border-primary focus:ring-primary/20',
        )}
      />
      {bad && <p className="mt-1 text-[12px] text-danger">Between 0 and {max}</p>}
    </div>
  );
}

function ReelDetail({ reel, onSaved, onNext, hasNext }) {
  const [form, setForm] = useState(() => formFrom(reel));
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(null);
  const band = useAgeBand();

  useEffect(() => {
    setForm(formFrom(reel));
    setError(null);
    setSaved(null);
  }, [reel._id]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (key) => (v) => { setForm((f) => ({ ...f, [key]: v })); setSaved(null); };
  const num = (v) => (v === '' ? null : Number(v));

  const jury = CRITERIA.map((c) => num(form[c.key]));
  const juryTotal = jury.every((v) => v != null && !Number.isNaN(v)) ? jury.reduce((a, b) => a + b, 0) : null;
  const total = juryTotal == null ? null : juryTotal + (num(form.engagement) || 0);
  const invalid = [...CRITERIA, ENGAGEMENT].some((c) => {
    const v = num(form[c.key]);
    return v != null && (Number.isNaN(v) || v < 0 || v > c.max);
  }) || (form.engagementCount !== '' && !/^\d+$/.test(form.engagementCount));

  const u = reel.user || {};
  const age = ageOn(u.dob);
  const embed = embedUrl(reel);

  const send = async (kind, body) => {
    setBusy(kind);
    setError(null);
    try {
      const { reel: updated } = await adminScoreReel(reel._id, body);
      onSaved({ ...updated, user: reel.user });
      setSaved(kind);
      return true;
    } catch (err) {
      setError(err.message || 'Could not save.');
      return false;
    } finally {
      setBusy(null);
    }
  };

  const marksBody = () => ({
    scores: Object.fromEntries([...CRITERIA, ENGAGEMENT].map((c) => [c.key, num(form[c.key])])),
    engagementCount: form.engagementCount === '' ? null : Number(form.engagementCount),
    note: form.note,
  });

  const accept = async (andNext) => {
    if (invalid) {
      setError('Fix the highlighted marks first.');
      return;
    }
    const ok = await send('accept', { status: 'valid', ...marksBody() });
    if (ok && andNext) onNext();
  };

  const disqualify = () => {
    if (!form.disqualifyReason.trim()) {
      setError('Write the reason for disqualifying (the entrant sees it).');
      return;
    }
    send('disqualify', { status: 'disqualified', disqualifyReason: form.disqualifyReason.trim(), note: form.note });
  };

  return (
    <div className="space-y-5">
      <div className="card overflow-hidden">
        <div className="grid gap-0 md:grid-cols-[280px_1fr]">
          <div className="flex items-center justify-center bg-player-bg">
            {embed ? (
              <iframe
                key={embed}
                src={embed}
                title={`Reel by ${u.fullName || 'entrant'}`}
                className="h-[500px] w-full border-0"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                loading="lazy"
                // The site sends no referrer by default; YouTube's player needs one.
                referrerPolicy="strict-origin-when-cross-origin"
              />
            ) : (
              <p className="p-6 text-[13px] text-white/70">No preview for this link.</p>
            )}
          </div>
          <div className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-[20px] font-bold text-light-text">{u.fullName || 'Unknown entrant'}</p>
                <p className="text-[13px] text-light-text-muted">{[u.state, age != null ? `age ${age} on 8 Dec` : null].filter(Boolean).join(' · ')}</p>
              </div>
              <span className={cn('rounded-full px-3 py-1 text-[12px] font-semibold', STATUS_TONE[reel.status])}>{STATUS_LABEL[reel.status]}</span>
            </div>
            <dl className="mt-4 grid grid-cols-[120px_1fr] gap-x-3 gap-y-2 text-[13px]">
              <dt className="text-light-text-muted">Reel</dt>
              <dd>
                <a href={reel.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 break-all font-semibold text-primary">
                  Open on {reel.platform === 'youtube' ? 'YouTube' : 'Instagram'} <ExternalLink size={13} />
                </a>
              </dd>
              <dt className="text-light-text-muted">Pasted link</dt>
              <dd className="break-all text-light-text">{reel.submittedUrl}</dd>
              <dt className="text-light-text-muted">Certificate</dt>
              <dd>
                <a href={`${MAIN_SITE_URL}/verify-certificate/${encodeURIComponent(reel.certificateUdin)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-primary">
                  {reel.certificateUdin} <ExternalLink size={13} />
                </a>
              </dd>
              <dt className="text-light-text-muted">Email</dt>
              <dd className="break-all text-light-text">{u.email}</dd>
              <dt className="text-light-text-muted">Phone</dt>
              <dd className="text-light-text">{u.phoneNo || '—'}</dd>
              <dt className="text-light-text-muted">Referral code</dt>
              <dd className="text-light-text">{u.uniqueUserId}{reel.showsReferralCode ? ' · shown in reel' : ''}</dd>
              <dt className="text-light-text-muted">AI tools</dt>
              <dd className="text-light-text">{reel.usedAi ? 'Yes, declared (check the caption says so)' : 'Not declared'}</dd>
              <dt className="text-light-text-muted">Submitted</dt>
              <dd className="text-light-text">{formatDate(reel.submittedAt, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</dd>
            </dl>
            {age != null && (age < band.min || age > band.max) && (
              <p className="mt-3 rounded-lg bg-amber-dim px-3 py-2 text-[12px] font-medium text-light-text">
                Age is outside {band.min}–{band.max}. Check the entrant&apos;s ID before awarding.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="card p-5">
        <p className="text-[16px] font-bold text-light-text">Jury marks</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {CRITERIA.map((c) => (
            <ScoreInput key={c.key} id={`s-${c.key}`} label={c.label} max={c.max} value={form[c.key]} onChange={set(c.key)} />
          ))}
        </div>
        <div className="mt-5 grid gap-4 border-t border-light-border pt-5 sm:grid-cols-2">
          <ScoreInput id="s-engagement" label={ENGAGEMENT.label} max={ENGAGEMENT.max} value={form.engagement} onChange={set('engagement')} />
          <div>
            <label htmlFor="s-count" className="text-[13px] font-semibold text-light-text">Shares + saves + comments</label>
            <input
              id="s-count"
              type="number"
              inputMode="numeric"
              min={0}
              value={form.engagementCount}
              onChange={(e) => set('engagementCount')(e.target.value)}
              className="mt-1 w-full rounded-[10px] border border-light-border px-3 py-2 text-[15px] outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            <p className="mt-1 text-[12px] text-light-text-muted">Drives the public &quot;most-engaged reels&quot; board.</p>
          </div>
        </div>
        <div className="mt-4">
          <label htmlFor="s-note" className="text-[13px] font-semibold text-light-text">Jury note (staff only)</label>
          <textarea
            id="s-note"
            rows={2}
            maxLength={1000}
            value={form.note}
            onChange={(e) => set('note')(e.target.value)}
            className="mt-1 w-full rounded-[10px] border border-light-border px-3 py-2 text-[14px] outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-6 rounded-lg bg-light-surface px-4 py-3">
          <p className="text-[13px] text-light-text-muted">Jury total <span className="ml-1 text-[20px] font-extrabold text-light-text">{juryTotal ?? '—'}</span> / 70</p>
          <p className="text-[13px] text-light-text-muted">Overall <span className="ml-1 text-[20px] font-extrabold text-primary">{total ?? '—'}</span> / 100</p>
        </div>

        {error && <p role="alert" className="mt-4 rounded-lg bg-error/10 px-3 py-2 text-[13px] font-medium text-danger">{error}</p>}
        {saved && (
          <p role="status" className="mt-4 flex items-center gap-2 text-[13px] font-semibold text-light-text">
            <CheckCircle2 size={16} className="text-success" /> Saved
          </p>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" onClick={() => accept(false)} disabled={Boolean(busy)} className="btn-primary px-5 py-2.5">
            {busy === 'accept' ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />} Accept &amp; save marks
          </button>
          {hasNext && (
            <button type="button" onClick={() => accept(true)} disabled={Boolean(busy)} className="btn-secondary px-5 py-2.5">
              Save &amp; next <ChevronRight size={16} />
            </button>
          )}
          {reel.status !== 'submitted' && (
            <button type="button" onClick={() => send('reset', { status: 'submitted' })} disabled={Boolean(busy)} className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-[14px] font-semibold text-light-text-muted hover:bg-light-surface">
              <RotateCcw size={15} /> Back to review
            </button>
          )}
        </div>
        <p className="mt-2 text-[12px] text-light-text-muted">Once accepted or disqualified, the entrant can no longer change their entry.</p>
      </div>

      <div className="card border-error/30 p-5">
        <p className="flex items-center gap-2 text-[15px] font-bold text-light-text"><Ban size={16} className="text-danger" /> Disqualify</p>
        <p className="mt-1 text-[13px] text-light-text-muted">
          For fake likes or followers, reels not by the entrant, copyrighted music, private reels, or unsafe content. The
          entrant sees this reason.
        </p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            maxLength={500}
            placeholder="Reason, e.g. Reel is private"
            value={form.disqualifyReason}
            onChange={(e) => set('disqualifyReason')(e.target.value)}
            aria-label="Disqualify reason"
            className="flex-1 rounded-[10px] border border-light-border px-3 py-2 text-[14px] outline-none focus:border-danger focus:ring-2 focus:ring-danger/20"
          />
          <button type="button" onClick={disqualify} disabled={Boolean(busy)} className="inline-flex items-center justify-center gap-1.5 rounded-full bg-danger px-5 py-2.5 text-[14px] font-semibold text-white hover:opacity-90 disabled:opacity-60">
            {busy === 'disqualify' && <Loader2 size={15} className="animate-spin" />} Disqualify
          </button>
        </div>
      </div>
    </div>
  );
}

export default function JuryScreen() {
  const [status, setStatus] = useState('submitted');
  const [sort, setSort] = useState('submitted');
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ loading: true, data: null, error: null });
  const [selectedId, setSelectedId] = useState(null);
  const [exporting, setExporting] = useState(false);

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true }));
    try {
      const data = await adminListReels({ status: status || undefined, sort, page, limit: 50 });
      setState({ loading: false, data, error: null });
      setSelectedId((id) => (data.items.some((r) => r._id === id) ? id : data.items[0]?._id || null));
    } catch (error) {
      setState({ loading: false, data: null, error });
    }
  }, [status, sort, page]);

  useEffect(() => { load(); }, [load]);

  const items = useMemo(() => state.data?.items || [], [state.data]);
  const index = items.findIndex((r) => r._id === selectedId);
  const selected = index >= 0 ? items[index] : null;
  const pages = state.data ? Math.max(1, Math.ceil(state.data.total / state.data.limit)) : 1;

  const onSaved = (updated) => {
    setState((s) => ({
      ...s,
      data: s.data && { ...s.data, items: s.data.items.map((r) => (r._id === updated._id ? updated : r)) },
    }));
  };

  const exportCsv = async () => {
    setExporting(true);
    try {
      await adminDownloadCsv('reels', `best-reel-entries-${new Date().toISOString().slice(0, 10)}.csv`);
    } finally {
      setExporting(false);
    }
  };

  return (
    <section className="container-x py-8">
      <Link href="/admin" className="inline-flex items-center gap-1 text-[13px] font-semibold text-light-text-muted hover:text-primary">
        <ArrowLeft size={14} /> Admin
      </Link>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-extrabold tracking-[-0.8px] text-light-text">Best Reel jury</h1>
          <p className="text-[14px] text-light-text-muted">
            {state.data ? `${formatNumber(state.data.total)} ${STATUS_TABS.find((t) => t.key === status)?.label.toLowerCase()} entries` : ' '}
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={load} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[13px] font-semibold text-light-text-muted hover:bg-light-surface">
            <RefreshCw size={15} className={state.loading ? 'animate-spin' : ''} /> Refresh
          </button>
          <button type="button" onClick={exportCsv} disabled={exporting} className="btn-secondary px-4 py-2 text-[14px]">
            <Download size={15} /> {exporting ? 'Exporting…' : 'Export all (CSV)'}
          </button>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Status" className="inline-flex flex-wrap rounded-full bg-light-surface p-1">
          {STATUS_TABS.map((t) => (
            <button
              key={t.key || 'all'}
              role="tab"
              type="button"
              aria-selected={status === t.key}
              onClick={() => { setStatus(t.key); setPage(1); }}
              className={cn('rounded-full px-4 py-1.5 text-[13px] font-semibold', status === t.key ? 'bg-white text-primary shadow-sm' : 'text-light-text-muted')}
            >
              {t.label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-[13px] text-light-text-muted">
          Sort
          <select
            value={sort}
            onChange={(e) => { setSort(e.target.value); setPage(1); }}
            className="rounded-full border border-light-border bg-white px-3 py-1.5 text-[13px] font-semibold text-light-text"
          >
            {SORTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
        </label>
      </div>

      {state.error && <p className="mt-6 text-[14px] text-danger">{state.error.message || 'Could not load entries.'}</p>}

      <div className="mt-6 grid gap-6 lg:grid-cols-[340px_1fr]">
        <div>
          <ul className="card max-h-[75vh] divide-y divide-light-border overflow-y-auto">
            {!state.loading && items.length === 0 && (
              <li className="px-4 py-10 text-center text-[14px] text-light-text-muted">No entries here.</li>
            )}
            {items.map((r, i) => (
              <li key={r._id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(r._id)}
                  aria-current={r._id === selectedId}
                  className={cn('flex w-full items-center gap-3 px-4 py-3 text-left transition', r._id === selectedId ? 'bg-primary/5' : 'hover:bg-light-surface')}
                >
                  <span className="w-6 shrink-0 text-[12px] font-semibold text-light-text-muted">{(page - 1) * 50 + i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-semibold text-light-text">{r.user?.fullName || 'Unknown'}</span>
                    <span className="block truncate text-[12px] text-light-text-muted">
                      {r.platform === 'youtube' ? 'YouTube' : 'Instagram'} · {formatDate(r.submittedAt, { day: 'numeric', month: 'short' })}
                      {r.usedAi ? ' · AI' : ''}
                    </span>
                  </span>
                  <span className="text-right">
                    {r.total != null ? (
                      <span className="block text-[16px] font-extrabold text-light-text">{r.total}</span>
                    ) : (
                      <span className={cn('block rounded-full px-2 py-0.5 text-[11px] font-semibold', STATUS_TONE[r.status])}>{STATUS_LABEL[r.status]}</span>
                    )}
                    {r.engagementCount != null && (
                      <span className="block text-[11px] text-light-text-muted"><Sparkles size={10} className="inline" /> {formatNumber(r.engagementCount)}</span>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {pages > 1 && (
            <div className="mt-3 flex items-center justify-between text-[13px]">
              <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="font-semibold text-primary disabled:text-light-text-muted">Previous</button>
              <span className="text-light-text-muted">Page {page} of {pages}</span>
              <button type="button" disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="font-semibold text-primary disabled:text-light-text-muted">Next</button>
            </div>
          )}
          <p className="mt-3 text-[12px] leading-relaxed text-light-text-muted">
            Plan: jury marks every valid reel (70). The top 50 get up to 30 engagement marks. The jury picks the final top 3
            from the top 10 (sort by &quot;Highest total&quot;).
          </p>
        </div>

        <div>
          {selected ? (
            <ReelDetail
              reel={selected}
              onSaved={onSaved}
              hasNext={index < items.length - 1}
              onNext={() => setSelectedId(items[index + 1]?._id || selectedId)}
            />
          ) : (
            !state.loading && <div className="card p-10 text-center text-[14px] text-light-text-muted">Pick an entry to mark it.</div>
          )}
        </div>
      </div>
    </section>
  );
}
