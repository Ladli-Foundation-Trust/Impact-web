'use client';

// Teach for Impact dashboard (shown on /dashboard for teacher accounts):
// class code + link + QR + printable poster, counts, rank and the prize
// minimums, the student list, the Impact Certificate, and two settings
// (show my name, optional ID proof).

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import QRCode from 'qrcode';
import {
  AlertTriangle, Award, BookOpen, CheckCircle2, Clock, Download, FileUp, GraduationCap, Loader2, Lock, LogOut,
  Printer, QrCode, RefreshCw, Scale, Share2, Trophy, UserCheck, Users, XCircle,
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { downloadMyDocument, fetchTeacherMe, fetchTeacherStudents, updateTeacher, uploadTeacherIdProof } from '@/api/impact';
import { CopyButton, Section } from '@/components/journey/Kit';
import { WinningsSection } from '@/components/DashboardExtras';
import { SafetyNote } from '@/components/Blocks';
import TeacherBoard from '@/components/teachers/TeacherBoard';
import { SAFETY_LINE, fmtDate, inr, num, shareUrls } from '@/lib/challenge';
import { timeAgo } from '@/lib/format';
import { cn } from '@/lib/cn';
import { coursesUrl } from '@/config/site';

// Before the teacher's own first certificate the backend returns no code
// (codeStatus 'locked'): registration complete, certificate pending.
function UnlockCard({ me }) {
  const cert = me.ownCertificate;
  return (
    <Section id="share" icon={Lock} title="Unlock your class code" subtitle="Registration complete. One step left.">
      <ol className="space-y-2 text-[14px]">
        <li className="flex items-center gap-2 text-light-text"><CheckCircle2 size={16} className="text-primary" /> Registered as a teacher</li>
        <li className={cn('flex items-center gap-2', cert ? 'text-light-text' : 'font-semibold text-light-text')}>
          {cert ? <CheckCircle2 size={16} className="text-primary" /> : <Clock size={16} className="text-amber" />}
          {cert ? `Certificate earned: ${cert.course || 'course'}` : 'Certificate pending: finish one free course on Skill for All'}
        </li>
        <li className="flex items-center gap-2 text-light-text-muted"><Lock size={16} /> Your TFI class code unlocks with your certificate</li>
      </ol>
      <a href={coursesUrl} className="btn-primary mt-5 inline-flex"><BookOpen size={16} /> Pick a free course</a>
    </Section>
  );
}

const classMessage = (me) =>
  `Free Adobe course + certificate on Skillforall by Ladli Foundation! 🎓\n` +
  `Join our class with this link (class code ${me.code} fills in automatically):\n${me.inviteLink}\n\n` +
  `Finish one course to get your free certificate. ${SAFETY_LINE}`;

const reminderMessage = (me) =>
  `Reminder from ${me.firstName}: finish your free Skillforall course to get your Adobe certificate. ` +
  `Continue here: https://skillforall.org/learning\n\n${SAFETY_LINE}`;

function Stat({ Icon, value, label, sub, tone }) {
  return (
    <div className="card p-4">
      <Icon size={18} className={tone || 'text-primary'} />
      <p className="mt-2 text-[26px] font-extrabold leading-none text-light-text">{value}</p>
      <p className="mt-1 text-[13px] text-light-text-muted">{label}</p>
      {sub && <p className="mt-1 text-[11px] text-light-text-muted">{sub}</p>}
    </div>
  );
}

const escapeHtml = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// A4 class poster in a print window (Save as PDF works from there too).
function printPoster(me, qr) {
  const w = window.open('', '_blank');
  if (!w) return;
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Class poster ${escapeHtml(me.code)}</title>
<style>
@page{size:A4;margin:0}body{margin:0;font-family:Arial,Helvetica,sans-serif;color:#1A1A2E}
.p{width:210mm;height:297mm;box-sizing:border-box;padding:18mm;display:flex;flex-direction:column;align-items:center;text-align:center;border:6mm solid #813287}
.t{font-size:13pt;letter-spacing:2px;color:#813287;font-weight:700}h1{font-size:34pt;margin:8mm 0 2mm;color:#501C58}
.s{font-size:15pt;color:#444;margin:0}.qr{width:105mm;height:105mm;margin:10mm 0 4mm}
.c{font-size:30pt;font-weight:800;letter-spacing:4px;color:#813287}.l{font-size:12pt;color:#444;margin-top:2mm}
ol{text-align:left;font-size:14pt;line-height:1.6;margin:8mm 0 0}.f{margin-top:auto;font-size:11pt;color:#666}
</style></head><body><div class="p">
<div class="t">SKILL FOR ALL CHALLENGE · LADLI FOUNDATION</div>
<h1>Learn Adobe for free</h1>
<p class="s">${escapeHtml(me.fullName)}${me.institutionName ? `, ${escapeHtml(me.institutionName)}` : ''}</p>
<img class="qr" src="${qr}" alt="QR code">
<div class="c">${escapeHtml(me.code)}</div>
<div class="l">Scan the QR, or open ${escapeHtml(me.inviteLink)}</div>
<ol><li>Scan the QR and sign up free (the class code fills in).</li><li>Pick any one of the 6 Adobe courses.</li><li>Finish it to earn your free certificate.</li></ol>
<div class="f">100% free. Ladli Foundation never asks for money, OTP or bank details.</div>
</div><script>window.onload=function(){setTimeout(function(){window.print()},300)}</script></body></html>`);
  w.document.close();
}

function ShareCard({ me }) {
  const [qr, setQr] = useState('');
  useEffect(() => {
    QRCode.toDataURL(me.inviteLink, { width: 720, margin: 2, color: { dark: '#501C58', light: '#FFFFFF' } }).then(setQr).catch(() => {});
  }, [me.inviteLink]);
  const message = classMessage(me);
  const downloadQr = () => {
    const a = document.createElement('a');
    a.href = qr;
    a.download = `class-qr-${me.code}.png`;
    a.click();
  };
  return (
    <Section id="share" icon={Share2} title="Your class code" subtitle="Students sign up with this code or link.">
      <div className="grid gap-5 md:grid-cols-[1fr_auto]">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-xl bg-primary/10 px-4 py-2 text-[26px] font-extrabold tracking-[0.12em] text-primary-dark">{me.code}</span>
            <CopyButton text={me.code} label="Copy code" />
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-light-surface px-3 py-2">
            <span className="min-w-0 flex-1 truncate text-[13px] text-light-text">{me.inviteLink}</span>
            <CopyButton text={me.inviteLink} label="Copy link" />
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={shareUrls.whatsapp(message)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-[#1FA855] px-4 py-2 text-[13px] font-bold text-white hover:opacity-90">
              <Share2 size={14} /> Share on WhatsApp
            </a>
            <CopyButton text={message} label="Copy message" className="px-4 py-2 text-[13px]" />
          </div>
        </div>
        <div className="flex flex-col items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {qr ? <img src={qr} alt={`QR code for ${me.code}`} className="h-40 w-40 rounded-lg border border-light-border" /> : <div className="h-40 w-40 rounded-lg bg-light-surface" />}
          <div className="flex gap-2">
            <button type="button" onClick={downloadQr} disabled={!qr} className="btn-secondary px-3 py-1.5 text-[12px]"><QrCode size={14} /> QR</button>
            <button type="button" onClick={() => printPoster(me, qr)} disabled={!qr} className="btn-secondary px-3 py-1.5 text-[12px]"><Printer size={14} /> A4 poster</button>
          </div>
        </div>
      </div>
    </Section>
  );
}

function RankCard({ me }) {
  const reached = me.prizes.filter((p) => p.meetsMinimum).length;
  return (
    <Section id="rank" icon={Trophy} title="Rank and prizes" subtitle="Provisional. Each prize rank needs a minimum number of verified students.">
      <p className="text-[15px] text-light-text">
        {me.rank ? (
          <>You are <span className="font-extrabold text-primary">#{num(me.rank)}</span> with {num(me.counts.certified)} certified students
            {me.toNextRank ? <>; <span className="font-semibold">{num(me.toNextRank)} more</span> to move up a rank</> : null}.
            {me.rankUpdatedAt ? <span className="text-light-text-muted"> Updated {timeAgo(me.rankUpdatedAt)}.</span> : null}</>
        ) : (
          'Not ranked yet: your first certified student puts you on the board.'
        )}
      </p>
      <div className="mt-4 overflow-hidden rounded-lg border border-light-border">
        <table className="w-full text-left text-[13px]">
          <thead className="bg-light-surface text-[11px] uppercase tracking-wide text-light-text-muted">
            <tr><th className="px-3 py-2">Rank</th><th className="px-3 py-2">Needs</th><th className="px-3 py-2 text-right">Cash</th><th className="px-3 py-2 text-right">You</th></tr>
          </thead>
          <tbody>
            {me.prizes.map((p) => (
              <tr key={p.rank} className={cn('border-t border-light-border', me.rank === p.rank && 'bg-primary/5')}>
                <td className="px-3 py-2 font-semibold">{p.rank}</td>
                <td className="px-3 py-2 text-light-text-muted">{p.min ? `${num(p.min)} students` : 'No minimum'}</td>
                <td className="px-3 py-2 text-right font-bold">{inr(p.amount)}</td>
                <td className="px-3 py-2 text-right">
                  {p.meetsMinimum ? <CheckCircle2 size={16} className="ml-auto text-success" /> : <span className="text-light-text-muted">{num(Math.max(0, p.min - me.counts.certified))} to go</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-[12px] text-light-text-muted">
        You meet the minimum for {reached} of {me.prizes.length} prize ranks. Your final rank decides the prize.
      </p>
    </Section>
  );
}

const STAGES = {
  signed_up: { label: 'Signed up', tone: 'bg-light-surface text-light-text-muted' },
  learning: { label: 'Learning', tone: 'bg-amber-dim text-light-text' },
  counted: { label: 'Certified ✓', tone: 'bg-primary/10 text-primary' },
  not_counted: { label: 'Not counted', tone: 'bg-error/10 text-danger' },
};

function Students({ me }) {
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ loading: true, data: null, error: '' });
  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true }));
    fetchTeacherStudents(page)
      .then((data) => alive && setState({ loading: false, data, error: '' }))
      .catch((err) => alive && setState({ loading: false, data: null, error: err.message || 'Could not load your students.' }));
    return () => { alive = false; };
  }, [page]);
  const { loading, data, error } = state;
  const items = data?.items || [];
  const pages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;
  const stuck = items.filter((r) => r.stage === 'signed_up' || r.stage === 'learning').length;
  const reminder = reminderMessage(me);
  return (
    <Section id="students" icon={Users} title="Your students" subtitle="A student counts when they earn their free certificate.">
      {error ? <p className="text-[13px] text-danger">{error}</p> : null}
      {loading && !data ? <p className="text-[13px] text-light-text-muted">Loading…</p> : null}
      {data && data.total === 0 ? (
        <p className="rounded-[12px] bg-light-surface p-4 text-[14px] text-light-text">
          No students yet. Share your class link or put the QR poster up in class.
        </p>
      ) : null}
      {stuck ? (
        <div className="mb-3 flex flex-col gap-2 rounded-[12px] bg-amber-dim p-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13px] font-semibold text-light-text">{stuck} on this page {stuck === 1 ? 'hasn’t' : 'haven’t'} finished yet. Send a reminder:</p>
          <div className="flex gap-2">
            <CopyButton text={reminder} label="Copy reminder" />
            <a href={shareUrls.whatsapp(reminder)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-full bg-[#1FA855] px-3 py-1.5 text-[12px] font-bold text-white">
              <Share2 size={13} /> WhatsApp
            </a>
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
                    {r.course ? <><BookOpen size={11} className="mr-1 inline" />{r.course} · </> : null}
                    {r.reason || (r.stage === 'counted' ? `Certified ${fmtDate(r.countedAt)}` : `Joined ${fmtDate(r.signedUpAt)}`)}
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

function CertificateCard({ me }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { needs, eligible, released } = me.certificate;
  const download = async () => {
    setBusy(true);
    setError('');
    try {
      await downloadMyDocument('impact-certificate', 'impact-certificate.pdf');
    } catch (err) {
      setError(err.message || 'Download failed.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Section id="certificate" icon={Award} title="Impact Certificate" subtitle={`For ${num(needs)} or more verified students. Issued after final verification.`}>
      <div className="flex items-center gap-3 rounded-lg bg-light-surface px-3 py-3">
        {eligible ? <CheckCircle2 size={20} className="shrink-0 text-success" /> : <Lock size={20} className="shrink-0 text-light-text-muted" />}
        <p className="flex-1 text-[14px] text-light-text">
          {eligible ? 'You qualify.' : `${num(Math.max(0, needs - me.counts.certified))} more certified students to qualify.`}
          {eligible && !released ? ' Download opens after verification.' : ''}
        </p>
        {eligible && released ? (
          <button type="button" onClick={download} disabled={busy} className="btn-secondary px-3 py-1.5 text-[12px]">
            {busy ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />} PDF
          </button>
        ) : null}
      </div>
      {error ? <p className="mt-2 text-[13px] text-danger">{error}</p> : null}
    </Section>
  );
}

function Settings({ me, onUpdated }) {
  const [saving, setSaving] = useState(false);
  const [upload, setUpload] = useState({ busy: false, error: '', done: '' });
  const fileRef = useRef(null);

  const toggle = async () => {
    setSaving(true);
    try { onUpdated(await updateTeacher({ showNamePublic: !me.showNamePublic })); } catch { /* stays as it was */ } finally { setSaving(false); }
  };
  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setUpload({ busy: false, error: 'The file must be 5 MB or smaller.', done: '' }); return; }
    setUpload({ busy: true, error: '', done: '' });
    try {
      const res = await uploadTeacherIdProof(file);
      onUpdated({ ...me, idProof: res.idProof });
      setUpload({ busy: false, error: '', done: 'Uploaded. Thank you!' });
    } catch (err) {
      setUpload({ busy: false, error: err.message || 'Upload failed.', done: '' });
    }
  };

  return (
    <Section id="settings" icon={UserCheck} title="Your teacher profile" subtitle={`${me.institutionName}${me.institutionTypeLabel ? ` · ${me.institutionTypeLabel}` : ''} · ${me.subjectRole}`}>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[14px] font-semibold text-light-text">Show my name on the leaderboard</p>
          <p className="text-[12px] text-light-text-muted">Shown as: {me.boardName}</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={me.showNamePublic}
          aria-label="Show my name on the leaderboard"
          disabled={saving}
          onClick={toggle}
          className={cn('relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-60', me.showNamePublic ? 'bg-primary' : 'bg-light-border')}
        >
          <span className={cn('absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all', me.showNamePublic ? 'left-6' : 'left-1')} />
        </button>
      </div>
      <div className="mt-4 flex items-center justify-between gap-4 border-t border-light-border pt-4">
        <div>
          <p className="text-[14px] font-semibold text-light-text">ID proof <span className="font-normal text-light-text-muted">(optional)</span></p>
          <p className="text-[12px] text-light-text-muted">
            {me.idProof ? `Uploaded ${fmtDate(me.idProof.uploadedAt)}: ${me.idProof.name}` : 'School ID or any government ID. JPG, PNG or PDF, up to 5 MB. Only Ladli Foundation staff can see it.'}
          </p>
          {upload.error ? <p className="mt-1 text-[12px] text-danger">{upload.error}</p> : null}
          {upload.done ? <p className="mt-1 text-[12px] text-success">{upload.done}</p> : null}
        </div>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,application/pdf" className="hidden" onChange={onFile} />
        <button type="button" onClick={() => fileRef.current?.click()} disabled={upload.busy} className="btn-secondary shrink-0 px-3 py-1.5 text-[12px]">
          {upload.busy ? <Loader2 size={14} className="animate-spin" /> : <FileUp size={14} />} {me.idProof ? 'Replace' : 'Upload'}
        </button>
      </div>
      <p className="mt-4 text-[12px] text-light-text-muted">Need to change your institution or details? Write to skillforall@ladlifoundation.org.</p>
    </Section>
  );
}

const TEACHER_FAIR_PLAY = [
  'Each student signs up with their own mobile number and email.',
  'Students do their own course, quizzes and assignments. You can teach and guide, never do them for anyone.',
  'Lab sessions on shared computers are fine. Keep a note of the date and place of each session.',
  'Never pay, or promise money, to anyone for signing up.',
  'Fake or bulk sign-ups lead to suspension and loss of every prize.',
];

export default function TeacherDashboard() {
  const { user, ready, isAuthed, logout } = useAuth();
  const router = useRouter();
  const [me, setMe] = useState(null);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [welcome, setWelcome] = useState(false);

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      setMe(await fetchTeacherMe());
      setError('');
    } catch (err) {
      setError(err.message || 'Could not load your dashboard.');
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (!isAuthed) { router.replace('/login?next=/dashboard'); return; }
    load();
    setWelcome(new URLSearchParams(window.location.search).get('welcome') === 'teacher');
  }, [ready, isAuthed, router, load]);

  if (!me && !error) {
    return <div className="flex items-center justify-center gap-2 py-24 text-light-text-muted"><Loader2 size={20} className="animate-spin" /> Loading your dashboard…</div>;
  }
  if (!me) {
    return (
      <div className="container-x py-20 text-center">
        <p className="text-[16px] font-semibold text-light-text">{error}</p>
        <button type="button" onClick={load} className="btn-primary mt-6">Try again</button>
      </div>
    );
  }

  const suspended = me.status === 'suspended';
  const closed = me.campaign?.status === 'closed';

  return (
    <section className="container-x py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow flex items-center gap-1.5"><GraduationCap size={14} /> Teach for Impact</p>
          <h1 className="mt-1 text-[30px] font-extrabold tracking-[-0.8px] text-light-text">Hi {me.firstName || user?.fullName?.split(' ')[0]}!</h1>
          <p className="mt-1 text-[14px] text-light-text-muted">{me.institutionName}{me.city ? `, ${me.city}` : ''}</p>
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

      {welcome && !suspended ? (
        <p role="status" className="mt-6 rounded-lg bg-primary/10 px-4 py-3 text-[15px] font-semibold text-primary-dark">
          {me.code
            ? <>🎉 Welcome to Teach for Impact! Your class code {me.code} is live. Share it below.</>
            : <>🎉 Registration complete! Finish one free course and earn your certificate to unlock your class code.</>}
        </p>
      ) : null}
      {suspended ? (
        <p className="mt-6 flex items-start gap-2 rounded-lg bg-error/10 px-4 py-3 text-[14px] text-danger">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          <span>
            Your teacher account is suspended{me.suspendReason ? `: ${me.suspendReason}` : ''}. Your code is paused and new students
            don&apos;t count. Write to skillforall@ladlifoundation.org if you think this is a mistake.
          </span>
        </p>
      ) : null}
      {closed ? (
        <p className="mt-6 rounded-lg bg-amber-dim px-4 py-3 text-[14px] font-medium text-light-text">
          The challenge closed on 28 Feb 2027. Counts are being verified; winners are announced after verification.
        </p>
      ) : null}

      <div className="mt-8"><WinningsSection /></div>

      <div className="mt-8 space-y-6">
        {!suspended && me.code ? <ShareCard me={me} /> : null}
        {!suspended && !me.code ? <UnlockCard me={me} /> : null}

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          <Stat Icon={Users} value={num(me.counts.registered)} label="Registered" sub="Signed up with your code" />
          <Stat Icon={Clock} value={num(me.counts.learning)} label="Learning" sub="Started a course" />
          <Stat Icon={CheckCircle2} value={num(me.counts.certified)} label="Certified" sub="These count" />
          <Stat Icon={Scale} value={num(me.counts.notEligible)} label="Outside age group" sub={`Not ${me.campaign?.ageMin || 16}–${me.campaign?.ageMax || 32}`} tone="text-light-text-muted" />
          <Stat Icon={XCircle} value={num(me.counts.notCounted)} label="Not counted" sub="Other rules, see list" tone="text-light-text-muted" />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <RankCard me={me} />
          <div className="space-y-6">
            <CertificateCard me={me} />
            <Settings me={me} onUpdated={setMe} />
          </div>
        </div>

        <Students me={me} />

        <Section id="leaderboard" icon={Trophy} title="Teacher leaderboard" subtitle="Top 10. See the full board on the Leaderboard page.">
          <TeacherBoard limit={10} highlightRank={me.rank} />
        </Section>

        <Section id="fair-play" icon={Scale} title="Fair play">
          <ul className="space-y-1.5">
            {TEACHER_FAIR_PLAY.map((r) => (
              <li key={r} className="flex items-start gap-2 text-[13px] leading-snug text-light-text">
                <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-primary" /> {r}
              </li>
            ))}
          </ul>
        </Section>
        <SafetyNote />
      </div>
    </section>
  );
}
