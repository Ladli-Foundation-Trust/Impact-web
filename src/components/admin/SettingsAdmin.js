'use client';

import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { adminGetSettings, adminRebuild, adminUpdateSettings } from '@/api/impact';
import { useAuth } from '@/components/AuthProvider';
import AdminPage, { Busy, Loading, Msg, inputCls } from '@/components/admin/AdminPage';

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
  { key: 'rankMinimum', label: 'National Ambassador (rank 1) needs' },
  { key: 'heroThreshold', label: 'Impact Hero at' },
  { key: 'heroCount', label: 'Impact Hero race spots' },
  { key: 'leaderboardSize', label: 'Leaderboard size' },
  { key: 'volunteerHoursPerPerson', label: 'Volunteer hours per person' },
  { key: 'reelPrize', label: 'Best Reel top prize (₹)' },
  { key: 'ambassadorPrize', label: 'Ambassador top prize (₹)' },
  { key: 'reviewDays', label: 'Days to review a reel entry' },
  { key: 'teacherCertificateMin', label: 'Teacher Impact Certificate at (students)' },
  { key: 'teacherLeaderboardSize', label: 'Teacher leaderboard size' },
];
const TEXT_FIELDS = [{ key: 'eventVenue', label: 'Awards event venue' }];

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
      levels: settings.levels.map((l) => ({ ...l, min: String(l.min) })),
      teacherPrizes: (settings.teacherPrizes || []).map((p) => ({ amount: String(p.amount), min: String(p.min || 0) })),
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
    patch.levels = form.levels.map((l) => ({ key: l.key, name: l.name, min: Number(l.min), reward: l.reward }));
    patch.teacherPrizes = form.teacherPrizes.map((p) => ({ amount: Number(p.amount), min: Number(p.min || 0) }));
    if (patch.teacherPrizes.some((p) => Number.isNaN(p.amount) || Number.isNaN(p.min))) {
      setMsg({ error: 'Fill in every Teach for Impact prize with numbers.' });
      return;
    }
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
            <p className="text-[15px] font-bold text-light-text">Release certificates &amp; letters</p>
            <p className="mt-1 text-[13px] text-light-text-muted">
              Lets ambassadors download Impact Certificates, Volunteering Certificates and Letters of Recommendation based on
              their verified count.
            </p>
            <p className="mt-3 text-[14px] font-semibold">{s.documentsReleased ? '✅ Released' : 'Not released'}</p>
            {isAdmin && (
              <Busy
                className="mt-3"
                on={busy === 'documentsReleased'}
                onClick={() => toggle('documentsReleased', !s.documentsReleased, s.documentsReleased ? 'Stop document downloads?' : 'Release documents to ambassadors now?')}
              >
                {s.documentsReleased ? 'Withdraw' : 'Release documents'}
              </Busy>
            )}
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
          <div>
            <p className="text-[13px] font-semibold text-light-text">Levels</p>
            <div className="mt-2 space-y-2">
              {form.levels.map((l, i) => (
                <div key={l.key} className="grid gap-2 sm:grid-cols-[180px_90px_1fr]">
                  <input aria-label="Level name" className={inputCls} value={l.name} onChange={(e) => {
                    const levels = [...form.levels]; levels[i] = { ...l, name: e.target.value }; setForm({ ...form, levels });
                  }} />
                  <input aria-label="People skilled" type="number" min={1} className={inputCls} value={l.min} onChange={(e) => {
                    const levels = [...form.levels]; levels[i] = { ...l, min: e.target.value }; setForm({ ...form, levels });
                  }} />
                  <input aria-label="Reward" className={inputCls} value={l.reward} onChange={(e) => {
                    const levels = [...form.levels]; levels[i] = { ...l, reward: e.target.value }; setForm({ ...form, levels });
                  }} />
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[13px] font-semibold text-light-text">Teach for Impact prizes</p>
            <p className="text-[12px] text-light-text-muted">Rank → cash (₹) and the minimum verified students needed. A rank nobody meets is not awarded.</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {form.teacherPrizes.map((p, i) => (
                <div key={i} className="grid grid-cols-[60px_1fr_1fr] items-center gap-2">
                  <span className="text-[13px] font-semibold text-light-text">Rank {i + 1}</span>
                  <input aria-label={`Rank ${i + 1} cash`} type="number" min={0} className={inputCls} value={p.amount} onChange={(e) => {
                    const teacherPrizes = [...form.teacherPrizes]; teacherPrizes[i] = { ...p, amount: e.target.value }; setForm({ ...form, teacherPrizes });
                  }} />
                  <input aria-label={`Rank ${i + 1} minimum students`} type="number" min={0} className={inputCls} value={p.min} onChange={(e) => {
                    const teacherPrizes = [...form.teacherPrizes]; teacherPrizes[i] = { ...p, min: e.target.value }; setForm({ ...form, teacherPrizes });
                  }} />
                </div>
              ))}
            </div>
          </div>
          {isAdmin && <Busy on={busy === 'rules'} onClick={saveRules} className="btn-primary">Save rules</Busy>}
        </fieldset>
      </div>
    </AdminPage>
  );
}
