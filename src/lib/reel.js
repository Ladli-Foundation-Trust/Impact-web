// Client copy of the backend's parseReelUrl (services/impactReels.js), used
// only to give instant feedback while typing. The backend re-checks.
const ID_RE = /^[A-Za-z0-9_-]{5,40}$/;

export function detectReel(input) {
  let raw = String(input || '').trim();
  if (!raw) return null;
  if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`;
  let u;
  try { u = new URL(raw); } catch { return null; }
  const host = u.hostname.toLowerCase().replace(/^(www\.|m\.)/, '');
  const parts = u.pathname.split('/').filter(Boolean);
  if (host === 'instagram.com') {
    const i = parts.findIndex((p) => ['reel', 'reels', 'p'].includes(p.toLowerCase()));
    const id = i >= 0 ? parts[i + 1] : null;
    return id && ID_RE.test(id) ? { platform: 'instagram', label: 'Instagram reel' } : null;
  }
  let id = null;
  if (host === 'youtu.be') id = parts[0];
  else if (host === 'youtube.com') id = parts[0] === 'shorts' ? parts[1] : parts[0] === 'watch' ? u.searchParams.get('v') : null;
  return id && ID_RE.test(id) ? { platform: 'youtube', label: 'YouTube Short' } : null;
}

export const REEL_CHECKLIST = [
  'The reel is 50 to 90 seconds long and shows how to use Skillforall and what I made.',
  'It is my own work, made by me alone (solo entry).',
  'It uses only free or platform music.',
  'It is posted with #SkillForAllChallenge #LadliFoundation and tags @ladlifoundation_official.',
  'I will keep it public until the results are announced.',
  'It has no hateful, political or unsafe content, and no bought likes or followers.',
  'Ladli Foundation can repost it with my name.',
];
