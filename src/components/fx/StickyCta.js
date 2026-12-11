'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { registerUrl } from '@/config/site';
import { cn } from '@/lib/cn';

// Mobile-only bottom bar: appears after the first screen, hides near the
// footer and on pages that already are the action (dashboard, forms, admin).
const HIDDEN_ON = ['/dashboard', '/login', '/callback', '/admin', '/best-reel/submit', '/r/'];

export default function StickyCta() {
  const pathname = usePathname() || '/';
  const { isAuthed } = useAuth();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const nearBottom = h.scrollTop + h.clientHeight > h.scrollHeight - 520;
      setShow(h.scrollTop > window.innerHeight * 0.8 && !nearBottom);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  if (HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(p.endsWith('/') ? p : `${p}/`))) return null;

  return (
    <div
      className={cn(
        'fixed inset-x-0 bottom-0 z-40 border-t border-light-border bg-white/95 px-4 pb-[calc(env(safe-area-inset-bottom)+12px)] pt-3 shadow-[0_-8px_24px_rgba(0,0,0,0.08)] backdrop-blur transition-transform duration-300 md:hidden',
        show ? 'translate-y-0' : 'pointer-events-none translate-y-full',
      )}
      aria-hidden={!show}
    >
      <div className="flex gap-2">
        {isAuthed ? (
          <Link href="/dashboard" tabIndex={show ? 0 : -1} className="btn-primary flex-1 py-2.5 text-[14px]">My Impact dashboard</Link>
        ) : (
          <>
            <a href={registerUrl()} tabIndex={show ? 0 : -1} className="btn-primary flex-1 py-2.5 text-[14px]">Register free</a>
            <Link href="/dashboard" tabIndex={show ? 0 : -1} className="btn-secondary flex-1 py-2.5 text-[14px]">Get my code</Link>
          </>
        )}
      </div>
    </div>
  );
}
