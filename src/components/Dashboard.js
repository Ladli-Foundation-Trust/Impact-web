'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Clock, HeartHandshake, Loader2, Lock, LogOut, RefreshCw, ShieldCheck, Trophy, Users, XCircle } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { fetchLeaderboard, fetchMyImpact, fetchMyReel } from '@/api/impact';
import ShareKit from '@/components/ShareKit';
import Confetti from '@/components/fx/Confetti';
import { WinningsSection } from '@/components/DashboardExtras';
import { SafetyNote } from '@/components/Blocks';
import MyRewards, { RewardLadder } from '@/components/rewards/MyRewards';
import { CertificateCard, ChoosePath, ConsentCard } from '@/components/JourneyCards';
import ReelKit from '@/components/journey/ReelKit';
import { AmbassadorBoardSection, FairPlay, Learners } from '@/components/journey/AmbassadorKit';
import PosterStudio from '@/components/journey/PosterStudio';
import TeamFunnel from '@/components/TeamFunnel';
import Preferences from '@/components/journey/Preferences';
import { HASHTAGS, campaignOf, inr, prizeLine, progressOf } from '@/lib/challenge';
import { coursesUrl, inviteUrl, learningUrl } from '@/config/site';
import { formatDate, formatNumber, timeAgo } from '@/lib/format';
import { cn } from '@/lib/cn';

function Stat({ Icon, value, label, sub }) {
  return (
    <div className="card p-4">
      <Icon size={18} className="text-primary" />
      <p className="mt-2 text-[26px] font-extrabold leading-none text-light-text">{value}</p>
      <p className="mt-1 text-[13px] text-light-text-muted">{label}</p>
      {sub && <p className="mt-1 text-[11px] text-light-text-muted">{sub}</p>}
    </div>
  );
}

