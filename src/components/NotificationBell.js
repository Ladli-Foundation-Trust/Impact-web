'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Bell, CheckCheck, Sparkles, X } from 'lucide-react';
import { resolvePath, useNotifications } from '@/lib/useNotifications';
import { cn } from '@/lib/cn';

const ago = (d) => {
  const s = Math.max(0, (Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)} d ago`;
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

// Opens a resolved link: same-site paths with the router (and a hash jump
// on the dashboard), Skillforall links in the same tab.
function useOpen() {
  const router = useRouter();
  const pathname = usePathname();
  return (target) => {
    if (!target) return;
    if (!target.internal) {
      window.location.assign(target.href);
      return;
    }
    const [path] = target.href.split(/[?#]/);
    if (path === pathname) {
      // Same page: update the URL and let the dashboard scroll to #section.
      window.history.pushState(null, '', target.href);
      window.dispatchEvent(new HashChangeEvent('hashchange'));
      return;
    }
    router.push(target.href);
  };
}

function Item({ n, onOpen }) {
  const buttons = (n.meta?.buttons || []).map((b) => ({ ...b, target: resolvePath(b.path) })).filter((b) => b.target);
  const challenge = n.type === 'challenge' || n.type === 'impact-update';
  return (
    <li className={cn('px-4 py-3', !n.read && 'bg-primary/5')}>
      <button type="button" onClick={() => onOpen(n, resolvePath(n.link))} className="flex w-full items-start gap-3 text-left">
        <span className={cn('mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full', challenge ? 'bg-accent/15 text-accent-dark' : 'bg-primary/10 text-primary')}>
          {challenge ? <Sparkles size={15} /> : <Bell size={15} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-start justify-between gap-2">
            <span className={cn('text-[13px] leading-snug text-light-text', !n.read ? 'font-bold' : 'font-semibold')}>{n.title}</span>
            {!n.read ? <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent" aria-label="Unread" /> : null}
          </span>
          {n.body ? <span className="mt-0.5 line-clamp-3 block text-[12px] leading-snug text-light-text-muted">{n.body}</span> : null}
          <span className="mt-1 block text-[11px] text-light-text-muted/80">{ago(n.createdAt)}</span>
        </span>
      </button>
      {buttons.length > 1 ? (
        <div className="mt-2 flex flex-wrap gap-1.5 pl-11">
          {buttons.map((b) => (
            <button
              key={b.label}
              type="button"
              onClick={() => onOpen(n, b.target)}
              className="rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold text-primary hover:bg-primary/15"
            >
              {b.label}
            </button>
          ))}
        </div>
      ) : null}
    </li>
  );
}

export default function NotificationBell() {
  const { items, unread, ready, markRead, markAll } = useNotifications();
  const open = useOpen();
  const [show, setShow] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!show) return undefined;
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) setShow(false); };
    const onKey = (e) => { if (e.key === 'Escape') setShow(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [show]);

  const onOpen = (n, target) => {
    markRead(n._id);
    setShow(false);
    open(target);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
        aria-expanded={show}
        onClick={() => setShow((o) => !o)}
        className={cn(
          'relative flex h-10 w-10 items-center justify-center rounded-full transition-colors',
          show ? 'bg-primary text-white' : 'text-light-text-muted hover:bg-light-surface hover:text-primary',
        )}
      >
        <Bell size={19} />
        {unread ? (
          <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        ) : null}
      </button>

      {show ? (
        <div className="absolute right-0 top-12 z-50 w-[min(92vw,380px)] animate-pop overflow-hidden rounded-[16px] border border-light-border bg-white shadow-lift">
          <div className="flex items-center justify-between border-b border-light-border px-4 py-3">
            <p className="text-[14px] font-bold text-light-text">Notifications</p>
            {unread ? (
              <button type="button" onClick={markAll} className="inline-flex items-center gap-1 text-[12px] font-bold text-primary">
                <CheckCheck size={14} /> Mark all read
              </button>
            ) : null}
          </div>
          <ul className="max-h-[70vh] divide-y divide-light-border overflow-y-auto">
            {items.length ? items.map((n) => <Item key={n._id} n={n} onOpen={onOpen} />) : (
              <li className="px-4 py-8 text-center text-[13px] text-light-text-muted">
                {ready ? 'You’re all caught up.' : 'Loading…'}
              </li>
            )}
          </ul>
          <div className="border-t border-light-border px-4 py-2.5 text-center">
            <Link href="/dashboard" onClick={() => setShow(false)} className="text-[12px] font-bold text-primary">
              Open my Impact dashboard
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}

// Slim banner under the header for the newest unread challenge message.
export function NotificationBanner() {
  const pathname = usePathname() || '';
  const { items, markRead } = useNotifications();
  const open = useOpen();
  const [hidden, setHidden] = useState(null);
  const latest = items.find((n) => !n.read && n.type === 'challenge');
  if (!latest || hidden === latest._id || pathname.startsWith('/admin')) return null;
  const target = resolvePath(latest.link);

  return (
    <div className="border-b border-accent/20 bg-accent/10">
      <div className="container-x flex items-center gap-3 py-2">
        <Sparkles size={15} className="shrink-0 text-accent-dark" />
        <button
          type="button"
          onClick={() => { markRead(latest._id); open(target); }}
          className="min-w-0 flex-1 truncate text-left text-[13px] font-semibold text-light-text hover:text-primary"
        >
          {latest.title}
        </button>
        <button
          type="button"
          aria-label="Dismiss"
          onClick={() => { setHidden(latest._id); markRead(latest._id); }}
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-light-text-muted hover:bg-white"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
