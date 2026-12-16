// MAINTENANCE MODE
//
// Set `enabled: true`, commit and push: once that build is live, every page
// and every /api/v1/* call on this site returns the short message below
// (HTTP 503) and nothing else. No header, no login, no forms, no app JS.
// Set it back to `false` and push again to reopen the site.
//
// Optional override without a code change: set the MAINTENANCE_MODE env var
// on the host to "true" (forces it on) or "false" (forces it off), then
// redeploy. If the env var is unset, `enabled` below decides.
//
// src/middleware.js reads this file.

export const MAINTENANCE = {
  enabled: false,
  title: 'We’ll be back soon',
  message:
    'The Skill for All Challenge site is down for scheduled maintenance. Please check back in a little while.',
};

export function isMaintenanceOn() {
  const env = (process.env.MAINTENANCE_MODE || '').trim().toLowerCase();
  if (env === 'true' || env === '1') return true;
  if (env === 'false' || env === '0') return false;
  return MAINTENANCE.enabled;
}
