'use client';

// Impact Ambassador tools on the dashboard (journey stage A1–A11): learners
// with a copy-reminder for anyone still learning (#learners), message
// templates (#templates), the Skill Hour kit (#skill-hour), the leaderboard
// (#leaderboard) and fair play (#fair-play).

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BellRing, CheckCircle2, MessagesSquare, Presentation, Scale, Share2, Trophy, Users } from 'lucide-react';
import { fetchMyReferrals } from '@/api/impact';
import { CopyButton, Section } from '@/components/journey/Kit';
import { FAIR_PLAY, SKILL_HOUR_STEPS, inviteMessages, num, shareUrls } from '@/lib/challenge';
import { MAIN_SITE_URL, inviteUrl } from '@/config/site';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/cn';

const STAGES = {
  signed_up: { label: 'Signed up', tone: 'bg-light-surface text-light-text-muted' },
  learning: { label: 'Learning', tone: 'bg-amber-dim text-light-text' },
  counted: { label: 'Skilled ✓', tone: 'bg-primary/10 text-primary' },
  not_counted: { label: 'Not counted', tone: 'bg-error/10 text-danger' },
};

function WhatsAppButton({ text, label = 'WhatsApp' }) {
  return (
    <a
      href={shareUrls.whatsapp(text)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 rounded-full bg-[#1FA855] px-3 py-1.5 text-[12px] font-bold text-white hover:opacity-90"
    >
      <Share2 size={13} /> {label}
    </a>
  );
}

export function Learners({ code }) {
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ loading: true, data: null, error: '' });

  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true }));
    fetchMyReferrals(page)
      .then((data) => alive && setState({ loading: false, data, error: '' }))
      .catch((err) => alive && setState({ loading: false, data: null, error: err.message || 'Could not load your learners.' }));
    return () => { alive = false; };
  }, [page]);

  const { loading, data, error } = state;
  const items = data?.items || [];
  const pages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;
  const stuck = items.filter((r) => r.stage === 'signed_up' || r.stage === 'learning').length;
  const reminder = inviteMessages(code, inviteUrl(code), MAIN_SITE_URL).find((m) => m.key === 'reminder').text;

  return (
    <Section
      id="learners"
      icon={Users}
      title="People you invited"
      subtitle="A person counts when they earn their certificate. Help anyone still learning to finish."
    >
      {error ? <p className="text-[13px] text-danger">{error}</p> : null}
      {loading && !data ? <p className="text-[13px] text-light-text-muted">Loading…</p> : null}
      {data && data.total === 0 ? (
        <p className="rounded-[12px] bg-light-surface p-4 text-[14px] text-light-text">
          No one has signed up with your link yet. Share it above, or run a Skill Hour: one class, one hour, everyone registers together.
        </p>
      ) : null}
      {stuck ? (
        <div className="mb-3 flex flex-col gap-2 rounded-[12px] bg-amber-dim p-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-[13px] font-semibold text-light-text">
            <BellRing size={15} className="text-amber" />
            {stuck} {stuck === 1 ? 'learner on this page hasn’t' : 'learners on this page haven’t'} earned a certificate yet.
          </p>
          <div className="flex gap-2">
            <CopyButton text={reminder} label="Copy reminder" />
            <WhatsAppButton text={reminder} />
          </div>
        </div>
      ) : null}
      {items.length ? (
        <ul className="divide-y divide-light-border">
          {items.map((r) => {
            const s = STAGES[r.stage] || STAGES.signed_up;
            return (
              <li key={r.id} className="flex items-center gap-3 py-2.5">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-semibold text-light-text">{r.name}</span>
                  <span className="block truncate text-[12px] text-light-text-muted">
                    {r.reason || (r.stage === 'counted' ? `Certified ${formatDate(r.countedAt)}` : `Joined ${formatDate(r.signedUpAt)}`)}
                  </span>
                </span>
                <span className={cn('shrink-0 rounded-full px-2.5 py-1 text-[12px] font-semibold', s.tone)}>{s.label}</span>
              </li>
            );
          })}
        </ul>
      ) : null}
      {pages > 1 ? (
        <div className="mt-2 flex items-center justify-between border-t border-light-border pt-3 text-[13px]">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="font-semibold text-primary disabled:text-light-text-muted">Previous</button>
          <span className="text-light-text-muted">Page {page} of {pages} · {num(data.total)} total</span>
          <button type="button" disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="font-semibold text-primary disabled:text-light-text-muted">Next</button>
        </div>
      ) : null}
    </Section>
  );
}

