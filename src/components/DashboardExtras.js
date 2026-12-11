'use client';

import { useCallback, useEffect, useState } from 'react';
import { Award, CheckCircle2, Download, FileText, Loader2, Lock, PartyPopper, Trophy } from 'lucide-react';
import { downloadMyDocument, fetchMyDocuments, fetchMyWinnings, submitWinnerDetails } from '@/api/impact';
import { BADGE_SIZES, drawBadge } from '@/lib/badge';
import { OFFICIAL } from '@/config/site';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/cn';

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
      <p className="flex items-center gap-2 text-[16px] font-bold text-light-text"><Award size={18} className="text-amber" /> Your badges</p>
      {reached.length === 0 ? (
        <p className="mt-2 text-[14px] text-light-text-muted">
          Your first badge unlocks at {levels[0]?.min} people skilled ({levels[0]?.name}). Share it on Instagram and LinkedIn.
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
      <p className="mt-3 text-[12px] text-light-text-muted">Badges reflect your provisional count. Final counts are set after verification.</p>
    </div>
  );
}

// ── Impact Certificate / Volunteering Certificate / Recommendation ────────

// previewCount (dev only): show eligibility as if you had that many people
// skilled. Downloads stay off, since the PDFs are checked on the server.
export function DocumentsSection({ previewCount = null }) {
  const [real, setDocs] = useState(null);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    fetchMyDocuments().then((d) => alive && setDocs(d)).catch(() => {});
    return () => { alive = false; };
  }, []);
  if (!real) return null;
  const docs =
    previewCount == null
      ? real
      : {
          ...real,
          counted: previewCount,
          items: real.items.map((it) => ({ ...it, eligible: previewCount >= it.needs, available: false })),
        };

  const download = async (item) => {
    setBusy(item.type);
    setError(null);
    try {
      await downloadMyDocument(item.type, `${item.type}.pdf`);
    } catch (err) {
      setError(err.message || 'Download failed. Please try again.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="card p-5">
      <p className="flex items-center gap-2 text-[16px] font-bold text-light-text"><FileText size={18} className="text-primary" /> Certificates &amp; letters</p>
      <p className="mt-1 text-[13px] text-light-text-muted">
        {docs.released
          ? 'Issued on your verified count. Download and add them to your resume.'
          : 'Issued digitally after final verification (after 22 Jan 2027). Here is what you are on track for.'}
      </p>
      <ul className="mt-4 space-y-2">
        {docs.items.map((item) => (
          <li key={item.type} className="flex items-center gap-3 rounded-lg bg-light-surface px-3 py-2.5">
            {item.eligible ? <CheckCircle2 size={18} className="shrink-0 text-success" /> : <Lock size={18} className="shrink-0 text-light-text-muted" />}
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-semibold text-light-text">{item.title}</p>
              <p className="text-[12px] text-light-text-muted">
                {item.eligible ? 'You qualify' : `Needs ${item.needs} people skilled · you have ${docs.counted}`}
              </p>
            </div>
            {item.available && (
              <button type="button" onClick={() => download(item)} disabled={Boolean(busy)} className="btn-secondary px-3 py-1.5 text-[12px]">
                {busy === item.type ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />} PDF
              </button>
            )}
          </li>
        ))}
      </ul>
      {error && <p role="alert" className="mt-3 text-[13px] text-danger">{error}</p>}
    </div>
  );
}

// ── Winners: congratulations + payout details form ────────────────────────

const ID_TYPES = [
  { v: 'aadhaar', l: 'Aadhaar' },
  { v: 'pan', l: 'PAN card' },
  { v: 'passport', l: 'Passport' },
  { v: 'voter', l: 'Voter ID' },
  { v: 'driving', l: 'Driving licence' },
];
const STATUS = {
  awaiting_details: 'Waiting for your details',
  details_submitted: 'Details received · being checked',
  verified: 'Verified · payment being processed',
  paid: 'Paid',
};

function Field({ id, label, hint, children }) {
  return (
    <div>
      <label htmlFor={id} className="block text-[13px] font-semibold text-light-text">{label}</label>
      {hint && <p className="text-[12px] text-light-text-muted">{hint}</p>}
      <div className="mt-1">{children}</div>
    </div>
  );
}
const input = 'w-full rounded-[10px] border border-light-border bg-white px-3 py-2.5 text-[14px] outline-none focus:border-primary focus:ring-2 focus:ring-primary/20';

function PayoutForm({ item, onSaved }) {
  const d = item.details || {};
  const [f, setF] = useState({
    legalName: d.legalName || '', idType: d.idType || '', idLast4: d.idLast4 || '',
    accountHolder: d.accountHolder || '', accountNumber: '', accountNumberConfirm: '',
    ifsc: d.ifsc || '', bankName: d.bankName || '', upi: d.upi || '', address: d.address || '', consent: false,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    if (f.accountNumber.replace(/\s/g, '') !== f.accountNumberConfirm.replace(/\s/g, '')) {
      setError('The two account numbers don’t match.');
      return;
    }
    setBusy(true);
    try {
      const { item: saved } = await submitWinnerDetails(item.id, f);
      onSaved(saved);
    } catch (err) {
      setError(err.message || 'Could not save your details.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="mt-5 space-y-4 rounded-lg border border-light-border bg-white p-4">
      <p className="text-[14px] font-bold text-light-text">Payout details</p>
      <p className="text-[12px] text-light-text-muted">
        Prize money is paid by bank transfer to your own account after an ID check. Your account number is stored encrypted and
        only our finance team can see it. We will never ask for an OTP or PIN.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="w-name" label="Full name as on your government ID">
          <input id="w-name" className={input} value={f.legalName} onChange={set('legalName')} autoComplete="name" />
        </Field>
        <div className="grid grid-cols-[1fr_110px] gap-3">
          <Field id="w-idtype" label="ID type">
            <select id="w-idtype" className={input} value={f.idType} onChange={set('idType')}>
              <option value="">Choose…</option>
              {ID_TYPES.map((t) => <option key={t.v} value={t.v}>{t.l}</option>)}
            </select>
          </Field>
          <Field id="w-id4" label="Last 4 of ID">
            <input id="w-id4" className={cn(input, 'uppercase')} maxLength={4} value={f.idLast4} onChange={set('idLast4')} />
          </Field>
        </div>
        <Field id="w-holder" label="Account holder name">
          <input id="w-holder" className={input} value={f.accountHolder} onChange={set('accountHolder')} />
        </Field>
        <Field id="w-bank" label="Bank name (optional)">
          <input id="w-bank" className={input} value={f.bankName} onChange={set('bankName')} />
        </Field>
        <Field id="w-acc" label="Account number" hint={d.accountLast4 ? `Saved: ending ${d.accountLast4}. Re-enter to update.` : undefined}>
          <input id="w-acc" className={input} inputMode="numeric" autoComplete="off" value={f.accountNumber} onChange={set('accountNumber')} />
        </Field>
        <Field id="w-acc2" label="Confirm account number">
          <input id="w-acc2" className={input} inputMode="numeric" autoComplete="off" value={f.accountNumberConfirm} onChange={set('accountNumberConfirm')} onPaste={(e) => e.preventDefault()} />
        </Field>
        <Field id="w-ifsc" label="IFSC code">
          <input id="w-ifsc" className={cn(input, 'uppercase')} maxLength={11} value={f.ifsc} onChange={set('ifsc')} />
        </Field>
        <Field id="w-upi" label="UPI ID (optional)">
          <input id="w-upi" className={input} value={f.upi} onChange={set('upi')} />
        </Field>
      </div>
      <Field id="w-addr" label="Postal address" hint="For your certificates and any trophy or award.">
        <textarea id="w-addr" rows={2} className={input} value={f.address} onChange={set('address')} autoComplete="street-address" />
      </Field>
      <label className="flex items-start gap-3 text-[13px] text-light-text">
        <input type="checkbox" checked={f.consent} onChange={set('consent')} className="mt-0.5 h-4 w-4 accent-primary" />
        <span>
          I confirm these details are mine and correct, that I am not Ladli Foundation staff, jury or their family, and I agree
          to an ID check before payment. Prize money is subject to applicable taxes.
        </span>
      </label>
      {error && <p role="alert" className="rounded-lg bg-error/10 px-3 py-2 text-[13px] font-medium text-danger">{error}</p>}
      <button type="submit" disabled={busy} className="btn-primary">
        {busy && <Loader2 size={16} className="animate-spin" />} Submit details
      </button>
    </form>
  );
}

export function WinningsSection() {
  const [data, setData] = useState(null);
  const [editing, setEditing] = useState(null);

  const load = useCallback(() => {
    fetchMyWinnings().then(setData).catch(() => {});
  }, []);
  useEffect(() => { load(); }, [load]);

  if (!data?.published || !data.items.length) return null;

  return (
    <div className="space-y-4">
      {data.items.map((item) => {
        const showForm = item.needsDetails && (!item.details || editing === item.id);
        return (
          <div key={item.id} className="rounded-xl border-2 border-amber bg-amber-dim p-5 md:p-6">
            <div className="flex flex-wrap items-start gap-4">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-amber text-white"><Trophy size={24} /></span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-wide text-primary-dark">
                  <PartyPopper size={16} /> You won · {item.trackLabel}
                </p>
                <p className="mt-1 text-[22px] font-extrabold text-light-text">{item.prize}</p>
                {item.amount > 0 && <p className="text-[18px] font-bold text-light-text">₹{item.amount.toLocaleString('en-IN')}</p>}
                <p className="mt-2 text-[13px] text-light-text-muted">
                  Status: <span className="font-semibold text-light-text">{STATUS[item.status] || item.status}</span>
                  {item.submittedAt ? ` · details sent ${formatDate(item.submittedAt)}` : ''}
                </p>
              </div>
            </div>
            {item.details && item.needsDetails && editing !== item.id && (
              <div className="mt-4 rounded-lg bg-white p-4 text-[13px] text-light-text">
                <p><span className="text-light-text-muted">Name:</span> {item.details.legalName}</p>
                <p><span className="text-light-text-muted">Account:</span> ending {item.details.accountLast4} · {item.details.ifsc}</p>
                {item.details.upi && <p><span className="text-light-text-muted">UPI:</span> {item.details.upi}</p>}
                <button type="button" onClick={() => setEditing(item.id)} className="mt-2 font-semibold text-primary">Change details</button>
              </div>
            )}
            {showForm && <PayoutForm item={item} onSaved={() => { setEditing(null); load(); }} />}
            <p className="mt-4 text-[12px] text-light-text-muted">
              We contact winners only from {OFFICIAL.email}. Never share an OTP or PIN with anyone.
            </p>
          </div>
        );
      })}
    </div>
  );
}
