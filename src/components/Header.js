'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import Brand from '@/components/Brand';
import NotificationBell, { NotificationBanner } from '@/components/NotificationBell';
import { useAuth } from '@/components/AuthProvider';
import { cn } from '@/lib/cn';

const NAV = [
  { href: '/ambassador', label: 'Impact Ambassador' },
  { href: '/best-reel', label: 'Best Reel' },
  { href: '/teach-for-impact', label: 'Teach for Impact' },
  { href: '/leaderboard', label: 'Leaderboard' },
  { href: '/winners', label: 'Hall of Fame' },
  { href: '/rules', label: 'Rules & FAQ' },
];

// Signed-in account button: name + menu with the dashboard link and Log out.
function AccountMenu({ user, link, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
  }, [open]);

  const first = (user?.fullName || user?.email || 'You').split(' ')[0];
  return (
    <div ref={ref} className="relative hidden sm:block">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex items-center gap-2 rounded-full border border-light-border bg-white py-1.5 pl-1.5 pr-3 text-[14px] font-semibold text-light-text transition hover:border-primary/40"
      >
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-[13px] font-bold uppercase text-white">{first[0]}</span>
        <span className="max-w-[120px] truncate">{first}</span>
        <ChevronDown size={15} className={cn('text-light-text-muted transition', open && 'rotate-180')} />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full mt-2 w-64 animate-pop rounded-xl border border-light-border bg-white p-2 shadow-lift">
          <div className="px-3 py-2">
            <p className="truncate text-[14px] font-bold text-light-text">{user?.fullName || first}</p>
            {user?.email && <p className="truncate text-[12px] text-light-text-muted">{user.email}</p>}
          </div>
          <div className="my-1 h-px bg-light-border" />
          <Link href={link.href} role="menuitem" onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-[14px] font-medium text-light-text hover:bg-light-surface">
            <LayoutDashboard size={16} className="text-primary" /> {link.label}
          </Link>
          <button type="button" role="menuitem" onClick={() => { setOpen(false); onLogout(); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[14px] font-medium text-danger hover:bg-error/10">
            <LogOut size={16} /> Log out
          </button>
        </div>
      )}
    </div>
  );
}

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthed, ready, user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const signOut = async () => {
    await logout();
    router.push('/login');
  };
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const staff = ['admin', 'sub-admin'].includes(user?.role);
  const accountLink = !isAuthed
    ? { href: '/login', label: 'Log in' }
    : staff
      ? { href: '/admin', label: 'Admin' }
      : { href: '/dashboard', label: 'My Impact' };

  const isActive = (href) => pathname === href || pathname?.startsWith(`${href}/`);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b bg-white/90 backdrop-blur-md transition-shadow duration-300',
        scrolled ? 'border-light-border shadow-[0_6px_20px_-12px_rgba(26,26,46,0.25)]' : 'border-transparent',
      )}
    >
      {/* Wider than container-x: logo + 6 links + bell + account need ~1250px. */}
      <div className="mx-auto flex h-16 w-full max-w-[1360px] items-center justify-between gap-6 px-4 sm:px-6">
        <div className="shrink-0"><Brand /></div>
        <nav className="hidden flex-1 items-center justify-center gap-1 xl:flex" aria-label="Main">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? 'page' : undefined}
              className={cn(
                'group relative shrink-0 whitespace-nowrap rounded-full px-2.5 py-2 text-[13.5px] font-medium leading-none transition 2xl:px-3 2xl:text-[14px]',
                isActive(item.href) ? 'text-primary' : 'text-light-text-muted hover:text-light-text',
              )}
            >
              {item.label}
              <span
                className={cn(
                  'absolute inset-x-2.5 bottom-0 h-[2px] 2xl:inset-x-3 origin-left rounded-full bg-primary transition-transform duration-300',
                  isActive(item.href) ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100',
                )}
                aria-hidden="true"
              />
            </Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-3">
          {ready && !isAuthed && (
            <Link href={accountLink.href} className="btn-primary hidden px-5 py-2.5 text-[14px] sm:inline-flex">
              {accountLink.label}
            </Link>
          )}
          {ready && isAuthed && <NotificationBell />}
          {ready && isAuthed && <AccountMenu user={user} link={accountLink} onLogout={signOut} />}
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-light-text hover:bg-light-surface xl:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      <nav
        id="mobile-nav"
        aria-label="Mobile"
        className={cn(
          'grid overflow-hidden border-t border-light-border bg-white transition-[grid-template-rows] duration-300 xl:hidden',
          open ? 'grid-rows-[1fr]' : 'pointer-events-none grid-rows-[0fr] border-transparent',
        )}
      >
        <div className="min-h-0">
          <div className="container-x flex flex-col py-2">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                tabIndex={open ? 0 : -1}
                className={cn('rounded-md px-2 py-3 text-[15px] font-medium', isActive(item.href) ? 'text-primary' : 'text-light-text')}
              >
                {item.label}
              </Link>
            ))}
            {ready && (
              <Link href={accountLink.href} tabIndex={open ? 0 : -1} className="btn-primary my-2">
                {accountLink.label}
              </Link>
            )}
            {ready && isAuthed && (
              <button type="button" tabIndex={open ? 0 : -1} onClick={signOut} className="btn-secondary mb-2">
                <LogOut size={16} /> Log out{user?.email ? ` (${user.email})` : ''}
              </button>
            )}
          </div>
        </div>
      </nav>
      {ready && isAuthed && <NotificationBanner />}
    </header>
  );
}
