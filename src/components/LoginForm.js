'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { MAIN_SITE_URL, googleAuthUrl, registerUrl } from '@/config/site';
import { safeNext, tryMainSiteLogin } from '@/lib/sso';

export default function LoginForm() {
  const { login, isAuthed, ready } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get('next'));
  // sso=0: skillforall.org already said they aren't logged in there.
  const askMainSite = params.get('sso') !== '0';
  const [showForm, setShowForm] = useState(!askMainSite);
  const leaving = useRef(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!ready || leaving.current) return;
    if (isAuthed) {
      router.replace(next);
      return;
    }
    // Logged in on skillforall.org? Then no login form is needed here.
    leaving.current = askMainSite && tryMainSiteLogin(next);
    if (!leaving.current) setShowForm(true);
  }, [ready, isAuthed, next, router, askMainSite]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy(true);
    try {
      await login(email, password);
      router.replace(next);
    } catch (err) {
      setError(err.message || 'Could not log in. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const startGoogle = () => {
    try { sessionStorage.setItem('impact.postLoginNext', next); } catch { /* optional */ }
    window.location.href = googleAuthUrl();
  };

  if (!showForm) {
    return (
      <div role="status" className="flex items-center justify-center gap-2 py-24 text-light-text-muted">
        <Loader2 size={20} className="animate-spin" /> Checking your Skillforall login…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md rounded-xl bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-[26px] font-extrabold tracking-[-0.6px] text-light-text">Log in to your Impact dashboard</h1>
      <p className="mt-2 text-[14px] text-light-text-muted">
        Use the same account as Skillforall. Your referral code, poster and count are waiting.
      </p>

      <button
        type="button"
        onClick={startGoogle}
        className="mt-6 flex w-full items-center justify-center gap-3 rounded-full border border-light-border bg-white px-4 py-3 text-[15px] font-semibold text-light-text transition hover:bg-light-surface"
      >
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
          <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
          <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
        </svg>
        Continue with Google
      </button>

      <div className="my-5 flex items-center gap-3 text-[12px] text-light-text-muted">
        <span className="h-px flex-1 bg-light-border" /> or <span className="h-px flex-1 bg-light-border" />
      </div>

      <form onSubmit={onSubmit} noValidate>
        <label htmlFor="email" className="mb-1.5 block text-[13px] font-semibold text-light-text">Email</label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-[10px] border border-light-border px-3 py-3 text-[15px] outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        <label htmlFor="password" className="mb-1.5 mt-4 block text-[13px] font-semibold text-light-text">Password</label>
        <div className="relative">
          <input
            id="password"
            type={show ? 'text' : 'password'}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-[10px] border border-light-border px-3 py-3 pr-11 text-[15px] outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? 'Hide password' : 'Show password'}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-light-text-muted hover:bg-light-surface"
          >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        <div className="mt-2 text-right">
          <a href={`${MAIN_SITE_URL}/forgot-password`} className="text-[13px] font-semibold text-primary">Forgot password?</a>
        </div>

        {error && <p role="alert" className="mt-3 rounded-lg bg-error/10 px-3 py-2 text-[13px] font-medium text-danger">{error}</p>}

        <button type="submit" disabled={busy} className="btn-primary mt-5 w-full">
          {busy && <Loader2 size={18} className="animate-spin" />} Log in
        </button>
      </form>

      <p className="mt-6 text-center text-[14px] text-light-text-muted">
        New to Skillforall? <a href={registerUrl()} className="font-semibold text-primary">Register free</a>
      </p>
    </div>
  );
}
