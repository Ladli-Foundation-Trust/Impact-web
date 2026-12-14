'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, CalendarClock, CheckCircle2, ExternalLink, Loader2, Lock, Pencil } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { fetchMyImpact, fetchMyReel, submitReel } from '@/api/impact';
import { detectReel, REEL_CHECKLIST } from '@/lib/reel';
import { coursesUrl, learningUrl, HASHTAGS, OFFICIAL } from '@/config/site';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/cn';

const STATUS = {
  submitted: { label: 'Received · waiting for the jury', tone: 'bg-primary/10 text-primary' },
  valid: { label: 'Accepted · being judged', tone: 'bg-success/15 text-light-text' },
  disqualified: { label: 'Disqualified', tone: 'bg-error/10 text-danger' },
};

function Notice({ Icon, title, children, tone = 'card' }) {
  return (
    <div className={cn('flex gap-4 p-6', tone === 'card' ? 'card' : 'rounded-xl bg-amber-dim')}>
      <Icon size={24} className="mt-0.5 shrink-0 text-primary" />
      <div>
        <p className="text-[17px] font-bold text-light-text">{title}</p>
        <div className="mt-1 text-[14px] leading-relaxed text-light-text-muted">{children}</div>
      </div>
    </div>
  );
}

function EntrySummary({ entry, certificates, onEdit, canEdit }) {
  const s = STATUS[entry.status] || STATUS.submitted;
  const cert = certificates.find((c) => String(c.enrollment) === String(entry.enrollment));
  return (
    <div className="card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-[17px] font-bold text-light-text">
          <CheckCircle2 size={20} className="text-primary" /> Your entry
        </p>
        <span className={cn('rounded-full px-3 py-1 text-[12px] font-semibold', s.tone)}>{s.label}</span>
      </div>
      <dl className="mt-4 space-y-3 text-[14px]">
        {entry.entryId && (
          <div>
            <dt className="text-light-text-muted">Entry ID</dt>
            <dd className="font-bold tracking-wide text-light-text">{entry.entryId}</dd>
          </div>
        )}
        <div>
          <dt className="text-light-text-muted">Reel</dt>
          <dd>
            <a href={entry.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 break-all font-semibold text-primary">
              {entry.url} <ExternalLink size={14} className="shrink-0" />
            </a>
          </dd>
        </div>
        <div>
          <dt className="text-light-text-muted">Certificate</dt>
          <dd className="font-semibold text-light-text">{cert ? `${cert.courseTitle} · ` : ''}{entry.certificateUdin}</dd>
        </div>
        <div>
          <dt className="text-light-text-muted">Submitted</dt>
          <dd className="text-light-text">{formatDate(entry.updatedAt || entry.submittedAt)}{entry.usedAi ? ' · AI tools declared' : ''}</dd>
        </div>
        {entry.disqualifyReason && (
          <div>
            <dt className="text-light-text-muted">Reason</dt>
            <dd className="text-danger">{entry.disqualifyReason}</dd>
          </div>
        )}
      </dl>
      {canEdit ? (
        <button type="button" onClick={onEdit} className="btn-secondary mt-5">
          <Pencil size={16} /> Change my entry
        </button>
      ) : (
        <p className="mt-5 flex items-center gap-2 text-[13px] text-light-text-muted">
          <Lock size={14} /> {entry.status === 'submitted' ? 'Entries are closed.' : 'The jury has reviewed your entry, so it can’t be changed.'}
        </p>
      )}
      <p className="mt-4 text-[13px] text-light-text-muted">Keep the reel public until results are announced.</p>
    </div>
  );
}

export default function ReelEntryForm() {
  const { ready, isAuthed } = useAuth();
  const [info, setInfo] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [editing, setEditing] = useState(false);

  const [url, setUrl] = useState('');
  const [enrollment, setEnrollment] = useState('');
  const [usedAi, setUsedAi] = useState(false);
  const [showsCode, setShowsCode] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [justSaved, setJustSaved] = useState(false);

  const load = useCallback(async () => {
    try {
      // /impact/me tells us whether an under-18 still needs parent consent.
      const [data, me] = await Promise.all([fetchMyReel(), fetchMyImpact().catch(() => null)]);
      setInfo({ ...data, consent: me?.consent || null });
      setLoadError(null);
      const e = data.entry;
      setUrl(e?.url || '');
      setEnrollment(String(e?.enrollment || data.certificates[0]?.enrollment || ''));
      setUsedAi(Boolean(e?.usedAi));
      setShowsCode(Boolean(e?.showsReferralCode));
      setAccepted(false);
    } catch (err) {
      setLoadError(err.message || 'Could not load the entry form.');
    }
  }, []);

  useEffect(() => {
    if (ready && isAuthed) load();
  }, [ready, isAuthed, load]);

  if (!ready) return null;

  if (!isAuthed) {
    return (
      <Notice Icon={Lock} title="Log in to submit your reel">
        <p>Use your Skillforall account. You need your own certificate to enter.</p>
        <Link href="/login?next=/best-reel/submit" className="btn-primary mt-4">Log in</Link>
      </Notice>
    );
  }

  if (loadError) {
    return (
      <Notice Icon={AlertTriangle} title="Something went wrong">
        <p>{loadError}</p>
        <button type="button" onClick={load} className="btn-primary mt-4">Try again</button>
      </Notice>
    );
  }

  if (!info) {
    return (
      <div className="flex items-center gap-2 py-10 text-light-text-muted">
        <Loader2 size={18} className="animate-spin" /> Loading…
      </div>
    );
  }

  const { form, entry, certificates } = info;
  const canEdit = form.state === 'open' && (!entry || entry.status === 'submitted');

  if (form.state === 'upcoming') {
    return (
      <div className="space-y-4">
        <Notice Icon={CalendarClock} title={`The entry form opens on ${formatDate(form.opensAt, { day: 'numeric', month: 'long', year: 'numeric' })}`}>
          <p>Start filming now. Post your reel with <span className="font-semibold">{HASHTAGS}</span> and tag <span className="font-semibold">{OFFICIAL.instagram.label}</span>, then come back here to submit the link.</p>
          {certificates.length === 0 && (
            <p className="mt-2">You&apos;ll also need your own certificate, so finish a course before then.</p>
          )}
        </Notice>
        <Checklist />
      </div>
    );
  }

  if (entry && !editing) {
    return (
      <div className="space-y-4">
        {justSaved && (
          <p role="status" className="rounded-lg bg-success/15 px-4 py-3 text-[14px] font-semibold text-light-text">
            Your reel is in! We&apos;ll contact winners only from {OFFICIAL.email}.
          </p>
        )}
        <EntrySummary entry={entry} certificates={certificates} canEdit={canEdit} onEdit={() => { setEditing(true); setJustSaved(false); }} />
      </div>
    );
  }

  if (form.state === 'closed') {
    return (
      <Notice Icon={Lock} title="Best Reel entries are closed">
        <p>Entries closed on {formatDate(form.closesAt)}. Winners are announced after verification.</p>
      </Notice>
    );
  }

  if (certificates.length === 0) {
    return (
      <Notice Icon={Lock} title="Earn your certificate first">
        <p>Every Best Reel entrant needs their own Skillforall certificate. Finish any one free course, then come back.</p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <a href={learningUrl} className="btn-primary">Continue learning</a>
          <a href={coursesUrl} className="btn-secondary">Browse courses</a>
        </div>
      </Notice>
    );
  }

  if (!info.ageEligible) {
    return (
      <Notice Icon={AlertTriangle} title={`Best Reel is for ages ${info.ageMin}–${info.ageMax}`} tone="amber">
        <p>
          Entrants must be {info.ageMin} to {info.ageMax} years old on 15 Dec 2026. If the date of birth on your Skillforall
          profile is wrong, correct it there and come back.
        </p>
      </Notice>
    );
  }

  if (info.consent?.required && !info.consent.ok) {
    return (
      <Notice Icon={Lock} title="A parent needs to give consent first" tone="amber">
        <p>
          You are under 18, so a parent has to agree before you can enter a reel.
          {info.consent.status === 'pending'
            ? ` We sent them a consent link by SMS (${info.consent.parentPhoneMasked}). Ask them to open it.`
            : ' Add their mobile number on your dashboard and we will send them a consent link by SMS.'}{' '}
          Keep filming in the meantime.
        </p>
        <Link href="/dashboard#consent" className="btn-primary mt-4">{info.consent.status === 'pending' ? 'Resend the link' : 'Add a parent’s number'}</Link>
      </Notice>
    );
  }

  const detected = detectReel(url);
  const urlError = url.trim() && !detected
    ? 'Paste the full link to your Instagram reel or YouTube Short.'
    : null;

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!detected) {
      setError('Paste the link to your reel first.');
      return;
    }
    if (!enrollment) {
      setError('Pick your certificate.');
      return;
    }
    if (!accepted) {
      setError('Please confirm the reel rules.');
      return;
    }
    setBusy(true);
    try {
      await submitReel({ url: url.trim(), enrollment, usedAi, showsReferralCode: showsCode, acceptedRules: true });
      await load();
      setEditing(false);
      setJustSaved(true);
    } catch (err) {
      setError(err.message || 'Could not submit your reel. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="card space-y-6 p-6">
      <div>
        <label htmlFor="reel-url" className="block text-[14px] font-semibold text-light-text">Link to your reel</label>
        <p className="mt-0.5 text-[12px] text-light-text-muted">Instagram reel or YouTube Short. Make sure it&apos;s public.</p>
        <input
          id="reel-url"
          type="url"
          inputMode="url"
          placeholder="https://www.instagram.com/reel/…"
          value={url}
          onChange={(e) => { setUrl(e.target.value); setError(null); }}
          aria-invalid={Boolean(urlError)}
          aria-describedby="reel-url-hint"
          className={cn(
            'mt-2 w-full rounded-[10px] border px-3 py-3 text-[15px] outline-none focus:ring-2',
            urlError ? 'border-danger focus:ring-danger/20' : 'border-light-border focus:border-primary focus:ring-primary/20',
          )}
        />
        <p id="reel-url-hint" className={cn('mt-1.5 text-[12px] font-medium', urlError ? 'text-danger' : 'text-success')}>
          {urlError || (detected ? `✓ ${detected.label} link` : ' ')}
        </p>
      </div>

      <div>
        <label htmlFor="reel-cert" className="block text-[14px] font-semibold text-light-text">Your certificate</label>
        <p className="mt-0.5 text-[12px] text-light-text-muted">The certificate number (UDIN) printed on your Skillforall certificate.</p>
        <select
          id="reel-cert"
          value={enrollment}
          onChange={(e) => setEnrollment(e.target.value)}
          className="mt-2 w-full rounded-[10px] border border-light-border bg-white px-3 py-3 text-[15px] outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        >
          {certificates.map((c) => (
            <option key={c.enrollment} value={c.enrollment}>
              {c.udin} · {c.courseTitle}
            </option>
          ))}
        </select>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-[14px] font-semibold text-light-text">About your reel</legend>
        <label className="flex items-start gap-3 text-[14px] text-light-text">
          <input type="checkbox" checked={usedAi} onChange={(e) => setUsedAi(e.target.checked)} className="mt-1 h-4 w-4 accent-primary" />
          <span>I used AI tools in this reel and said so in the caption.</span>
        </label>
        <label className="flex items-start gap-3 text-[14px] text-light-text">
          <input type="checkbox" checked={showsCode} onChange={(e) => setShowsCode(e.target.checked)} className="mt-1 h-4 w-4 accent-primary" />
          <span>My reel shows my referral code (so it can count for Impact Ambassador too).</span>
        </label>
      </fieldset>

      <div className="rounded-lg bg-light-surface p-4">
        <p className="text-[14px] font-semibold text-light-text">Reel rules</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-[13px] text-light-text-muted marker:text-primary">
          {REEL_CHECKLIST.map((r) => <li key={r}>{r}</li>)}
        </ul>
        <label className="mt-4 flex items-start gap-3 text-[14px] font-semibold text-light-text">
          <input type="checkbox" checked={accepted} onChange={(e) => { setAccepted(e.target.checked); setError(null); }} className="mt-1 h-4 w-4 accent-primary" />
          <span>I confirm my reel follows all of these rules. I understand fake engagement or a fake account disqualifies me from every track.</span>
        </label>
      </div>

      {error && <p role="alert" className="rounded-lg bg-error/10 px-3 py-2 text-[13px] font-medium text-danger">{error}</p>}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="submit" disabled={busy} className="btn-primary">
          {busy && <Loader2 size={18} className="animate-spin" />} {entry ? 'Save changes' : 'Submit my reel'}
        </button>
        {entry && (
          <button type="button" onClick={() => { setEditing(false); load(); }} className="btn-secondary">Cancel</button>
        )}
      </div>
    </form>
  );
}

function Checklist() {
  return (
    <div className="card p-6">
      <p className="text-[15px] font-bold text-light-text">Checklist for your reel</p>
      <ul className="mt-3 space-y-2">
        {REEL_CHECKLIST.map((r) => (
          <li key={r} className="flex gap-2 text-[14px] text-light-text">
            <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-primary" /> {r}
          </li>
        ))}
      </ul>
    </div>
  );
}
