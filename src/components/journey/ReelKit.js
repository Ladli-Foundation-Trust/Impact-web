'use client';

// Best Reel on the Impact dashboard (journey stage B1–B8): the entry and its
// status (with the entry ID and share buttons), the starter kit, hooks, rules
// and the reel leaderboard. The entry form itself is /best-reel/submit.
// Section ids are the ones message links use: #entry #share #starter-kit
// #hooks #rules #leaderboard.

import Link from 'next/link';
import {
  AlertTriangle, CheckCircle2, Clapperboard, ExternalLink, Film, Hash, Lightbulb, ListChecks, Send, Share2, Trophy,
} from 'lucide-react';
import { CopyButton, Section } from '@/components/journey/Kit';
import {
  HASHTAGS, INSTAGRAM_HANDLE, REEL_CHECKLIST, REEL_HOOKS, REEL_MARKS, REEL_SCRIPTS, REEL_TEMPLATES_URL,
  campaignOf, fmtDate, inr, shareUrls,
} from '@/lib/challenge';
import { cn } from '@/lib/cn';

const STATUS = {
  submitted: { label: 'Received, under review', tone: 'bg-amber-dim', Icon: Film },
  valid: { label: 'Accepted: your reel is in the challenge', tone: 'bg-success/15', Icon: CheckCircle2 },
  disqualified: { label: 'Not accepted', tone: 'bg-danger/10', Icon: AlertTriangle },
};

