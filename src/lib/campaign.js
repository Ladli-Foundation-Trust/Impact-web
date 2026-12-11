import { AGE_BAND } from '@/config/content';

// Server components only. Server-side read of the public challenge settings (GET /impact/summary),
// so page text follows what admins set on /admin/settings. Cached for 60 s
// (same as the backend's settings cache); falls back to the defaults in
// config/content.js if the backend can't be reached, e.g. during a build.
const TARGET = (
  process.env.API_PROXY_TARGET ||
  (process.env.NODE_ENV === 'development' ? 'http://127.0.0.1:3000' : 'https://backend.skillforall.org')
).replace(/\/$/, '');

export async function getCampaign() {
  try {
    const res = await fetch(`${TARGET}/api/v1/impact/summary`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const body = await res.json();
    return body?.data?.campaign || null;
  } catch {
    return null;
  }
}

export async function getAgeBand() {
  const c = await getCampaign();
  return Number.isInteger(c?.ageMin) && Number.isInteger(c?.ageMax) ? { min: c.ageMin, max: c.ageMax } : AGE_BAND;
}