export function Templates({ code }) {
  const link = inviteUrl(code);
  const templates = inviteMessages(code, link, MAIN_SITE_URL).filter((m) => m.key !== 'reminder');
  return (
    <Section id="templates" icon={MessagesSquare} title="Message templates" subtitle="Copy, paste, send. Your link is already in them.">
      <div className="grid gap-3 md:grid-cols-3">
        {templates.map((t) => (
          <div key={t.key} className="flex flex-col rounded-[12px] border border-light-border p-3">
            <p className="text-[12px] font-bold uppercase tracking-wider text-light-text-muted">{t.label}</p>
            <p className="mt-1.5 flex-1 whitespace-pre-line text-[13px] leading-relaxed text-light-text">{t.text}</p>
            <div className="mt-3 flex gap-2">
              <CopyButton text={t.text} />
              {t.key === 'linkedin' ? (
                <a
                  href={shareUrls.linkedin(link)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-[#0A66C2] px-3 py-1.5 text-[12px] font-bold text-white"
                >
                  <Share2 size={13} /> LinkedIn
                </a>
              ) : (
                <WhatsAppButton text={t.text} />
              )}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

export function SkillHour() {
  return (
    <Section
      id="skill-hour"
      icon={Presentation}
      title="Skill Hour kit"
      subtitle="The fastest way to skill people: one class, one hour, everyone registers together."
    >
      <ol className="grid gap-3 md:grid-cols-2">
        {SKILL_HOUR_STEPS.map((s, i) => (
          <li key={s.title} className="flex gap-3 rounded-[12px] bg-light-surface p-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-[12px] font-bold text-white">{i + 1}</span>
            <span>
              <span className="block text-[14px] font-bold text-light-text">{s.title}</span>
              <span className="block text-[13px] leading-snug text-light-text-muted">{s.body}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-[13px] text-light-text-muted">
        Tip: download your poster below in the “Instagram post” size and print it, or put your QR code on the projector.
      </p>
    </Section>
  );
}

export function AmbassadorBoardSection({ me, board }) {
  const top = board?.ambassadors || [];
  return (
    <Section id="leaderboard" icon={Trophy} title="Leaderboard" subtitle="Top Impact Ambassadors. Provisional until verification.">
      {top.length ? (
        <ol className="divide-y divide-light-border">
          {top.map((a) => (
            <li key={`${a.rank}-${a.name}`} className="flex items-center gap-3 py-2.5">
              <span className="w-8 text-center text-[14px] font-extrabold text-primary">#{a.rank}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-semibold text-light-text">{a.name}</span>
                <span className="block truncate text-[12px] text-light-text-muted">{[a.level, a.institution, a.state].filter(Boolean).join(' · ')}</span>
              </span>
              <span className="text-[14px] font-bold text-light-text">{num(a.count)}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-[13px] text-light-text-muted">The first leaderboard appears once people start earning certificates.</p>
      )}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        {me.rank ? <p className="text-[13px] font-semibold text-light-text">You’re #{num(me.rank)} with {num(me.counts?.counted)} people skilled.</p> : <span />}
        <Link href="/leaderboard" className="text-[13px] font-bold text-primary hover:underline">Full leaderboard →</Link>
      </div>
    </Section>
  );
}

export function FairPlay() {
  return (
    <Section id="fair-play" icon={Scale} title="Fair play">
      <ul className="space-y-1.5">
        {FAIR_PLAY.map((r) => (
          <li key={r} className="flex items-start gap-2 text-[13px] leading-snug text-light-text">
            <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-primary" /> {r}
          </li>
        ))}
      </ul>
    </Section>
  );
}
