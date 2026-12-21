// Addresses used across the site. Read at build time (NEXT_PUBLIC_*).
const strip = (v) => String(v || '').replace(/\/$/, '');

export const MAIN_SITE_URL = strip(process.env.NEXT_PUBLIC_MAIN_SITE_URL || 'https://skillforall.org');
export const IMPACT_SITE_URL = strip(process.env.NEXT_PUBLIC_IMPACT_SITE_URL || 'https://impact.skillforall.org');
export const API_ORIGIN = strip(
  process.env.NEXT_PUBLIC_API_ORIGIN ||
    (process.env.NODE_ENV === 'development' ? 'http://localhost:3000' : 'https://backend.skillforall.org'),
);
export const API_BASE_URL = '/api/v1';

// Same GTM container and Meta Pixel as www.skillforall.org, so both sites
// report into one setup. Set either env var to '' to switch that tag off.
export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID ?? 'GTM-PPC8XT8V';
export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? '2340646396674894';

// Signup and courses live on the main site. A ?ref= link pre-fills (and the
// sfa_attr cookie remembers) the referral code there.
export const registerUrl = (code) => {
  const params = new URLSearchParams({ utm_source: 'impact' });
  if (code) params.set('ref', code);
  return `${MAIN_SITE_URL}/register?${params.toString()}`;
};
// Teach for Impact teachers register on the main site too (one unified
// signup: the Finish step asks Teacher / Student or other user).
export const teacherRegisterUrl = () => `${MAIN_SITE_URL}/register?type=teacher&utm_source=teach-for-impact`;
export const coursesUrl = `${MAIN_SITE_URL}/courses?utm_source=impact`;
export const learningUrl = `${MAIN_SITE_URL}/learning`;

// The link an ambassador shares. Lands on /r/CODE here, which shows who
// invited the visitor and sends them to signup with the code filled in.
export const inviteUrl = (code) => `${IMPACT_SITE_URL}/r/${encodeURIComponent(code)}`;


export const googleAuthUrl = () => {
  const origin = typeof window !== 'undefined' ? window.location.origin : IMPACT_SITE_URL;
  return `${API_ORIGIN}/api/v1/auth/google?redirect_uri=${encodeURIComponent(origin)}`;
};

export const OFFICIAL = {
  email: 'skillforall@ladlifoundation.org',
  instagram: { label: '@ladlifoundation_official', href: 'https://www.instagram.com/ladlifoundation_official' },
  youtube: { label: '@ladlifoundation_official', href: 'https://www.youtube.com/@ladlifoundation_official' },
  x: { label: '@foundationladli', href: 'https://x.com/foundationladli' },
  facebook: { label: '/ladlifoundationofficial', href: 'https://www.facebook.com/ladlifoundationofficial' },
  linkedin: { label: 'Ladli Foundation Trust', href: 'https://www.linkedin.com/company/ladli-foundation-trust' },
  website: { label: 'www.ladlifoundation.org', href: 'https://www.ladlifoundation.org' },
};

export const HASHTAGS = '#SkillForAllChallenge #LadliFoundation';
