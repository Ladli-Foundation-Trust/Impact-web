'use client';

// "My Rewards" for BOTH participant dashboards (Impact Ambassador and Teach
// for Impact have the same rewards, src/lib/challenge.js LEVELS +
// SPECIAL_REWARD). <MyRewards> loads GET /impact/me/documents: the level
// reached, progress to the next milestone, every soft copy (PDF download or
// the milestone that unlocks it), the physical rewards of the level reached
// and any guaranteed cash. <RewardLadder> is the full 50 → 10,000 ladder.
// Message links open it at /dashboard#rewards.

import { useEffect, useState } from 'react';
import {
  Award, BadgeCheck, CheckCircle2, Download, FileText, Gift, IndianRupee, Loader2, Lock, Medal, Package, Trophy,
} from 'lucide-react';
import { downloadMyDocument, fetchMyDocuments } from '@/api/impact';
import { Section } from '@/components/journey/Kit';
import { DOC_TYPES, HARD_COPY_NOTE, LEVELS, SPECIAL_REWARD, inr, milestonesOf, num, progressOf } from '@/lib/challenge';
import { cn } from '@/lib/cn';

// Same list, shape and wording as the backend's listDocuments, computed
// locally (dev preview only: nothing is downloadable then).
function previewDocs(count, campaign) {
  const levels = campaign.levels || LEVELS;
  const sp = campaign.specialReward || SPECIAL_REWARD;
  const { current, next, toNext } = progressOf(count, campaign);
  return {
    counted: count,
    level: current,
    next,
    toNext,
    items: Object.entries(DOC_TYPES).map(([type, title]) => {
      const level = levels.find((l) => (l.digital || []).includes(type));
      return { type, title, format: 'PDF', needs: level?.min ?? null, unlockLevel: level?.name || null, available: false, reached: Boolean(level) && count >= level.min };
    }),
    physical: current?.physical || [],
    cash: current?.cash || 0,
    special: count >= sp.min ? sp : null,
    preview: true,
  };
}