function EntryStatus({ entry, reviewDays }) {
  const s = STATUS[entry.status] || STATUS.submitted;
  const shareText = `My reel is in the #SkillForAllChallenge by Ladli Foundation! Watch, like and share: ${entry.url}`;
  return (
    <div className="space-y-3">
      <div className={cn('flex items-start gap-3 rounded-[14px] p-4', s.tone)}>
        <s.Icon size={20} className="mt-0.5 shrink-0 text-primary" />
        <div className="min-w-0 text-light-text">
          <p className="text-[15px] font-bold">{s.label}</p>
          <p className="mt-0.5 text-[13px] text-light-text-muted">
            {entry.entryId ? <>Entry ID <span className="font-bold tracking-wide text-light-text">{entry.entryId}</span> · </> : null}
            submitted {fmtDate(entry.submittedAt || entry.updatedAt)}
          </p>
          {entry.status === 'submitted' ? (
            <p className="mt-1 text-[13px] text-light-text-muted">We check every entry within {reviewDays} days. Keep your reel public until results.</p>
          ) : null}
          {entry.status === 'disqualified' && entry.disqualifyReason ? (
            <p className="mt-1 text-[13px] font-medium text-danger">Reason: {entry.disqualifyReason}</p>
          ) : null}
          {entry.status === 'valid' ? (
            <p className="mt-1 text-[13px] text-light-text-muted">
              The top 50 reels get up to 30 extra marks for shares, saves and comments. Share it everywhere!
            </p>
          ) : null}
        </div>
      </div>
      <div className="flex scroll-mt-24 flex-wrap items-center gap-2" id="share">
        <a
          href={entry.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-4 py-2 text-[13px] font-bold text-primary hover:bg-primary/15"
        >
          <ExternalLink size={14} /> Open my reel
        </a>
        <a
          href={shareUrls.whatsapp(shareText)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#1FA855] px-4 py-2 text-[13px] font-bold text-white hover:opacity-90"
        >
          <Share2 size={14} /> Share on WhatsApp
        </a>
        <CopyButton text={shareText} label="Copy share message" className="py-2" />
        <Link href="/best-reel/submit" className="text-[13px] font-semibold text-light-text-muted underline-offset-2 hover:text-light-text hover:underline">
          {entry.status === 'submitted' ? 'Edit entry' : 'View entry'}
        </Link>
      </div>
    </div>
  );
}

export default function ReelKit({ me, reel, reelError, board }) {
  const campaign = campaignOf(me);
  const entry = reel?.entry;
  const formState = reel?.form?.state;
  const blocked = me.consent?.ok === false
    ? 'Your parent’s consent is needed before you can enter. See the box at the top of this page.'
    : reel && reel.ageEligible === false
      ? `Best Reel is for entrants aged ${reel.ageMin} to ${reel.ageMax} on 8 Dec 2026. Check the date of birth on your Skillforall profile.`
      : formState === 'upcoming'
        ? `The entry form opens on ${fmtDate(reel.form.opensAt)}. Make your reel now!`
        : formState === 'closed'
          ? 'Best Reel entries are closed.'
          : null;
  const topReels = board?.reels || [];

  return (
    <div id="reel" className="scroll-mt-24 space-y-4">
      <div className="rounded-[18px] bg-primary-dark p-5 text-white sm:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-accent">Best Reel</p>
        <h2 className="mt-1 text-[22px] font-extrabold leading-tight sm:text-[26px]">
          One 50 to 90 second reel. Win up to {inr(campaign.reelPrize)}.
        </h2>
        <ol className="mt-4 grid gap-2 text-[13px] sm:grid-cols-4">
          {['Open the starter kit', 'Post it publicly with the hashtags', 'Submit the link + certificate no.', 'Keep it public and share it'].map((s, i) => (
            <li key={s} className="flex items-center gap-2 rounded-[10px] bg-white/10 px-3 py-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-bold text-primary-dark">{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
        {campaign.endAt ? <p className="mt-3 text-[12px] text-white/75">Last date: {fmtDate(campaign.endAt)}, 11:59 pm</p> : null}
      </div>

      <Section id="entry" icon={Send} title="Your entry" subtitle="The link to your public reel and your certificate number.">
        {reelError ? <p className="text-[13px] text-danger">{reelError}</p> : null}
        {!reel && !reelError ? <p className="text-[13px] text-light-text-muted">Loading…</p> : null}
        {reel && entry ? <EntryStatus entry={entry} reviewDays={campaign.reviewDays} /> : null}
        {reel && !entry ? (
          blocked ? (
            <p className="rounded-[12px] bg-light-surface p-4 text-[14px] text-light-text">{blocked}</p>
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[14px] text-light-text">You haven’t entered yet. It takes 2 minutes once your reel is posted.</p>
              <Link href="/best-reel/submit" className="btn-primary"><Send size={16} /> Submit my reel</Link>
            </div>
          )
        ) : null}
      </Section>

      <Section id="starter-kit" icon={Clapperboard} title="Reel starter kit" subtitle="Script ideas, free templates, hashtags and the judging marks.">
        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <p className="mb-2 text-[13px] font-bold text-light-text">How the jury marks it (100)</p>
            <ul className="space-y-1.5">
              {REEL_MARKS.map((m) => (
                <li key={m.label} className="flex items-center gap-3 text-[13px] text-light-text">
                  <span className="w-9 shrink-0 rounded-full bg-primary/10 py-0.5 text-center text-[12px] font-bold text-primary">{m.marks}</span>
                  {m.label}
                </li>
              ))}
            </ul>
            <div className="mt-4 rounded-[12px] bg-light-surface p-3">
              <p className="flex items-center gap-1.5 text-[13px] font-bold text-light-text"><Hash size={14} className="text-primary" /> Hashtags and tag</p>
              <p className="mt-1 text-[13px] text-light-text">{HASHTAGS.join(' ')} · tag {INSTAGRAM_HANDLE}</p>
              <CopyButton text={`${HASHTAGS.join(' ')} ${INSTAGRAM_HANDLE}`} label="Copy" className="mt-2" />
            </div>
            <a
              href={REEL_TEMPLATES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-bold text-primary hover:underline"
            >
              Free Adobe Express templates (search “reel”) <ExternalLink size={13} />
            </a>
          </div>
          <div className="space-y-3">
            {REEL_SCRIPTS.map((s) => (
              <div key={s.title} className="rounded-[12px] border border-light-border p-3">
                <p className="text-[13px] font-bold text-light-text">Script: {s.title}</p>
                <ul className="mt-1.5 space-y-1">
                  {s.beats.map((b) => <li key={b} className="text-[12px] leading-snug text-light-text-muted">{b}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section id="hooks" icon={Lightbulb} title="Hooks to start with" subtitle="The first 3 seconds decide if people keep watching.">
        <ul className="space-y-2">
          {REEL_HOOKS.map((h) => (
            <li key={h} className="flex items-center justify-between gap-3 rounded-[12px] bg-light-surface px-3 py-2.5">
              <span className="text-[14px] font-medium text-light-text">“{h}”</span>
              <CopyButton text={h} />
            </li>
          ))}
        </ul>
      </Section>

      <Section id="rules" icon={ListChecks} title="Rules checklist">
        <ul className="grid gap-2 sm:grid-cols-2">
          {REEL_CHECKLIST.map((r) => (
            <li key={r} className="flex items-start gap-2 text-[13px] leading-snug text-light-text">
              <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-primary" /> {r}
            </li>
          ))}
        </ul>
      </Section>

      <Section id="reel-leaderboard" icon={Trophy} title="Most-engaged reels" subtitle="Updated as the jury records engagement.">
        {topReels.length ? (
          <ol className="divide-y divide-light-border">
            {topReels.map((r) => (
              <li key={`${r.rank}-${r.url}`} className="flex items-center gap-3 py-2.5">
                <span className="w-7 text-center text-[14px] font-extrabold text-primary">#{r.rank}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-semibold text-light-text">{r.name}</span>
                  <span className="block truncate text-[12px] text-light-text-muted">{[r.institution, r.state].filter(Boolean).join(' · ')}</span>
                </span>
                <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-[12px] font-bold text-primary hover:underline">Watch</a>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-[13px] text-light-text-muted">No reels on the board yet. Yours could be the first!</p>
        )}
      </Section>
    </div>
  );
}