// Dev-only preview: /dashboard?preview=60 pretends you have skilled 60
// people, so badges, the ladder and the documents list can be checked
// without real referrals. Ignored in production builds.
function previewCount() {
  if (process.env.NODE_ENV === 'production' || typeof window === 'undefined') return null;
  const raw = new URLSearchParams(window.location.search).get('preview');
  if (raw == null) return null;
  const n = Math.floor(Number(raw));
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function applyPreview(data, n) {
  const { current, next, toNext } = progressOf(n, campaignOf(data));
  const perPerson = data.campaign.volunteerHoursPerPerson || 1;
  return {
    ...data,
    certified: true,
    counts: { ...data.counts, counted: n },
    volunteerHours: n * perPerson,
    level: { current, next, toNext },
  };
}

function NextLevel({ me }) {
  const { current, next, toNext } = me.level;
  const sp = campaignOf(me).specialReward;
  if (!next) {
    return (
      <div className="card p-5">
        <p className="text-[15px] font-bold text-light-text">You&apos;ve reached {formatNumber(sp.min)}+ verified registrations! 🎉</p>
        <p className="mt-1 text-[14px] text-light-text-muted">
          {current?.name ? `All ${current.name} rewards are yours, and you’re` : 'You’re'} in the race for the top 10 cash prizes ({prizeLine(sp)}).
          The highest counts win, so keep going. See <a href="#rewards" className="font-semibold text-primary">My Rewards</a>.
        </p>
      </div>
    );
  }
  const from = current?.min || 0;
  const pct = Math.min(100, Math.round(((me.counts.counted - from) / (next.min - from)) * 100));
  return (
    <div className="card p-5">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[15px] font-bold text-light-text">
          {formatNumber(toNext)} more to <span className="text-primary">{next.name}</span>
        </p>
        <p className="text-[13px] text-light-text-muted">{formatNumber(me.counts.counted)} / {formatNumber(next.min)}+</p>
      </div>
      <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-light-surface" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-2 text-[13px] text-light-text-muted">Unlocks: {next.reward || (next.rewards || []).join(', ')}</p>
    </div>
  );
}

// One "I've reached <level>" badge poster per level. A level's poster unlocks
// once your verified registrations reach it; the rest show what unlocks them.
function levelPosters(me) {
  const tags = HASHTAGS.join(' ');
  const link = inviteUrl(me.referralCode);
  const count = me.counts?.counted || 0;
  const campaign = campaignOf(me);
  const top = campaign.specialReward?.min || 10000;
  const levels = campaign.levels.map((lvl, i) => ({
    kind: 'level',
    id: `level-${i + 1}`,
    label: lvl.name,
    locked: count >= lvl.min ? null : `Unlocks at ${formatNumber(lvl.min)}+ verified registrations`,
    data: {
      name: me.fullName,
      level: lvl.name,
      levelNo: i + 1,
      levelShort: `${formatNumber(lvl.min)}+`,
      min: lvl.min,
      count,
      link,
    },
    caption: `I’ve reached ${lvl.name} (Level ${i + 1}) as an Impact Ambassador in the Skill for All Challenge by Ladli Foundation! ${formatNumber(lvl.min)}+ people skilled with free Adobe courses. Learn free with me: ${link}\n\n${tags}`,
    shareUrl: link,
  }));
  // The top milestone (10,000+): not a level, but the badge for the cash race.
  levels.push({
    kind: 'level',
    id: 'level-top',
    label: `${formatNumber(top)}+ Club`,
    locked: count >= top ? null : `Unlocks at ${formatNumber(top)}+ verified registrations`,
    data: {
      name: me.fullName,
      level: `the ${formatNumber(top)}+ Club`,
      kicker: 'TOP MILESTONE UNLOCKED',
      levelShort: `${formatNumber(top)}+`,
      min: top,
      count,
      link,
    },
    caption: `I’ve crossed ${formatNumber(top)}+ verified registrations as an Impact Ambassador in the Skill for All Challenge by Ladli Foundation! ${formatNumber(top)}+ people skilled with free Adobe courses. Learn free with me: ${link}\n\n${tags}`,
    shareUrl: link,
  });
  return levels;
}

function LevelPosters({ me }) {
  const posters = levelPosters(me);
  const reached = posters.filter((p) => !p.locked);
  const initial = reached[reached.length - 1]?.id;
  return (
    <section id="posters" className="scroll-mt-24">
      <p className="text-[18px] font-bold text-light-text">Share your level badge</p>
      <p className="mb-3 mt-0.5 text-[14px] text-light-text-muted">
        A ready-made badge for every level, sized for LinkedIn and Instagram. Each one unlocks when you reach that level.
      </p>
      <PosterStudio posters={posters} initialKind={initial} />
    </section>
  );
}

// Ladli Foundation team (staff) accounts, e.g. LFT codes: their code always
// works but is not part of the prize race, so there are no challenge counts,
// levels or rank. Show the same funnel as "Find your standing" on the
// leaderboard page, which matches the admin dashboard (backend: me.team), the
// share link and everyone who joined through the code during the challenge.
function TeamImpact({ me }) {
  const { team } = me;
  const from = formatDate(team.from);
  const to = formatDate(team.to);
  return (
    <div id="team" className="scroll-mt-24 space-y-6">
      <div className="card p-5">
        <p className="flex items-center gap-2 text-[18px] font-bold text-light-text">
          <ShieldCheck size={20} className="text-primary" /> Team account
        </p>
        <p className="mt-2 text-[14px] text-light-text">
          This is a Ladli Foundation team code. Team codes aren’t part of the prize race, so they don’t get a rank, a level or rewards.
          The numbers below show everyone who joined through your code: before the challenge, during it ({from} to {to}), and in total.
        </p>
      </div>

      <ShareKit code={me.referralCode} firstName={me.firstName} />

      {team.allTime && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat Icon={Users} value={formatNumber(team.allTime.signups)} label="Signups, all time" sub={`${formatNumber(team.before.signups)} before ${from}`} />
          <Stat Icon={Clock} value={formatNumber(team.during.signups)} label="Signups during the challenge" />
          <Stat Icon={HeartHandshake} value={`${team.allTime.enrollmentRate}%`} label="Enrollment rate, all time" sub={`${formatNumber(team.allTime.enrolled)} enrolled`} />
          <Stat Icon={Trophy} value={formatNumber(team.allTime.completed)} label="Completed a course, all time" sub={`${formatNumber(team.during.completed)} joined during the challenge`} />
        </div>
      )}

      <div className="card p-5">
        <p className="text-[16px] font-bold text-light-text">Your code, step by step</p>
        <p className="mb-3 mt-0.5 text-[13px] text-light-text-muted">Same numbers an admin sees for your code in the admin dashboard.</p>
        <TeamFunnel team={team} />
      </div>

      <Learners code={me.referralCode} team />
    </div>
  );
}

