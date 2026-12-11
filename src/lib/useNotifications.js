'use client';

import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { fetchNotifications, markAllNotificationsRead, markNotificationRead } from '@/api/notifications';
import { useAuth } from '@/components/AuthProvider';
import { MAIN_SITE_URL } from '@/config/site';

// Where a notification path opens. The backend writes paths once for both
// sites (see adobe-lms-backend services/journey siteFor):
//   /challenge…  → this site's /dashboard… (same query and #section)
//   impact:/x    → this site's /x
//   other paths  → Skillforall (courses, certificates, Q&A…)
// Returns { href, internal } or null.
export function resolvePath(p) {
  if (typeof p !== 'string' || !p) return null;
  if (p.startsWith('impact:')) {
    const path = p.slice('impact:'.length);
    return path.startsWith('/') && !path.startsWith('//') ? { href: path, internal: true } : null;
  }
  if (!p.startsWith('/') || p.startsWith('//')) return null;
  if (/^\/challenge(?=$|[?#/])/.test(p)) return { href: `/dashboard${p.slice('/challenge'.length)}`, internal: true };
  return { href: `${MAIN_SITE_URL}${p}`, internal: false };
}

// One shared list for the bell and the banner. Polls every minute while the
// tab is visible; keyed by user so logout clears it.
const POLL_MS = 60 * 1000;
const EMPTY = { key: null, items: [], unread: 0, status: 'idle' };
let state = EMPTY;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };

let inflight = null;
function load(key) {
  if (!key) {
    if (state.key) { state = EMPTY; emit(); }
    return;
  }
  if (inflight) return;
  inflight = fetchNotifications({ limit: 30 })
    .then(({ items, unreadCount }) => { state = { key, items, unread: unreadCount, status: 'ready' }; })
    .catch(() => { if (state.key !== key) state = { ...EMPTY, key, status: 'error' }; })
    .finally(() => { inflight = null; emit(); });
}

export function useNotifications() {
  const { user, isAuthed } = useAuth();
  const id = user?._id || user?.id;
  const key = isAuthed && id ? String(id) : null;
  const snap = useSyncExternalStore(subscribe, () => state, () => EMPTY);

  useEffect(() => {
    load(key);
    if (!key) return undefined;
    const t = setInterval(() => { if (document.visibilityState === 'visible') load(key); }, POLL_MS);
    const onVis = () => { if (document.visibilityState === 'visible') load(key); };
    document.addEventListener('visibilitychange', onVis);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', onVis); };
  }, [key]);

  const markRead = useCallback(async (nid) => {
    const item = state.items.find((n) => n._id === nid);
    if (!item || item.read) return;
    state = {
      ...state,
      items: state.items.map((n) => (n._id === nid ? { ...n, read: true } : n)),
      unread: Math.max(0, state.unread - 1),
    };
    emit();
    try { await markNotificationRead(nid); } catch { /* next poll corrects it */ }
  }, []);

  const markAll = useCallback(async () => {
    state = { ...state, items: state.items.map((n) => ({ ...n, read: true })), unread: 0 };
    emit();
    try { await markAllNotificationsRead(); } catch { /* next poll corrects it */ }
  }, []);

  const mine = snap.key === key ? snap : EMPTY;
  return { items: mine.items, unread: mine.unread, ready: mine.status === 'ready', markRead, markAll };
}
