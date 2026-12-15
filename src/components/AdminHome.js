'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ChevronRight, Download, Film, GraduationCap, Loader2, PhoneCall, Settings, ShieldAlert, Trophy,
} from 'lucide-react';
import { adminDownloadCsv } from '@/api/impact';

const today = () => new Date().toISOString().slice(0, 10);

const TOOLS = [
  { href: '/admin/reels', Icon: Film, title: 'Best Reel jury', body: 'Watch entries, enter marks, accept or disqualify.' },
  { href: '/admin/teachers', Icon: GraduationCap, title: 'Teachers (Teach for Impact)', body: 'All teachers, counts, rank, ID proofs; suspend for fraud.' },
  { href: '/admin/verification', Icon: PhoneCall, title: 'Verification calls', body: 'Ambassadors: 10% of the 50 highest. Teachers: 5% of the 10 highest. Check milestone cash qualifiers too.' },
  { href: '/admin/flags', Icon: ShieldAlert, title: 'Fair-play flags', body: 'Many signups from one network, courses finished too fast.' },
  { href: '/admin/winners', Icon: Trophy, title: 'Winners', body: 'Milestone cash qualifiers (₹10,000 at 2,000, ₹50,000 at 10,000, the ₹1,00,000 competition), Best Reel winners, payouts.' },
  { href: '/admin/settings', Icon: Settings, title: 'Settings', body: 'Dates, age band, leaderboard sizes, publish results. Reward structure (read-only).' },
];

const EXPORTS = [
  { path: 'ambassadors', file: 'impact-ambassadors', title: 'Ambassadors', body: 'Counts per referral code, rank, level, contact details, prize age eligibility.' },
  { path: 'referrals', file: 'impact-referrals-all', title: 'All referrals', body: 'Every learner signed up with a code (ambassador or teacher), with status and reason.' },
  { path: 'teachers', file: 'teach-for-impact-teachers', title: 'Teachers', body: 'Every teacher: code, institution, counts, rank, contact details.' },
  { path: 'referrals?track=teacher', file: 'teach-for-impact-students', title: 'Teachers’ students', body: 'Every student signed up with a teacher code, with status and reason.' },
  { path: 'reels', file: 'best-reel-entries', title: 'Reel entries', body: 'Jury sheet: links, certificates, marks and totals.' },
];

export default function AdminHome() {
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);
  const [code, setCode] = useState('');

  const download = async (key, path, file) => {
    setBusy(key);
    setError(null);
    try {
      await adminDownloadCsv(path, `${file}-${today()}.csv`);
    } catch (err) {
      setError(err.message || 'Download failed.');
    } finally {
      setBusy(null);
    }
  };

  const cleanCode = code.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);

  return (
    <section className="container-x py-8">
      <p className="eyebrow">Staff</p>
      <h1 className="mt-1 text-[28px] font-extrabold tracking-[-0.8px] text-light-text">Challenge admin</h1>

      <div className="mt-6 grid gap-3 md:grid-cols-2">
        {TOOLS.map(({ href, Icon, title, body }) => (
          <Link key={href} href={href} className="card flex items-center gap-4 p-5 transition hover:border-primary/40">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon size={22} /></span>
            <span className="flex-1">
              <span className="block text-[16px] font-bold text-light-text">{title}</span>
              <span className="block text-[13px] text-light-text-muted">{body}</span>
            </span>
            <ChevronRight className="text-light-text-muted" />
          </Link>
        ))}
      </div>

      <h2 className="mt-10 text-[18px] font-bold text-light-text">Exports (CSV, opens in Excel)</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {EXPORTS.map((e) => (
          <div key={e.path} className="card flex items-start gap-4 p-5">
            <div className="flex-1">
              <p className="text-[15px] font-bold text-light-text">{e.title}</p>
              <p className="mt-1 text-[13px] text-light-text-muted">{e.body}</p>
            </div>
            <button type="button" onClick={() => download(e.path, e.path, e.file)} disabled={Boolean(busy)} className="btn-secondary shrink-0 px-4 py-2 text-[13px]">
              {busy === e.path ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />} CSV
            </button>
          </div>
        ))}
        <div className="card p-5 sm:col-span-2">
          <p className="text-[15px] font-bold text-light-text">One ambassador&apos;s or teacher&apos;s learners (for verification calls)</p>
          <form
            className="mt-3 flex flex-col gap-2 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
              if (cleanCode.length >= 5) download('code', `referrals?code=${cleanCode}`, `impact-referrals-${cleanCode}`);
            }}
          >
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Referral or class code, e.g. AB12C or TFI-7K3P9Q"
              aria-label="Referral code"
              className="flex-1 rounded-[10px] border border-light-border px-3 py-2 text-[14px] uppercase tracking-wider outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            <button type="submit" disabled={Boolean(busy) || cleanCode.length < 5} className="btn-secondary px-4 py-2 text-[13px]">
              {busy === 'code' ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />} Download
            </button>
          </form>
        </div>
      </div>
      {error && <p role="alert" className="mt-4 text-[13px] font-medium text-danger">{error}</p>}
    </section>
  );
}