function NotCertified({ me, onUpdated }) {
  return (
    <div className="space-y-6">
      <div className="card flex flex-col gap-5 p-6 md:flex-row md:items-center md:p-8">
        <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Lock size={26} />
        </span>
        <div className="flex-1">
          <p className="text-[20px] font-bold text-light-text">Finish one course to unlock both competitions</p>
          <p className="mt-1 text-[14px] text-light-text-muted">
            {me.nextStep?.label ? <><span className="font-semibold text-light-text">Next step: {me.nextStep.label}.</span> </> : null}
            Your free Adobe certificate unlocks Best Reel (10 cash prizes, up to {inr(campaignOf(me).reelPrize)}) and Impact Ambassador (rewards
            from {formatNumber(campaignOf(me).levels[0]?.min || 50)}+ verified registrations, with cash prizes at 2,000+ and 10,000+). Choose one or
            both here, and as an ambassador your code <span className="font-bold tracking-wider text-light-text">{me.referralCode}</span> starts
            working. 20 minutes a day is enough.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row md:flex-col">
          <a href={learningUrl} className="btn-primary">Continue learning</a>
          <a href={coursesUrl} className="btn-secondary">Browse courses</a>
        </div>
      </div>
      <ConsentCard me={me} onUpdated={onUpdated} />
      <ChoosePath me={me} locked />
      <div>
        <p className="mb-3 text-[16px] font-bold text-light-text">What ambassadors can unlock</p>
        <RewardLadder campaign={campaignOf(me)} />
      </div>
      <Preferences me={me} onUpdated={onUpdated} />
    </div>
  );
}

// Message links say which track and section to open:
// /dashboard?path=reel#judging, /dashboard?path=ambassador#learners. Both
// tracks have a leaderboard; the reel one is #reel-leaderboard.
function readTarget() {
  if (typeof window === 'undefined') return { path: null, hash: '' };
  const path = new URLSearchParams(window.location.search).get('path');
  let hash = decodeURIComponent(window.location.hash.slice(1));
  if (hash === 'leaderboard' && path === 'reel') hash = 'reel-leaderboard';
  if (hash === 'track-reel') hash = 'reel';
  // Removed kits and the old section names from earlier messages.
  if (['track-ambassador', 'toolkit', 'templates', 'skill-hour'].includes(hash)) hash = 'ambassador';
  if (['starter-kit', 'hooks'].includes(hash)) hash = 'judging';
  // My Rewards lives in the ambassador track (older names too).
  if (['documents', 'certificates', 'badges', 'my-rewards'].includes(hash)) hash = 'rewards';
  const track = ['reel', 'ambassador'].includes(path) ? path : null;
  return { path: !track && ['rewards', 'levels'].includes(hash) ? 'ambassador' : track, hash };
}

