'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { MAIN_SITE_URL } from '@/config/site';
import { startSession } from '@/api/impact';

// Google sign-in lands here (the backend redirects to `${origin}/callback`).
//   ?token=…              existing account → logged in
//   ?registrationToken=…  new account → finish signup on the main site, which
//                         already runs the verify + profile steps for Google
//   ?error=…              cancelled / failed
function CallbackInner() {
  const params = useSearchParams();
  const router = useRouter();
  const { acceptToken } = useAuth();
  const [error, setError] = useState(null);
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    if (params.get('error')) {
      setError(params.get('error') === 'google_cancelled' ? 'Google sign-in was cancelled.' : 'Google sign-in failed. Please try again.');
      return;
    }
    if (params.get('registrationToken')) {
      window.location.replace(`${MAIN_SITE_URL}/callback?${params.toString()}`);
      return;
    }
    const token = params.get('token');
    if (!token) {
      setError('No sign-in token received. Please try again.');
      return;
    }
    let next = '/dashboard';
    try {
      const stored = sessionStorage.getItem('impact.postLoginNext');
      sessionStorage.removeItem('impact.postLoginNext');
      if (stored && stored.startsWith('/') && !stored.startsWith('//')) next = stored;
    } catch { /* default */ }
    acceptToken(token)
      // Move the refresh cookie onto this site so the session lasts.
      .then(() => startSession().catch(() => {}))
      .then(() => router.replace(next))
      .catch(() => setError('Could not finish signing in. Please try again.'));
  }, [params, acceptToken, router]);

  if (error) {
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <p className="text-[16px] font-semibold text-light-text">{error}</p>
        <Link href="/login" className="btn-primary mt-6">Back to log in</Link>
      </div>
    );
  }
  return (
    <div className="flex items-center justify-center gap-2 py-24 text-light-text-muted">
      <Loader2 size={20} className="animate-spin" /> Signing you in…
    </div>
  );
}

export default function CallbackPage() {
  return <Suspense fallback={null}><CallbackInner /></Suspense>;
}