function Progress({ docs }) {
  const { counted, level, next, toNext } = docs;
  if (!next) {
    return (
      <p className="text-[14px] font-semibold text-light-text">
        You&apos;ve reached every milestone, all the way to {num(level?.min || SPECIAL_REWARD.min)}+. 🎉
      </p>
    );
  }
  const from = level?.min || 0;
  const pct = Math.max(0, Math.min(100, Math.round(((counted - from) / Math.max(1, next.min - from)) * 100)));
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-[14px] font-semibold text-light-text">
          {num(toNext)} more to <span className="text-primary">{next.name}</span>
        </p>
        <p className="text-[12px] text-light-text-muted">{num(counted)} / {num(next.min)}</p>
      </div>
      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-light-surface" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`Progress to ${next.name}`}>
        <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function SoftCopy({ item, busy, onDownload }) {
  const Icon = item.type === 'badge' ? Award : FileText;
  const open = item.available || item.reached;
  const unlocks = item.needs != null
    ? `Unlocks at ${num(item.needs)} registrations${item.unlockLevel ? ` (${item.unlockLevel})` : ''}`
    : 'Not part of the current rewards';
  return (
    <li className={cn('flex items-center gap-3 rounded-lg px-3 py-3', open ? 'bg-primary/5' : 'bg-light-surface')}>
      <span className={cn('inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full', open ? 'bg-primary text-white' : 'bg-white text-light-text-muted')}>
        {open ? <Icon size={17} /> : <Lock size={15} />}
      </span>
      <div className="min-w-0 flex-1">
        <p className={cn('text-[14px] font-semibold', open ? 'text-light-text' : 'text-light-text-muted')}>{item.title}</p>
        <p className="text-[12px] text-light-text-muted">
          {item.available ? `Soft copy · ${item.format || 'PDF'} · personalised with your name` : item.reached ? 'Reached (preview: downloads need a real count)' : unlocks}
        </p>
      </div>
      {item.available ? (
        <button
          type="button"
          onClick={() => onDownload(item)}
          disabled={Boolean(busy)}
          className="btn-primary shrink-0 px-3.5 py-2 text-[13px]"
          aria-label={`Download ${item.title} (PDF)`}
        >
          {busy === item.type ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />} Download
        </button>
      ) : null}
    </li>
  );
}

// previewCount (dev only): show the rewards as if you had that many.
export default function MyRewards({ campaign, previewCount = null, id = 'rewards' }) {
  const [real, setReal] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    fetchMyDocuments()
      .then((d) => { if (alive) { setReal(d); setLoadError(''); } })
      .catch((err) => alive && setLoadError(err.message || 'Could not load your rewards.'));
    return () => { alive = false; };
  }, []);

  const sp = campaign?.specialReward || SPECIAL_REWARD;
  const hero = (campaign?.levels || LEVELS).find((l) => l.cash > 0) || LEVELS[LEVELS.length - 1];
  const docs = previewCount != null ? previewDocs(previewCount, campaign || {}) : real;

  const download = async (item) => {
    setBusy(item.type);
    setError('');
    try {
      await downloadMyDocument(item.type, `skill-for-all-${item.type}.pdf`);
    } catch (err) {
      setError(err.message || 'Download failed. Please try again.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <Section id={id} icon={Gift} title="My Rewards · Certificates & Badges" subtitle="Unlocked by your verified registrations: learners who signed up with your code and earned their certificate.">
      {!docs ? (
        loadError
          ? <p role="alert" className="text-[13px] text-danger">{loadError}</p>
          : <p className="flex items-center gap-2 text-[13px] text-light-text-muted"><Loader2 size={15} className="animate-spin" /> Loading your rewards…</p>
      ) : (
        <div className="space-y-5">
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
            <div className="mb-3 flex flex-wrap items-center gap-3">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                {docs.level ? <BadgeCheck size={21} /> : <Lock size={18} />}
              </span>
              <div className="min-w-0">
                <p className="text-[12px] font-bold uppercase tracking-wide text-light-text-muted">Level reached</p>
                <p className="text-[18px] font-extrabold text-light-text">{docs.level ? docs.level.name : 'Not yet'}</p>
              </div>
              <p className="ml-auto text-right">
                <span className="block text-[22px] font-extrabold leading-none text-primary">{num(docs.counted)}</span>
                <span className="text-[12px] text-light-text-muted">verified registrations</span>
              </p>
            </div>
            <Progress docs={docs} />
          </div>

          <div>
            <p className="mb-2 text-[14px] font-bold text-light-text">Soft copies (PDF)</p>
            <ul className="space-y-2">
              {docs.items.map((item) => <SoftCopy key={item.type} item={item} busy={busy} onDownload={download} />)}
            </ul>
            {error ? <p role="alert" className="mt-2 text-[13px] text-danger">{error}</p> : null}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg bg-light-surface p-4">
              <p className="flex items-center gap-2 text-[14px] font-bold text-light-text"><Package size={16} className="text-primary" /> Physical rewards</p>
              {docs.physical?.length ? (
                <>
                  <ul className="mt-2 space-y-1">
                    {docs.physical.map((p) => (
                      <li key={p} className="flex items-start gap-2 text-[13px] text-light-text">
                        {/trophy/i.test(p) ? <Trophy size={14} className="mt-0.5 shrink-0 text-primary" /> : /medal/i.test(p) ? <Medal size={14} className="mt-0.5 shrink-0 text-primary" /> : <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-primary" />}
                        {/medal|trophy/i.test(p) ? p : `${p} (hard copy)`}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-[12px] font-semibold text-light-text-muted">Delivered to your registered home address.</p>
                </>
              ) : (
                <p className="mt-2 text-[13px] text-light-text-muted">
                  Start at 500 registrations (Impact Leader): a medal and hard copies of your certificates and LOR. {HARD_COPY_NOTE}
                </p>
              )}
            </div>

            <div className="rounded-lg bg-light-surface p-4">
              <p className="flex items-center gap-2 text-[14px] font-bold text-light-text"><IndianRupee size={16} className="text-primary" /> Guaranteed cash</p>
              <ul className="mt-2 space-y-2 text-[13px]">
                <li className="flex items-start gap-2">
                  {docs.cash > 0 || docs.special ? <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-success" /> : <Lock size={14} className="mt-0.5 shrink-0 text-light-text-muted" />}
                  <span className={docs.cash > 0 || docs.special ? 'font-semibold text-light-text' : 'text-light-text-muted'}>
                    Guaranteed {inr(hero.cash)} at {num(hero.min)} registrations ({hero.name})
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  {docs.special ? <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-success" /> : <Lock size={14} className="mt-0.5 shrink-0 text-light-text-muted" />}
                  <span className={docs.special ? 'font-semibold text-light-text' : 'text-light-text-muted'}>
                    Guaranteed {inr(sp.guaranteed)} at {num(sp.min)} registrations
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  {docs.special ? <Trophy size={15} className="mt-0.5 shrink-0 text-primary" /> : <Lock size={14} className="mt-0.5 shrink-0 text-light-text-muted" />}
                  <span className={docs.special ? 'font-semibold text-light-text' : 'text-light-text-muted'}>
                    {docs.special
                      ? `You're in the ${inr(sp.competition)} competition (highest verified count wins)`
                      : `At ${num(sp.min)}: entry to a separate ${inr(sp.competition)} competition (highest verified count wins)`}
                  </span>
                </li>
              </ul>
              <p className="mt-2 text-[12px] text-light-text-muted">Paid after verification. Winners get a payout form at the top of this dashboard.</p>
            </div>
          </div>
        </div>
      )}
    </Section>
  );
}

// The full ladder: five levels then the 10,000 Special Cash Rewards. With
// `count`, reached milestones are marked and the next shows how close you are.
export function RewardLadder({ campaign, count = null }) {
  const steps = milestonesOf(campaign || undefined);
  const nextIdx = count == null ? -1 : steps.findIndex((s) => count < s.min);
  const currentIdx = count == null ? -1 : (nextIdx === -1 ? steps.length : nextIdx) - 1;
  return (
    <div>
      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {steps.map((s, i) => {
          const reached = count != null && count >= s.min;
          const isNext = i === nextIdx;
          const rewards = s.rewards?.length ? s.rewards : String(s.reward || '').split(', ').filter(Boolean);
          return (
            <li
              key={s.key || s.name}
              className={cn(
                'card relative flex flex-col p-4',
                reached && 'border-primary/40 bg-primary/5',
                s.special && 'border-amber/50',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wide text-light-text-muted">
                  {s.special ? 'Special' : `Level ${i + 1}`}
                </span>
                {i === currentIdx ? (
                  <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">You&apos;re here</span>
                ) : reached ? <BadgeCheck size={17} className="text-primary" aria-label="Reached" /> : count != null ? <Lock size={14} className="text-light-text-muted" aria-label="Locked" /> : null}
              </div>
              <p className={cn('mt-1 text-[26px] font-extrabold leading-none', reached || count == null ? 'text-primary' : 'text-light-text-muted')}>
                {num(s.min)}+
              </p>
              <p className="text-[12px] text-light-text-muted">verified registrations</p>
              <p className="mt-2 text-[15px] font-bold text-light-text">{s.name}</p>
              {s.cash > 0 ? (
                <p className="mt-1 w-fit rounded-full bg-amber-dim px-2 py-0.5 text-[12px] font-bold text-light-text">
                  {inr(s.cash)} guaranteed
                </p>
              ) : null}
              <ul className="mt-2 flex-1 space-y-1">
                {rewards.map((r) => (
                  <li key={r} className="flex items-start gap-1.5 text-[13px] leading-snug text-light-text-muted">
                    <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-primary" /> {r}
                  </li>
                ))}
              </ul>
              {isNext ? (
                <p className="mt-3 text-[12px] font-semibold text-primary">{num(count)} / {num(s.min)} · {num(s.min - count)} to go</p>
              ) : null}
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-[12px] text-light-text-muted">
        Soft copies download from My Rewards as soon as you reach a milestone. {HARD_COPY_NOTE}
      </p>
    </div>
  );
}