export default function Dashboard() {
  const { user, ready, isAuthed, logout } = useAuth();
  const router = useRouter();
  const [me, setMe] = useState(null);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [celebrate, setCelebrate] = useState(0);
  const [confettiDone, setConfettiDone] = useState(false);
  const [chosen, setChosen] = useState(null);
  const [tab, setTab] = useState(null);
  const [target, setTarget] = useState({ path: null, hash: '' });
  const [board, setBoard] = useState(null);
  const [reel, setReel] = useState(null);
  const [reelError, setReelError] = useState('');
  const scrolledTo = useRef('');

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const data = await fetchMyImpact();
      const preview = previewCount();
      setMe(preview == null ? data : applyPreview(data, preview));
      setError(null);
      if (preview != null) return; // don't celebrate or store a fake count
      // Confetti when the count grew since this browser last saw it.
      try {
        const key = `impact.lastCounted.${data.referralCode}`;
        const prev = window.localStorage.getItem(key);
        const now = data.counts?.counted || 0;
        if (prev != null && now > Number(prev)) setCelebrate(now - Number(prev));
        window.localStorage.setItem(key, String(now));
      } catch { /* storage blocked: no celebration */ }
    } catch (err) {
      setError(err.message || 'Could not load your dashboard.');
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (!isAuthed) {
      // Keep ?path= and #section from message links through the login.
      const here = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      router.replace(`/login?next=${encodeURIComponent(here)}`);
      return;
    }
    load();
    fetchLeaderboard().then(setBoard).catch(() => setBoard(null));
  }, [ready, isAuthed, router, load]);

  // Which track and section a message link asked for; follows later
  // navigations from the bell too.
  useEffect(() => {
    const read = () => { scrolledTo.current = ''; setTarget(readTarget()); };
    read();
    window.addEventListener('hashchange', read);
    window.addEventListener('popstate', read);
    return () => { window.removeEventListener('hashchange', read); window.removeEventListener('popstate', read); };
  }, []);

  const wantsReel = Boolean(me?.paths?.reel || me?.reelEntered);
  const loadReel = useCallback(() => {
    fetchMyReel()
      .then((r) => { setReel(r); setReelError(''); })
      .catch((err) => setReelError(err.message || 'Could not load your entry.'));
  }, []);
  useEffect(() => { if (wantsReel) loadReel(); }, [wantsReel, loadReel]);

  const tracks = useMemo(() => ['reel', 'ambassador'].filter((k) => me?.paths?.[k]), [me?.paths]);
  const activeTab = tab && tracks.includes(tab) ? tab : tracks.includes(target.path) ? target.path : tracks[0] || null;

  // Scroll to the asked-for section once it is on the page.
  useEffect(() => {
    const id = target.hash;
    if (!me || !id || scrolledTo.current === id) return undefined;
    // Sections above it (learners, leaderboard) load a moment later and push
    // it down, so check again until it stays put (or the user scrolls).
    let tries = 0;
    let lastTop = null;
    let userScrolled = false;
    const onUser = () => { userScrolled = true; };
    window.addEventListener('wheel', onUser, { passive: true });
    window.addEventListener('touchmove', onUser, { passive: true });
    const t = setInterval(() => {
      tries += 1;
      const el = document.getElementById(id);
      if (!el || userScrolled) {
        if (userScrolled || tries > 12) clearInterval(t);
        return;
      }
      const top = Math.round(el.getBoundingClientRect().top);
      if (Math.abs(top - 96) > 24) el.scrollIntoView({ behavior: tries === 1 ? 'smooth' : 'auto', block: 'start' });
      if (lastTop !== null && Math.abs(top - lastTop) < 4 && Math.abs(top - 96) <= 24) {
        scrolledTo.current = id;
        clearInterval(t);
      }
      lastTop = top;
      if (tries > 12) clearInterval(t);
    }, 400);
    return () => {
      clearInterval(t);
      window.removeEventListener('wheel', onUser);
      window.removeEventListener('touchmove', onUser);
    };
  }, [me, target, activeTab, reel, board]);

  // A path was just chosen: show the fresh summary, celebrate, and open
  // that track (the reel entry or the ambassador dashboard).
  const onChosen = useCallback((summary, key) => {
    if (summary) setMe(summary);
    setConfettiDone(false);
    setCelebrate((c) => c || 1);
    setChosen(key);
    setTab(key);
    const id = key === 'reel' ? 'reel' : 'ambassador';
    window.history.replaceState(null, '', `/dashboard?path=${key}#${id}`);
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 350);
  }, []);

  if (!ready || (isAuthed && !me && !error)) {
    return (
      <div className="flex items-center justify-center gap-2 py-24 text-light-text-muted">
        <Loader2 size={20} className="animate-spin" /> Loading your impact…
      </div>
    );
  }
  if (!isAuthed) return null;

  if (error && !me) {
    return (
      <div className="container-x py-20 text-center">
        <p className="text-[16px] font-semibold text-light-text">{error}</p>
        <button type="button" onClick={load} className="btn-primary mt-6">Try again</button>
      </div>
    );
  }

  const closed = me.campaign.status === 'closed';

  return (
    <section className="container-x py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">My Impact</p>
          <h1 className="mt-1 text-[30px] font-extrabold tracking-[-0.8px] text-light-text">
            Hi {me.firstName || user?.fullName?.split(' ')[0]}!
          </h1>
          {me.team ? (
            <p className="mt-1 text-[14px] text-light-text-muted">Team account · not part of the prize race</p>
          ) : me.ambassadorActive ? (
            <p className="mt-1 text-[14px] text-light-text-muted">
              {me.level.current ? `${me.level.current.name} · ` : 'Impact Ambassador · '}
              {me.rank ? `Rank #${formatNumber(me.rank)} (provisional, updated ${timeAgo(me.rankUpdatedAt)})` : 'Not ranked yet: skill your first person to get on the board'}
            </p>
          ) : me.nextStep?.label ? (
            <p className="mt-1 text-[14px] text-light-text-muted">Next step: <span className="font-semibold text-light-text">{me.nextStep.label}</span></p>
          ) : null}
          {me.invitedBy ? (
            <p className="mt-1 text-[13px] text-light-text-muted">You joined through <span className="font-semibold text-light-text">{me.invitedBy}</span>, {me.invitedByKind === 'teacher' ? 'your teacher' : 'an Impact Ambassador'}.</p>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={load} disabled={refreshing} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[13px] font-semibold text-light-text-muted hover:bg-light-surface">
            <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} /> Refresh
          </button>
          <button type="button" onClick={logout} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[13px] font-semibold text-light-text-muted hover:bg-light-surface">
            <LogOut size={15} /> Log out
          </button>
        </div>
      </div>

      {previewCount() != null && (
        <p className="mt-6 rounded-lg border border-dashed border-primary/40 bg-primary/5 px-4 py-3 text-[14px] font-medium text-primary-dark">
          Preview mode (dev only): showing {me.counts.counted} people skilled. Share badges download for real; reward PDFs still need a
          verified count on the server.
        </p>
      )}

      {closed && (
        <p className="mt-6 rounded-lg bg-amber-dim px-4 py-3 text-[14px] font-medium text-light-text">
          The challenge closed on 31 Mar 2027. Counts are being verified; winners are announced after verification.
        </p>
      )}

      <Confetti fire={celebrate > 0 && !confettiDone} onDone={() => setConfettiDone(true)} />
      {chosen ? (
        <p role="status" className="mt-6 rounded-lg bg-primary/10 px-4 py-3 text-[15px] font-semibold text-primary-dark">
          {chosen === 'ambassador'
            ? `🎉 Welcome, Impact Ambassador! ${me.ambassadorActive ? 'Your code and link are live. Share them below.' : 'Your code starts working once a parent gives consent.'}`
            : '🎉 You’re in Best Reel! Film your reel, post it publicly, then submit the link below.'}
        </p>
      ) : celebrate > 0 && (
        <p role="status" className="mt-6 rounded-lg bg-primary/10 px-4 py-3 text-[15px] font-semibold text-primary-dark">
          🎉 {celebrate} new {celebrate === 1 ? 'person' : 'people'} skilled since your last visit!
        </p>
      )}

      <div className="mt-8"><WinningsSection /></div>

      {me.team && <div className="mt-8"><TeamImpact me={me} /></div>}

      <div className="mt-8">
        {!me.certified ? (
          <NotCertified me={me} onUpdated={setMe} />
        ) : (
          <div className="space-y-6">
            {!me.prizeEligible && (
              <p className="rounded-lg bg-amber-dim px-4 py-3 text-[14px] text-light-text">
                Cash prizes are for participants aged {me.campaign.ageMin}–{me.campaign.ageMax} on 15 Dec 2026 (check the
                date of birth on your profile). You can still take part and earn certificates and badges.
              </p>
            )}

            <ConsentCard me={me} onUpdated={setMe} />
            <CertificateCard me={me} />
            <ChoosePath me={me} closed={closed} onChosen={onChosen} highlight={target.path} />

            {tracks.length > 1 && (
              <div className="inline-flex rounded-full bg-light-surface p-1" role="tablist" aria-label="Your tracks">
                {tracks.map((k) => (
                  <button
                    key={k}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === k}
                    onClick={() => setTab(k)}
                    className={cn(
                      'rounded-full px-4 py-2 text-[14px] font-semibold transition',
                      activeTab === k ? 'bg-white text-primary shadow-sm' : 'text-light-text-muted hover:text-light-text',
                    )}
                  >
                    {k === 'reel' ? 'Best Reel' : 'Impact Ambassador'}
                  </button>
                ))}
              </div>
            )}

            {activeTab === 'reel' && <ReelKit me={me} reel={reel} reelError={reelError} board={board} />}

            {activeTab === 'ambassador' && me.team && (
              <div id="ambassador" className="card flex scroll-mt-24 items-start gap-3 p-5">
                <ShieldCheck size={20} className="mt-0.5 shrink-0 text-primary" />
                <p className="text-[14px] text-light-text">
                  Team codes aren’t part of the Impact Ambassador prize race. Your code’s numbers and the people who joined with it are in{' '}
                  <a href="#team" className="font-semibold text-primary">Team account</a> above.
                </p>
              </div>
            )}

            {activeTab === 'ambassador' && !me.team && !me.ambassadorActive && (
              <div id="ambassador" className="card flex scroll-mt-24 items-start gap-3 p-5">
                <ShieldCheck size={20} className="mt-0.5 shrink-0 text-amber" />
                <p className="text-[14px] text-light-text">
                  Your Impact Ambassador code starts working as soon as a parent gives consent. See the box at the top of this page.
                </p>
              </div>
            )}

            {activeTab === 'ambassador' && !me.team && me.ambassadorActive && (
              <div id="ambassador" className="scroll-mt-24 space-y-6">
                <p className="text-[18px] font-bold text-light-text">Your Impact Ambassador dashboard</p>
                <ShareKit code={me.referralCode} firstName={me.firstName} />

                <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
                  <Stat Icon={Users} value={formatNumber(me.counts.counted)} label="People skilled" sub="Certified with your code" />
                  <Stat Icon={Clock} value={formatNumber(me.counts.pending)} label="On their way" sub="Signed up, not certified yet" />
                  <Stat Icon={XCircle} value={formatNumber(me.counts.rejected)} label="Not counted" sub="See reasons below" />
                  <Stat Icon={HeartHandshake} value={formatNumber(me.volunteerHours)} label="Volunteering hours" />
                  <Stat Icon={Trophy} value={formatNumber(me.weekCount)} label="Skilled this week" sub="Ambassador of the Week race" />
                </div>

                <NextLevel me={me} />
                <Learners code={me.referralCode} />

                <MyRewards campaign={campaignOf(me)} previewCount={previewCount()} />

                <div id="levels" className="scroll-mt-24">
                  <p className="mb-3 text-[16px] font-bold text-light-text">Your reward ladder</p>
                  <RewardLadder campaign={campaignOf(me)} count={me.counts.counted} />
                </div>

                <LevelPosters me={me} />

                <AmbassadorBoardSection me={me} board={board} />
                <FairPlay />
              </div>
            )}

            <Preferences me={me} onUpdated={setMe} />
            <SafetyNote />
          </div>
        )}
      </div>
    </section>
  );
}