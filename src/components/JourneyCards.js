'use client';

// Stages 3–4 of the participant journey on the Impact dashboard: the
// certificate (C5–C7), parent consent for under-18s (G1–G5) and the two path
// cards (P1/P2: "Make my reel" and "Become an Impact Ambassador").

import { useState } from 'react';
import Link from 'next/link';
import {
  Award, CheckCircle2, Clapperboard, ExternalLink, Linkedin, Loader2, Lock, Send, ShieldCheck, Users,
} from 'lucide-react';
import { choosePath, savePreferences } from '@/api/impact';
import { PATHS } from '@/config/content';
import { MAIN_SITE_URL } from '@/config/site';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/cn';

const inr = (n, fallback) => (typeof n === 'number' && n > 0 ? `₹${n.toLocaleString('en-IN')}` : fallback);

function linkedInAddUrl(cert) {
  const d = cert.issuedAt ? new Date(cert.issuedAt) : new Date();
  const q = new URLSearchParams({
    startTask: 'CERTIFICATION_NAME',
    name: cert.courseTitle || 'Skillforall certificate',
    organizationName: 'Ladli Foundation',
    issueYear: String(d.getFullYear()),
    issueMonth: String(d.getMonth() + 1),
  });
  // The UDIN is the number printed on the certificate and checked by the
  // verify page; certificateId is internal.
  const id = cert.udin || cert.certificateId;
  if (id) q.set('certId', id);
  if (cert.udin) q.set('certUrl', `${MAIN_SITE_URL}/verify-certificate/${encodeURIComponent(cert.udin)}`);
  return `https://www.linkedin.com/profile/add?${q.toString()}`;
}

// C7: certificate number (needed on the reel entry form), Add to LinkedIn,
// the real certificate, and the posters further down this dashboard.
export function CertificateCard({ me }) {
  const cert = me.firstCertificate;
  if (!cert) return null;
  const number = cert.udin || cert.certificateId;
  return (
    <div className="card flex flex-col gap-5 p-5 md:flex-row md:items-center md:p-6">
      <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-amber-dim text-amber">
        <Award size={28} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-semibold uppercase tracking-wide text-light-text-muted">Your free Adobe certificate</p>
        <p className="mt-0.5 text-[18px] font-bold text-light-text">{cert.courseTitle}</p>
        <p className="mt-1 text-[13px] text-light-text-muted">
          Issued {formatDate(cert.issuedAt)}
          {number && <> · {cert.udin ? 'UDIN' : 'No.'} <span className="font-semibold text-light-text">{number}</span></>}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <a href={linkedInAddUrl(cert)} target="_blank" rel="noopener noreferrer" className="btn-primary bg-none bg-[#0A66C2] hover:bg-[#0957a6]">
          <Linkedin size={17} /> Add to LinkedIn
        </a>
        {cert.udin && (
          <a href={`${MAIN_SITE_URL}/verify-certificate/${encodeURIComponent(cert.udin)}`} target="_blank" rel="noopener noreferrer" className="btn-secondary">
            View certificate <ExternalLink size={15} />
          </a>
        )}
      </div>
    </div>
  );
}

