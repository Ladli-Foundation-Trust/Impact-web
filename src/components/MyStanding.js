'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, CheckCircle2, Circle, ArrowRight } from 'lucide-react';
import { lookupStanding } from '@/api/impact';
import { formatNumber, formatDate, timeAgo } from '@/lib/format';
import { useAgeBand } from '@/components/LiveStats';
import { useAuth } from '@/components/AuthProvider';
import { ageRange } from '@/config/content';
import { coursesUrl, learningUrl } from '@/config/site';

// The steps that switch a code on (backend: sharerSteps), with what to do.
const STEP_COPY = {
  enroll: { label: 'Start a free course', action: 'Pick a course', href: coursesUrl, external: true },
  certificate: { label: 'Earn your certificate', action: 'Continue learning', href: learningUrl, external: true },
  ambassador: {
    label: 'Choose “Become an Impact Ambassador” on your dashboard (under 18: a parent gives consent)',
    action: 'Open dashboard',
    href: '/dashboard',
  },
  teacher_active: { label: 'Teacher account approved', action: 'Open dashboard', href: '/dashboard' },
};

// What a learner can do about each reason they are not counted yet.
const LEARNER_FIX = {
  awaiting_certificate: { tip: 'Finish your course and earn your first certificate.', href: learningUrl },
  needs_dob: { tip: 'Add your date of birth on your Skillforall profile.', href: learningUrl },
  needs_email_verification: { tip: 'Verify your email: log in to Skillforall and enter the code we email you.', href: learningUrl },
  needs_phone: { tip: 'Add your mobile number on your Skillforall profile.', href: learningUrl },
};

// One plain sentence on why the count is what it is.
function whyLine(r) {
  const b = r.breakdown;
  if (!b) return null;
  if (!r.codeActive && b.invited === 0) {
    return 'This code isn’t switched on yet, so friends can’t sign up with it. Finish the steps below first.';
  }
  if (!r.codeActive) {
    return 'This code is switched off right now, so new friends can’t sign up with it. Finish the steps below to switch it back on.';
  }
  if (r.sharer?.staff && b.invited === 0) return 'Team account: this code is always active. No one has signed up with it yet.';
  if (b.invited === 0) return 'Your code is active, but no one has signed up with it yet. Share your invite link to get started.';
  if (b.counted === 0) {
    return `${formatNumber(b.invited)} ${b.invited === 1 ? 'person has' : 'people have'} signed up with this code, but none has finished every step yet. See what is holding them up below.`;
  }
  if (b.counted === b.invited) return 'Everyone who signed up with this code is counted. Nice work!';
  return `${formatNumber(b.counted)} of the ${formatNumber(b.invited)} people who signed up with this code are counted.`;
}

function StepLink({ step }) {
  const cls = 'inline-flex items-center gap-1 text-[13px] font-semibold text-primary hover:underline';
  return step.external ? (
    <a href={step.href} target="_blank" rel="noopener noreferrer" className={cls}>{step.action} <ArrowRight size={13} /></a>
  ) : (
    <Link href={step.href} className={cls}>{step.action} <ArrowRight size={13} /></Link>
  );
}

// "Your code" checklist: what is done and the one thing to do next.
function CodeSteps({ sharer }) {
  if (!sharer) return null;
  if (sharer.staff) return null; // explained in whyLine
  const nextIdx = sharer.steps.findIndex((s) => !s.done);
  const doneCount = sharer.steps.filter((s) => s.done).length;
  return (
    <div className="mt-3 rounded-lg bg-white p-3">
      <p className="text-[12px] font-semibold uppercase tracking-wide text-light-text-muted">
        Code status · {doneCount} of {sharer.steps.length} steps done
      </p>
      <ol className="mt-2 space-y-2">
        {sharer.steps.map((s, i) => {
          const copy = STEP_COPY[s.key] || { label: s.key };
          const isNext = i === nextIdx;
          return (
            <li key={s.key} className="flex items-start gap-2 text-[13px]">
              {s.done
                ? <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-success" />
                : <Circle size={16} className={`mt-0.5 shrink-0 ${isNext ? 'text-primary' : 'text-light-text-muted'}`} />}
              <div className="flex-1">
                <span className={s.done ? 'text-light-text-muted line-through' : isNext ? 'font-semibold text-light-text' : 'text-light-text-muted'}>
                  {copy.label}
                </span>
                {isNext && copy.href && <div className="mt-0.5"><StepLink step={copy} /></div>}
              </div>
            </li>
          );
        })}
      </ol>
      {nextIdx === -1 && <p className="mt-2 text-[13px] font-semibold text-success">Your code is active. Every friend who signs up with it can count.</p>}
    </div>
  );
}

