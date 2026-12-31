import { MAIN_SITE_URL } from '@/config/site';

// Single sign-on with skillforall.org. Someone logged in there should never see
// the login form here:
//   • its links open /sso#code=… (app/sso/page.js), and
//   • our own login page first asks skillforall.org (/go/impact), which sends
//     them back to /sso when logged in, or to /login?sso=0 when not.

// Only same-site paths, so ?next= can't bounce people to another site.
export const safeNext = (value) =>
  (typeof value === 'string' && /^\/(?![/\\])/.test(value) ? value : '/dashboard');

export const loginUrl = (next) => `/login?sso=0&next=${encodeURIComponent(next)}`;

// Set by "Log out": without it the login page would sign them straight back in.
const SIGNED_OUT_KEY = 'impact.signedOut';
export const setSignedOut = (on) => {
  try {
    if (on) window.localStorage.setItem(SIGNED_OUT_KEY, '1');
    else window.localStorage.removeItem(SIGNED_OUT_KEY);
  } catch { /* storage blocked */ }
};

// Ask skillforall.org at most once a minute per tab. If that site is down, the
// next visit shows the login form instead of leaving again.
const TRIED_KEY = 'impact.ssoTriedAt';
const RETRY_MS = 60 * 1000;

// Leaves for skillforall.org and returns true, or returns false when the login
// form should be shown.
export function tryMainSiteLogin(next) {
  try {
    if (window.localStorage.getItem(SIGNED_OUT_KEY)) return false;
    if (Date.now() - Number(window.sessionStorage.getItem(TRIED_KEY) || 0) < RETRY_MS) return false;
    window.sessionStorage.setItem(TRIED_KEY, String(Date.now()));
  } catch {
    return false; // can't remember the attempt, so don't risk a loop
  }
  window.location.replace(`${MAIN_SITE_URL}/go/impact?next=${encodeURIComponent(next)}`);
  return true;
}
