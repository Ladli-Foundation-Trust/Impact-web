'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';

export const isStaff = (user) => ['admin', 'sub-admin'].includes(user?.role);

// Admin pages: logged in + admin/sub-admin. The backend enforces the same
// roles on every /impact/admin route; this only keeps others off the screen.
export default function AdminGuard({ children }) {
  const { ready, isAuthed, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (ready && !isAuthed) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [ready, isAuthed, router, pathname]);

  if (!ready || !isAuthed) {
    return (
      <div className="flex items-center justify-center gap-2 py-24 text-light-text-muted">
        <Loader2 size={20} className="animate-spin" /> Loading…
      </div>
    );
  }
  if (!isStaff(user)) {
    return (
      <div className="container-x py-24 text-center">
        <ShieldAlert size={32} className="mx-auto text-danger" />
        <p className="mt-3 text-[18px] font-bold text-light-text">This page is for Ladli Foundation staff only</p>
        <Link href="/dashboard" className="btn-primary mt-6">Go to My Impact</Link>
      </div>
    );
  }
  return children;
}