// Only for the logged-in person looking up themselves: their side as a learner.
function LearnerSelf({ self }) {
  if (!self?.invited) return null;
  const fix = LEARNER_FIX[self.reason];
  const who = self.invitedBy || 'your friend';
  return (
    <div className="mt-3 rounded-lg bg-white p-3">
      <p className="text-[12px] font-semibold uppercase tracking-wide text-light-text-muted">You as a learner</p>
      <p className="mt-1 text-[13px] text-light-text">
        You signed up with <span className="font-semibold">{who}</span>’s code.{' '}
        {self.status === 'counted' && <>You are counted for them. Thank you!</>}
        {self.status === 'pending' && <>You’ll count for them once you finish this: <span className="font-semibold">{self.reasonLabel}</span>.</>}
        {self.status === 'rejected' && <>You can’t be counted for them: {self.reasonLabel}.</>}
      </p>
      {self.status === 'pending' && fix && (
        <p className="mt-1 text-[13px] text-light-text-muted">
          {fix.tip}{' '}
          <a href={fix.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:underline">Go to Skillforall</a>
        </p>
      )}
    </div>
  );
}

function Mini({ value, label, tone }) {
  return (
    <div className="rounded-lg bg-white p-3">
      <p className={`text-[20px] font-extrabold leading-none ${tone}`}>{formatNumber(value)}</p>
      <p className="mt-1 text-[12px] text-light-text-muted">{label}</p>
    </div>
  );
}

// Team (staff) codes: not part of the prize race, so no ledger. Show what the
// code did before and during the challenge window instead (backend: team).
function TeamCounts({ team }) {
  const from = formatDate(team.from);
  const to = formatDate(team.to);
  return (
    <div className="rounded-xl bg-light-surface p-4 sm:col-span-2">
      <p className="text-[13px] font-semibold text-light-text">Team account</p>
      <p className="mt-1 text-[14px] text-light-text">
        This is a Ladli Foundation team code. Team codes aren’t part of the prize race, so they don’t get a rank or a level.
        The numbers below show what this code achieved during the challenge ({from} to {to}).
      </p>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Mini value={team.before.signedUp} label={`Joined before ${from}`} tone="text-light-text-muted" />
        <Mini value={team.during.signedUp} label="Joined during the challenge" tone="text-light-text" />
        <Mini value={team.during.enrolled} label="Of those, enrolled" tone="text-light-text" />
        <Mini value={team.during.certified} label="Of those, certified" tone="text-primary" />
      </div>

      <p className="mt-3 text-[13px] text-light-text-muted">
        Before: people who signed up with this code before the challenge began. They aren’t included in the challenge numbers.
        During: people who signed up with it from {from}, and how many have since started a course and earned a certificate.
        Team numbers skip the ambassador checks (age, verified email, mobile number), so they aren’t comparable to the leaderboard.
        They update every few minutes.
      </p>
    </div>
  );
}

// Breakdown under the two result cards: counts by status, the reasons
// people are waiting or not counted, and the counting rules.
function HowCounted({ r }) {
  const band = useAgeBand();
  const { isAuthed } = useAuth() || {};
  const b = r.breakdown;
  if (r.team) return <TeamCounts team={r.team} />;
  if (!b) return null;
  const waiting = r.reasons.filter((x) => x.status === 'pending');
  const notCounted = r.reasons.filter((x) => x.status === 'rejected');
  return (
    <div className="rounded-xl bg-light-surface p-4 sm:col-span-2">
      <p className="text-[13px] font-semibold text-light-text">How this count works</p>
      <p className="mt-1 text-[14px] text-light-text">{whyLine(r)}</p>

      <CodeSteps sharer={r.sharer} />
      <LearnerSelf self={r.self} />

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Mini value={b.invited} label="Signed up with code" tone="text-light-text" />
        <Mini value={b.counted} label="Counted" tone="text-primary" />
        <Mini value={b.pending} label="Waiting" tone="text-light-text" />
        <Mini value={b.rejected} label="Not counted" tone="text-light-text-muted" />
      </div>

      {(waiting.length > 0 || notCounted.length > 0) && (
        <p className="mt-3 text-[13px] text-light-text-muted">
          People waiting can fix this themselves: ask them to log in to Skillforall and finish what’s listed.
          They can also check here with their own email while logged in.
        </p>
      )}
      {(waiting.length > 0 || notCounted.length > 0) && (
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {[['Waiting on', waiting], ['Not counted because', notCounted]].map(([title, list]) => list.length > 0 && (
            <div key={title}>
              <p className="text-[12px] font-semibold uppercase tracking-wide text-light-text-muted">{title}</p>
              <ul className="mt-1 space-y-1 text-[13px] text-light-text">
                {list.map((x) => (
                  <li key={x.reason} className="flex justify-between gap-3">
                    <span>{x.label}</span>
                    <span className="font-semibold tabular-nums">{formatNumber(x.n)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {!r.self && !isAuthed && (
        <p className="mt-3 text-[13px] text-light-text-muted">
          Signed up with a friend’s code? <Link href="/login" className="font-semibold text-primary hover:underline">Log in</Link> and
          check your own email here to see if you count for them yet.
        </p>
      )}

      <details className="mt-3 text-[13px] text-light-text-muted">
        <summary className="cursor-pointer font-semibold text-light-text">When does someone count?</summary>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          <div>
            <p className="font-semibold text-light-text">If you’re sharing your code</p>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              <li>Earn your own certificate first.</li>
              <li>
                {r.track === 'teacher'
                  ? 'Your teacher account must be approved.'
                  : 'Choose “Become an Impact Ambassador” on your dashboard (under 18: a parent gives consent).'}
              </li>
              <li>Until then, your code isn’t accepted at sign-up. Friends who signed up without it can add it on their Skillforall profile before they earn their certificate.</li>
              <li>Share your invite link: it fills in your code for them.</li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-light-text">If you signed up with a code</p>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              <li>Enter the code when you sign up, or add it on your Skillforall profile before you earn your certificate. Once added, it can’t be changed.</li>
              <li>Earn your first certificate during the challenge, after entering the code.</li>
              <li>Be aged {ageRange(band)}, with your date of birth on your profile.</li>
              <li>Verify your email and add a mobile number not used by another account.</li>
            </ul>
          </div>
        </div>
        <p className="mt-2">Counts and ranks update every few minutes.</p>
      </details>
    </div>
  );
}

// Leaderboard page: type your email or referral code to see how many people
// you have skilled and where you stand. Shows only your public name.
export default function MyStanding() {
  const [q, setQ] = useState('');
  const [state, setState] = useState({ loading: false, result: null, error: '' });

  const onSubmit = async (e) => {
    e.preventDefault();
    const value = q.trim();
    if (!value) {
      setState({ loading: false, result: null, error: 'Enter your email or referral code.' });
      return;
    }
    setState({ loading: true, result: null, error: '' });
    try {
      setState({ loading: false, result: await lookupStanding(value), error: '' });
    } catch (err) {
      const error = err?.status === 429
        ? 'Too many searches. Please try again in a few minutes.'
        : 'Couldn’t check right now. Please try again.';
      setState({ loading: false, result: null, error });
    }
  };

  const r = state.result;
  const board = r?.track === 'teacher' ? 'teachers' : 'Impact Ambassadors';

  return (
    <div className="card p-5">
      <p className="eyebrow flex items-center gap-1.5"><Search size={14} /> Find your standing</p>
      <form onSubmit={onSubmit} noValidate className="mt-3 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="standing-q" className="sr-only">Email or referral code</label>
        <input
          id="standing-q"
          type="text"
          autoComplete="email"
          placeholder="Your email or referral code"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="w-full rounded-[10px] border border-light-border px-3 py-3 text-[15px] outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        <button type="submit" className="btn-primary shrink-0" disabled={state.loading}>
          {state.loading ? 'Checking…' : 'Check'}
        </button>
      </form>

      <div aria-live="polite">
        {state.error && <p role="alert" className="mt-3 text-[14px] text-danger">{state.error}</p>}
        {r && !r.found && (
          <p className="mt-3 text-[14px] text-light-text-muted">
            We couldn’t find anyone with that email or referral code. Check it and try again.
          </p>
        )}
        {r?.found && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-light-surface p-4">
              <p className="text-[13px] text-light-text-muted">
                {r.name} · {r.team ? 'certified during the challenge' : 'people skilled'}
              </p>
              <p className="mt-1 text-[28px] font-extrabold text-primary">{formatNumber(r.peopleSkilled)}</p>
              {r.level && <p className="text-[13px] font-semibold text-light-text">{r.level}</p>}
            </div>
            <div className="rounded-xl bg-light-surface p-4">
              <p className="text-[13px] text-light-text-muted">Current standing</p>
              {r.team ? (
                <p className="mt-1 text-[14px] text-light-text-muted">
                  Not ranked. Team accounts aren’t part of the prize race.
                </p>
              ) : r.rank ? (
                <>
                  <p className="mt-1 text-[28px] font-extrabold text-light-text">#{formatNumber(r.rank)}</p>
                  <p className="text-[13px] text-light-text-muted">of {formatNumber(r.totalRanked)} {board}</p>
                </>
              ) : (
                <p className="mt-1 text-[14px] text-light-text-muted">
                  Not ranked yet. You get a rank once someone you invited earns their certificate.
                </p>
              )}
            </div>
            <HowCounted r={r} />
            {r.rankUpdatedAt && (
              <p className="text-[12px] text-light-text-muted sm:col-span-2">
                Provisional · rank updated {timeAgo(r.rankUpdatedAt)}. Final counts are set after verification.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
