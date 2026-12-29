import { formatDate, formatNumber, timeAgo } from '@/lib/format';

// Ladli Foundation team (staff) codes: the code's signup funnel, counted with
// the same rules as the admin dashboard's Acquisition › Sources row for the
// code (backend: teamWindowStats), so staff without dashboard access see what
// an admin sees. Used by "Find your standing" and the Team account dashboard.

const COLUMNS = [
  { key: 'signups', label: 'Signups' },
  { key: 'verified', label: 'Finished signup' },
  { key: 'enrolled', label: 'Enrolled' },
  { key: 'enrollmentRate', label: 'Enrollment rate', rate: true },
  { key: 'completed', label: 'Completed' },
];

function cellText(row, col) {
  const value = row?.[col.key];
  return col.rate ? (row?.signups ? `${value}%` : '—') : formatNumber(value);
}

function Cell({ row, col, strong }) {
  return (
    <td className={`px-3 py-2.5 text-right tabular-nums ${strong ? 'font-bold text-light-text' : 'text-light-text'} ${col.key === 'completed' ? 'text-primary' : ''}`}>
      {cellText(row, col)}
    </td>
  );
}

export default function TeamFunnel({ team, className = '' }) {
  // Older backend response (before/during counts only): nothing to tabulate.
  if (!team?.allTime) return null;
  const from = formatDate(team.from);
  const to = formatDate(team.to);
  const rows = [
    { key: 'before', label: 'Before the challenge', sub: `Joined before ${from}`, data: team.before },
    { key: 'during', label: 'During the challenge', sub: `Joined ${from} to ${to}`, data: team.during },
    { key: 'allTime', label: 'All time', sub: 'Everyone, ever', data: team.allTime, strong: true },
  ];

  return (
    <div className={className}>
      {/* Phones: one card per row, so nothing scrolls sideways. */}
      <div className="space-y-2 md:hidden">
        {rows.map((r) => (
          <div key={r.key} className="rounded-lg border border-light-border bg-white p-3">
            <p className={`text-[14px] text-light-text ${r.strong ? 'font-bold' : 'font-semibold'}`}>{r.label}</p>
            <p className="text-[12px] text-light-text-muted">{r.sub}</p>
            <dl className="mt-2 divide-y divide-light-border text-[13px]">
              {COLUMNS.map((c) => (
                <div key={c.key} className="flex items-baseline justify-between gap-3 py-1.5">
                  <dt className="text-light-text-muted">{c.label}</dt>
                  <dd className={`tabular-nums ${r.strong ? 'font-bold' : 'font-semibold'} ${c.key === 'completed' ? 'text-primary' : 'text-light-text'}`}>
                    {cellText(r.data, c)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>

      <div className="hidden overflow-x-auto rounded-lg bg-white md:block">
        <table className="w-full min-w-[620px] text-[13px]">
          <thead>
            <tr className="border-b border-light-border text-[11px] font-semibold uppercase tracking-wide text-light-text-muted">
              <th className="px-3 py-2.5 text-left">When they joined</th>
              {COLUMNS.map((c) => <th key={c.key} className="px-3 py-2.5 text-right">{c.label}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key} className={r.strong ? 'bg-light-surface/60' : 'border-b border-light-border'}>
                <td className="px-3 py-2.5 text-left">
                  <span className={`block ${r.strong ? 'font-bold' : 'font-semibold'} text-light-text`}>{r.label}</span>
                  <span className="block text-[11px] text-light-text-muted">{r.sub}</span>
                </td>
                {COLUMNS.map((c) => <Cell key={c.key} row={r.data} col={c} strong={r.strong} />)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <dl className="mt-3 grid gap-x-4 gap-y-1 text-[12px] text-light-text-muted sm:grid-cols-2">
        <div><dt className="inline font-semibold text-light-text">Signups:</dt> <dd className="inline">everyone who started signing up through this code or its invite link, including people who didn’t finish.</dd></div>
        <div><dt className="inline font-semibold text-light-text">Finished signup:</dt> <dd className="inline">verified their email and completed signup.</dd></div>
        <div><dt className="inline font-semibold text-light-text">Enrolled:</dt> <dd className="inline">started at least one course.</dd></div>
        <div><dt className="inline font-semibold text-light-text">Enrollment rate:</dt> <dd className="inline">enrolled ÷ signups.</dd></div>
        <div className="sm:col-span-2"><dt className="inline font-semibold text-light-text">Completed:</dt> <dd className="inline">finished at least one course, at any time (also counts people who joined before the challenge and finished later).</dd></div>
      </dl>

      <p className="mt-3 text-[12px] text-light-text-muted">
        These follow the same rules as the admin dashboard (Acquisition › Sources), so they match it: “All time” there equals the All time row,
        and a date range from {from} equals the During row. Accounts created before signup tracking began aren’t linked to any code, in the dashboard or here.
        Team numbers skip the ambassador checks (age, mobile number), so they aren’t comparable to the leaderboard.
        {team.asOf ? ` Updated ${timeAgo(team.asOf)}; refreshes every few minutes.` : ' They update every few minutes.'}
      </p>
    </div>
  );
}
