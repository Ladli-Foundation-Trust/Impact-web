'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, ArrowRight, BookOpen, Copy, Check, Gift } from 'lucide-react';
import { fetchInvite } from '@/api/impact';
import { COURSES, STEPS } from '@/config/content';
import { registerUrl } from '@/config/site';
import { SafetyNote } from '@/components/Blocks';
import Reveal from '@/components/fx/Reveal';

export default function InviteLanding({ code }) {
  const [state, setState] = useState({ loading: true, invite: null });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let alive = true;
    if (!code) {
      setState({ loading: false, invite: { exists: false } });
      return undefined;
    }
    fetchInvite(code)
      .then((invite) => alive && setState({ loading: false, invite }))
      .catch(() => alive && setState({ loading: false, invite: null }));
    return () => { alive = false; };
  }, [code]);

  const { loading, invite } = state;
  const active = invite?.exists && invite.active;
  const teacher = invite?.kind === 'teacher';
  const shownCode = invite?.displayCode || invite?.referralCode;
  // An inactive or unknown code would be rejected on the main site, so send
  // those visitors to a plain signup instead.
  const signupHref = registerUrl(active ? invite.referralCode : undefined);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(invite.displayCode || invite.referralCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* visible anyway */ }
  };

  return (
    <>
      <section className="relative isolate overflow-hidden bg-primary-dark text-white">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="aurora-blob -left-20 -top-24 h-80 w-80 animate-blob bg-primary" />
          <div className="aurora-blob -right-16 top-10 h-72 w-72 animate-blob bg-accent" style={{ animationDelay: '-7s' }} />
          <div className="dot-grid absolute inset-0 opacity-40" />
        </div>
        <div className="container-x py-14 text-center md:py-20">
          <span className="mx-auto inline-flex h-16 w-16 animate-pop items-center justify-center rounded-2xl bg-white/15 text-white shadow-glow-pink">
            <Gift size={30} className="animate-float" />
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl animate-pop text-[32px] font-extrabold leading-tight tracking-[-1px] sm:text-[46px]" style={{ animationDelay: '100ms' }}>
            {loading
              ? 'You’re invited'
              : active && teacher
                ? 'Your teacher invited you to learn for free'
                : active
                  ? `${invite.name} invited you to learn for free`
                  : 'Learn a free Adobe course'}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl animate-pop text-[16px] text-white/85" style={{ animationDelay: '180ms' }}>
            Skillforall by Ladli Foundation Trust: 6 free Adobe courses with a certificate. Learn on your phone, at your own pace.
          </p>

          {!loading && active && teacher && (
            <p className="mx-auto mt-5 max-w-xl animate-pop text-[16px] font-semibold text-white">
              You are joining through {invite.name}{invite.institution ? `, ${invite.institution}` : ''}.
            </p>
          )}
          {!loading && active && (
            <div className="mx-auto mt-7 inline-flex animate-pop items-center gap-3 rounded-full border border-white/20 bg-white/10 py-2 pl-5 pr-2 backdrop-blur" style={{ animationDelay: '260ms' }}>
              <span className="text-[14px] text-white/85">{teacher ? 'Class code' : 'Referral code'}</span>
              <span className="text-[20px] font-extrabold tracking-[0.18em]">{shownCode}</span>
              <button type="button" onClick={copyCode} className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/15 hover:bg-white/25" aria-label="Copy code">
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>
          )}
          {!loading && invite?.exists && !invite.active && (
            <p className="mx-auto mt-7 flex max-w-lg items-start gap-2 rounded-xl bg-white/10 px-4 py-3 text-left text-[14px] text-white">
              <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber" />
              {invite.reason === 'owner_email'
                ? 'This referral isn’t valid because the person who shared it registered with a temporary or duplicate email. Ask them to change it to a valid email, or register without the code using your own valid email.'
                : teacher
                ? 'This class code isn’t active right now. You can still sign up and learn for free.'
                : <>{invite.name}&apos;s code isn&apos;t active yet. It starts working once they finish their own course and become an Impact Ambassador. You can still sign up and learn for free.</>}
            </p>
          )}
          {!loading && invite && !invite.exists && code && (
            <p className="mx-auto mt-7 max-w-lg rounded-xl bg-white/10 px-4 py-3 text-[14px] text-white/85">
              We couldn&apos;t find the code {code}. You can still sign up and learn for free.
            </p>
          )}

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={signupHref} className="btn-light">Register free <ArrowRight size={18} /></a>
            <Link href="/" className="btn-ghost-light">What is the Skill for All Challenge?</Link>
          </div>
          <p className="mx-auto mt-4 max-w-md text-[13px] text-white/75">
            {active
              ? 'The code is filled in for you on the sign-up page. Already have an account? Add it once from your profile before you finish your first course.'
              : 'No code needed to learn. Every course and certificate is free.'}
          </p>
        </div>
      </section>

      <section className="container-x py-14">
        <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
          <Reveal className="card p-6">
            <p className="text-[16px] font-bold text-light-text">What happens next</p>
            <ol className="mt-4 space-y-3">
              {STEPS.map((s, i) => (
                <li key={s.title} className="flex gap-3 text-[14px]">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-[12px] font-bold text-white">{i + 1}</span>
                  <span><span className="font-semibold text-light-text">{s.title}.</span> <span className="text-light-text-muted">{s.body}</span></span>
                </li>
              ))}
            </ol>
          </Reveal>
          <Reveal className="card p-6" delay={120}>
            <p className="text-[16px] font-bold text-light-text">Pick any one course</p>
            <ul className="mt-4 space-y-2">
              {COURSES.map((c) => (
                <li key={c} className="flex items-start gap-2 text-[14px] text-light-text">
                  <BookOpen size={16} className="mt-0.5 shrink-0 text-primary" /> {c}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
        <SafetyNote className="mx-auto mt-6 max-w-4xl" />
      </section>
    </>
  );
}
