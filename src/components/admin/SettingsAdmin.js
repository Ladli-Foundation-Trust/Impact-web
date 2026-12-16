'use client';

import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { adminGetSettings, adminRebuild, adminUpdateSettings } from '@/api/impact';
import { useAuth } from '@/components/AuthProvider';
import AdminPage, { Busy, Loading, Msg, inputCls } from '@/components/admin/AdminPage';
import { REEL_PRIZES, inr, milestonesOf, num } from '@/lib/challenge';

// datetime-local works in local time; the challenge runs on IST, so convert
// explicitly to and from +05:30.
const toIstInput = (iso) => {
  if (!iso) return '';
  const d = new Date(new Date(iso).getTime() + 330 * 60000);
  return d.toISOString().slice(0, 16);
};
const fromIstInput = (v) => (v ? new Date(`${v}:00+05:30`).toISOString() : null);

const DATE_FIELDS = [
  { key: 'startAt', label: 'Challenge starts' },
  { key: 'endAt', label: 'Counting closes' },
  { key: 'reelOpensAt', label: 'Reel entry form opens' },
  { key: 'ageReferenceDate', label: 'Age measured on' },
  // Optional: fill the {results_date} / {event_date} message placeholders.
  { key: 'resultsAt', label: 'Results day', optional: true },
  { key: 'eventAt', label: 'Awards event', optional: true },
];
const INT_FIELDS = [
  { key: 'ageMin', label: 'Minimum age' },
  { key: 'ageMax', label: 'Maximum age' },
  { key: 'consentAgeBelow', label: 'Parent consent below age' },
  { key: 'heroCount', label: 'Impact Heroes shown publicly (first to reach the level)' },
  { key: 'leaderboardSize', label: 'Leaderboard size' },
  { key: 'volunteerHoursPerPerson', label: 'Volunteer hours per person' },
  { key: 'reviewDays', label: 'Days to review a reel entry' },
  { key: 'teacherLeaderboardSize', label: 'Teacher leaderboard size' },
];
const TEXT_FIELDS = [{ key: 'eventVenue', label: 'Awards event venue' }];

