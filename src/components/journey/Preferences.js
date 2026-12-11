'use client';

// Message preferences from the journey PDF (R3–R5): language for SMS,
// WhatsApp and email, and the WhatsApp opt-in. Parent consent has its own
// card (JourneyCards.ConsentCard).

import { useEffect, useState } from 'react';
import { Languages, MessageCircle } from 'lucide-react';
import { savePreferences } from '@/api/impact';
import { MAIN_SITE_URL } from '@/config/site';
import { cn } from '@/lib/cn';

export default function Preferences({ me, onUpdated }) {
  const prefs = me?.preferences || {};
  const [language, setLanguage] = useState(prefs.language || 'en');
  const [whatsapp, setWhatsapp] = useState(Boolean(prefs.whatsappOptIn));
  const [saving, setSaving] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setLanguage(prefs.language || 'en');
    setWhatsapp(Boolean(prefs.whatsappOptIn));
  }, [prefs.language, prefs.whatsappOptIn]);

  const save = async (patch, key) => {
    setSaving(key);
    setError('');
    try {
      const res = await savePreferences(patch);
      if (res?.summary) onUpdated?.(res.summary);
    } catch (err) {
      setError(err.message || 'Could not save. Please try again.');
      setLanguage(prefs.language || 'en');
      setWhatsapp(Boolean(prefs.whatsappOptIn));
    } finally {
      setSaving(null);
    }
  };

  return (
    <section id="preferences" className="card scroll-mt-24 p-4 sm:p-5">
      <h3 className="text-h3 text-light-text">Challenge messages</h3>
      <p className="mt-0.5 text-[13px] text-light-text-muted">
        How we keep you posted about your course and the challenge. Every update also appears under the bell.
      </p>

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Languages size={18} className="text-primary" />
          <div>
            <p className="text-[14px] font-semibold text-light-text">Language</p>
            <p className="text-[12px] text-light-text-muted">SMS, WhatsApp and email</p>
          </div>
        </div>
        <div className="inline-flex rounded-full bg-light-surface p-1" role="radiogroup" aria-label="Message language">
          {[['en', 'English'], ['hi', 'हिंदी']].map(([code, label]) => (
            <button
              key={code}
              type="button"
              role="radio"
              aria-checked={language === code}
              disabled={saving === 'language'}
              onClick={() => {
                if (language === code) return;
                setLanguage(code);
                save({ language: code }, 'language');
              }}
              className={cn(
                'rounded-full px-4 py-1.5 text-[13px] font-bold transition',
                language === code ? 'bg-primary text-white shadow-sm' : 'text-light-text-muted hover:text-light-text',
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-4 border-t border-light-border pt-4">
        <div className="flex items-start gap-3">
          <MessageCircle size={18} className="mt-0.5 text-[#1FA855]" />
          <div>
            <p className="text-[14px] font-semibold text-light-text">WhatsApp updates</p>
            <p className="text-[12px] leading-snug text-light-text-muted">
              {prefs.hasPhone ? (
                'At most one a day, never at night. Reply STOP on WhatsApp to stop.'
              ) : (
                <>Add your mobile number to your <a href={`${MAIN_SITE_URL}/profile`} className="font-semibold text-primary">Skillforall profile</a> to get WhatsApp updates.</>
              )}
            </p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={whatsapp}
          aria-label="WhatsApp updates"
          disabled={saving === 'whatsapp'}
          onClick={() => {
            const next = !whatsapp;
            setWhatsapp(next);
            save({ whatsappOptIn: next }, 'whatsapp');
          }}
          className={cn('relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-60', whatsapp ? 'bg-primary' : 'bg-light-border')}
        >
          <span className={cn('absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all', whatsapp ? 'left-6' : 'left-1')} />
        </button>
      </div>

      {error ? <p className="mt-3 text-[13px] font-medium text-danger" role="alert">{error}</p> : null}
    </section>
  );
}
