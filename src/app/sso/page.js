'use client';

import { Suspense, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { redeemHandoff } from '@/api/impact';
import { loginUrl, safeNext } from '@/lib/sso';

// skillforall.org sends logged-in users here with a one-time code:
//   /sso?next=/dashboard#code=…&u=<user id>
function SsoInner() {
  const next = safeNext(useSearchParams().get('next'));
  const router = useRouter();
  const { ready, user, acceptToken } = useAuth();
  const ran = useRef(false);

  useEffect(() => {
    if (!ready || ran.current) return;
    ran.current = true;

    const hash = new URLSearchParams(window.location.hash.slice(1));
    const code = hash.get('code');
    // Out of the address bar and history before anything else.
    window.history.replaceState(null, '', window.location.pathname);

    // Already logged in here as the same person: keep that session.
    if (user && String(user._id) === hash.get('u')) {
      router.replace(next);
      return;
    }
    if (!code) {
      router.replace(user ? next : loginUrl(next));
      return;
    }
    redeemHandoff(code)
      .then((res) => acceptToken(res.accessToken))
      .then(() => router.replace(next))
      .catch(() => router.replace(loginUrl(next)));
  }, [ready, user, next, acceptToken, router]);

  return (
    <div role="status" className="flex items-center justify-center gap-2 py-24 text-light-text-muted">
      <Loader2 size={20} className="animate-spin" /> Signing you in…
    </div>
  );
}

export default function SsoPage() {
  return <Suspense fallback={null}><SsoInner /></Suspense>;
}