// Read-only: the final reward structure (same for Impact Ambassador and Teach
// for Impact) and the Best Reel prizes. Changing them needs a backend config
// change (adobe-lms-backend src/config/impact.js).
function RewardStructure({ campaign }) {
  const steps = milestonesOf(campaign?.levels ? campaign : undefined);
  const reel = campaign?.reelPrizes?.length ? campaign.reelPrizes : REEL_PRIZES;
  return (
    <div className="card p-5">
      <p className="text-[15px] font-bold text-light-text">Reward structure (fixed)</p>
      <p className="mt-1 text-[13px] text-light-text-muted">
        Impact Ambassador and Teach for Impact, by verified registrations. Not editable here. The team contacts people
        about medals, trophies, hard copies and cash.
      </p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-[13px]">
          <thead className="bg-light-surface text-[12px] uppercase tracking-wide text-light-text-muted">
            <tr><th className="px-3 py-2">From</th><th className="px-3 py-2">Level</th><th className="px-3 py-2">Rewards</th></tr>
          </thead>
          <tbody>
            {steps.map((l) => (
              <tr key={l.key} className="border-t border-light-border align-top">
                <td className="px-3 py-2 font-bold">{num(l.min)}+</td>
                <td className="px-3 py-2 font-semibold">{l.name}</td>
                <td className="px-3 py-2 text-light-text-muted">{(l.rewards || []).join(' · ') || l.reward}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[13px] text-light-text-muted">
        <span className="font-semibold text-light-text">Best Reel</span> (separate, ranks 1–10): {reel.map((a) => inr(a)).join(' · ')}.
      </p>
    </div>
  );
}

export default function SettingsAdmin() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [s, setS] = useState(null);
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(null);
  const [msg, setMsg] = useState({});

  const load = async () => {
    const { settings } = await adminGetSettings();
    setS(settings);
    setForm({
      ...Object.fromEntries(DATE_FIELDS.map((f) => [f.key, toIstInput(settings[f.key])])),
      ...Object.fromEntries(INT_FIELDS.map((f) => [f.key, String(settings[f.key] ?? '')])),
      ...Object.fromEntries(TEXT_FIELDS.map((f) => [f.key, settings[f.key] || ''])),
    });
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load().catch((e) => setMsg({ error: e.message })); }, []);

  if (!s || !form) return <AdminPage title="Challenge settings"><Loading /><Msg error={msg.error} /></AdminPage>;

  const save = async (patch, label) => {
    setBusy(label);
    setMsg({});
    try {
      const res = await adminUpdateSettings(patch);
      await load();
      setMsg({ ok: res.winnersNotified ? `Saved. ${res.winnersNotified} winners notified.` : 'Saved.' });
    } catch (e) {
      setMsg({ error: e.message });
    } finally {
      setBusy(null);
    }
  };

  const saveRules = () => {
    const patch = {};
    for (const f of DATE_FIELDS) patch[f.key] = fromIstInput(form[f.key]); // blank optional date → null (cleared)
    for (const f of INT_FIELDS) patch[f.key] = form[f.key] === '' ? NaN : Number(form[f.key]);
    for (const f of TEXT_FIELDS) patch[f.key] = form[f.key].trim();
    // Rewards (levels, cash, Best Reel prizes) are fixed in the backend
    // config and are not sent: the API rejects them as unknown settings.
    const optional = new Set(DATE_FIELDS.filter((f) => f.optional).map((f) => f.key));
    if (Object.entries(patch).some(([k, v]) => (v === null && !optional.has(k)) || Number.isNaN(v))) {
      setMsg({ error: 'Fill in every field with a valid value.' });
      return;
    }
    save(patch, 'rules');
  };

  const toggle = (key, value, confirmText) => {
    if (confirmText && !window.confirm(confirmText)) return;
    save({ [key]: value }, key);
  };

  const rebuild = async () => {
    setBusy('rebuild');
    setMsg({});
    try {
      const { stats } = await adminRebuild();
      setMsg({ ok: `Leaderboards rebuilt in ${stats.ms} ms (${stats.ambassadors} ambassadors, ${stats.changed} learners updated).` });
    } catch (e) {
      setMsg({ error: e.message });
    } finally {
      setBusy(null);
    }
  };

  return (
    <AdminPage
      title="Challenge settings"
      intro="All times are India time (IST). Changes apply on the next leaderboard rebuild, which runs every 10 minutes."
      actions={<Busy on={busy === 'rebuild'} onClick={rebuild}><RefreshCw size={14} /> Rebuild leaderboards now</Busy>}
    >
      <div className="space-y-6">
        <Msg {...msg} />
        {!isAdmin && <p className="rounded-lg bg-amber-dim px-3 py-2 text-[13px] text-light-text">Only admins can change settings. You can view them.</p>}

        <div className="grid gap-4 md:grid-cols-2">
          <div className="card p-5">
            <p className="text-[15px] font-bold text-light-text">Publish results</p>
            <p className="mt-1 text-[13px] text-light-text-muted">
              Shows winners on the Hall of Fame and to winners on their dashboard, and notifies every winner by email. Teachers also get
              their result message. Do this after verification.
            </p>
            <p className="mt-3 text-[14px] font-semibold">{s.resultsPublished ? '✅ Published' : 'Not published'}</p>
            {isAdmin && (
              <Busy
                className="mt-3"
                on={busy === 'resultsPublished'}
                onClick={() => toggle('resultsPublished', !s.resultsPublished, s.resultsPublished ? 'Hide results again?' : 'Publish results and email all winners now?')}
              >
                {s.resultsPublished ? 'Unpublish' : 'Publish results'}
              </Busy>
            )}
          </div>
          <div className="card p-5">
            <p className="text-[15px] font-bold text-light-text">Certificates, badges &amp; letters</p>
            <p className="mt-1 text-[13px] text-light-text-muted">
              No release step any more: Impact Ambassadors and Teach for Impact teachers download each soft copy from My Rewards on
              their dashboard as soon as their verified registrations reach its milestone.
            </p>
          </div>
        </div>

        <fieldset disabled={!isAdmin} className="card space-y-5 p-5">
          <p className="text-[15px] font-bold text-light-text">Rules</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DATE_FIELDS.map((f) => (
              <label key={f.key} className="text-[13px] font-semibold text-light-text">
                {f.label}
                <input type="datetime-local" className={`${inputCls} mt-1`} value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
              </label>
            ))}
            {INT_FIELDS.map((f) => (
              <label key={f.key} className="text-[13px] font-semibold text-light-text">
                {f.label}
                <input type="number" min={0} className={`${inputCls} mt-1`} value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
              </label>
            ))}
            {TEXT_FIELDS.map((f) => (
              <label key={f.key} className="text-[13px] font-semibold text-light-text sm:col-span-2">
                {f.label}
                <input className={`${inputCls} mt-1`} value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
              </label>
            ))}
          </div>
          {isAdmin && <Busy on={busy === 'rules'} onClick={saveRules} className="btn-primary">Save rules</Busy>}
        </fieldset>

        <RewardStructure campaign={s} />
      </div>
    </AdminPage>
  );
}