// G1–G5: under-18s need a parent's consent before a reel or an ambassador
// code. Add or resend the parent's email here (the backend sends the email).
export function ConsentCard({ me, onUpdated }) {
  const c = me.consent || {};
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  if (!c.required || c.ok) return null;

  const submit = async (e) => {
    e.preventDefault();
    const parentEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(parentEmail)) {
      setMsg({ error: 'Enter your parent’s email address.' });
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      const res = await savePreferences({ parentEmail });
      setEmail('');
      setMsg({ ok: 'Done. We emailed your parent the consent link (ask them to check spam too).' });
      onUpdated?.(res.summary);
    } catch (err) {
      setMsg({ error: err.message || 'Could not save the email. Please try again.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div id="consent" className="!scroll-mt-28 rounded-xl border-2 border-amber/60 bg-amber-dim p-5 md:p-6">
      <p className="flex items-center gap-2 text-[16px] font-bold text-light-text">
        <ShieldCheck size={19} className="text-amber" /> A parent needs to give consent
      </p>
      <p className="mt-1 text-[14px] text-light-text">
        You are under 18, so a parent has to agree before you can submit a reel or become an Impact Ambassador. You can keep
        learning in the meantime.
      </p>
      {c.status === 'pending' && (
        <p className="mt-2 text-[14px] text-light-text">
          We emailed a consent link to <span className="font-semibold">{c.parentEmailMasked}</span>
          {c.requestedAt ? ` on ${formatDate(c.requestedAt)}` : ''}. Ask them to open it. Wrong address or no email? Send it again below.
        </p>
      )}
      <form onSubmit={submit} noValidate className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <label htmlFor="parent-email" className="sr-only">Parent&apos;s email address</label>
        <input
          id="parent-email"
          type="email"
          inputMode="email"
          autoComplete="off"
          maxLength={254}
          placeholder="Parent's email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-[10px] border border-light-border bg-white px-3 py-2.5 text-[14px] outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 sm:max-w-[260px]"
        />
        <button type="submit" disabled={busy} className="btn-primary">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          {c.status === 'pending' ? 'Send again' : 'Send consent link'}
        </button>
      </form>
      {msg?.error && <p role="alert" className="mt-2 text-[13px] font-medium text-danger">{msg.error}</p>}
      {msg?.ok && <p role="status" className="mt-2 text-[13px] font-medium text-success">{msg.ok}</p>}
      <p className="mt-3 text-[12px] text-light-text-muted">The challenge is 100% free. Your parent will never be asked for money, OTPs or bank details.</p>
    </div>
  );
}

const PATH_ICON = { reel: Clapperboard, ambassador: Users };

// P1/P2: the two cards. Choosing one fires B1/B2 or A1–A3 on the backend.
// `locked`: not certified yet, so the cards are a preview.
// `highlight`: the track a message link asked for ('reel' | 'ambassador').
export function ChoosePath({ me, onChosen, closed, locked, highlight }) {
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);
  const consentOk = me.consent?.ok !== false;
  // Best Reel: rank prizes. Impact Ambassador: milestone rewards only.
  const prizes = {
    reel: `Win up to ${inr(me.campaign?.reelPrize, '₹30,000')}`,
    ambassador: `Rewards from ${(me.campaign?.levels?.[0]?.min || 50).toLocaleString('en-IN')}+ registrations · cash prizes at 2,000+ and 10,000+`,
  };
  const chosen = me.paths || {};
  const none = !chosen.reel && !chosen.ambassador;

  const choose = async (key) => {
    setBusy(key);
    setError(null);
    try {
      const summary = await choosePath(key);
      onChosen?.(summary, key);
    } catch (err) {
      setError(err.message || 'Could not save your choice. Please try again.');
    } finally {
      setBusy(null);
    }
  };

  return (
    // ! beats the global [id] offset in globals.css: clears the header + banner.
    <div id="choose" className="!scroll-mt-28">
      <p className="text-[18px] font-bold text-light-text">{none ? 'Choose your path' : 'Your paths'}</p>
      <p className="mt-0.5 text-[14px] text-light-text-muted">Your certificate unlocks two ways to win. You can do both.</p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {PATHS.map((p) => {
          const Icon = PATH_ICON[p.key];
          const isOn = Boolean(chosen[p.key]);
          return (
            <div key={p.key} className={cn('card flex flex-col p-5', isOn && 'border-primary/40', !isOn && !locked && highlight === p.key && 'ring-2 ring-primary')}>
              <div className="flex items-start gap-3">
                <span className={cn('inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', isOn ? 'bg-primary text-white' : 'bg-primary/10 text-primary')}>
                  <Icon size={21} />
                </span>
                <div className="min-w-0">
                  <p className="text-[17px] font-bold text-light-text">{p.title}</p>
                  <p className="text-[14px] font-bold text-accent-dark">{prizes[p.key]}</p>
                </div>
                {isOn && (
                  <span className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[12px] font-semibold text-primary">
                    <CheckCircle2 size={13} /> Chosen
                  </span>
                )}
              </div>
              <p className="mt-3 text-[14px] leading-relaxed text-light-text">{p.what}</p>
              <ul className="mt-2 flex-1 space-y-1 text-[13px] text-light-text-muted">
                <li>⏱ {p.time}</li>
                <li>🏅 {p.also}</li>
              </ul>
              <div className="mt-4">
                {isOn ? (
                  p.key === 'reel' ? (
                    <div className="grid gap-2 sm:grid-cols-2">
                      <a href="/dashboard?path=reel#entry" className="btn-secondary w-full">My reel entry</a>
                      <Link href="/best-reel/submit" className="btn-primary w-full">{me.reelEntered ? 'View my entry' : 'Submit my reel'}</Link>
                    </div>
                  ) : (
                    <a href="/dashboard?path=ambassador#ambassador" className="btn-secondary w-full">Open my dashboard</a>
                  )
                ) : locked ? (
                  <span className="btn-secondary w-full cursor-default opacity-70"><Lock size={15} /> Unlocks with your certificate</span>
                ) : !consentOk ? (
                  <a href="#consent" className="btn-secondary w-full opacity-80"><Lock size={15} /> After parent consent</a>
                ) : closed ? (
                  <span className="btn-secondary w-full cursor-default opacity-70">The challenge has closed</span>
                ) : (
                  <button type="button" onClick={() => choose(p.key)} disabled={Boolean(busy)} className="btn-primary w-full">
                    {busy === p.key && <Loader2 size={16} className="animate-spin" />} {p.title}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {error && <p role="alert" className="mt-3 text-[13px] font-medium text-danger">{error}</p>}
    </div>
  );
}
