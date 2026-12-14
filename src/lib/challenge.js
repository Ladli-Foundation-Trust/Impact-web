// Skill for All Challenge: copy and helpers for the Impact dashboard (the
// participant dashboard of the journey PDF) and its posters. Ported from
// LmsWeb src/lib/challenge.js: keep the two in step.
//
// Source: "Skill for All Challenge — User Journey and Messages" (Ladli
// Foundation, 10 Dec 2026). Numbers the backend also enforces (levels, prizes,
// dates, ages) come from GET /impact/me → campaign at runtime; the values
// here are only fallbacks.

export const HASHTAGS = ['#SkillForAllChallenge', '#LadliFoundation'];
export const INSTAGRAM_HANDLE = '@ladlifoundation_official';
export const SAFETY_LINE =
  'Skill for All is 100% free. Ladli Foundation never asks for money, OTP or bank details.';

export const FALLBACK = {
  reelPrize: 20000,
  ambassadorPrize: 100000,
  consentAgeBelow: 18,
  reviewDays: 3,
  levels: [
    { key: 'starter', name: 'Impact Starter', min: 10, reward: 'Digital badge, and your name on the Impact Wall on the website' },
    { key: 'volunteer', name: 'Impact Volunteer', min: 100, reward: 'Impact Certificate and Volunteering Certificate, by email as PDFs' },
    { key: 'leader', name: 'Impact Leader', min: 500, reward: 'Featured in the weekly Impact Ambassadors post' },
    { key: 'champion', name: 'Impact Champion', min: 1000, reward: 'Letter of Recommendation from Ladli Foundation Trust, by email' },
    { key: 'hero', name: 'Impact Hero', min: 2000, reward: 'Media feature and awards event invitation' },
  ],
  rankMinimum: 3000,
};

// Cash prizes, ranks 1–10 (final prize table, 12 Dec 2026).
// Impact Ambassador ₹2,25,000 in all; Best Reel ₹50,000 in all;
// Teach for Impact ₹2,25,000 in all (spec of 14 Dec 2026).
export const PRIZE_LADDER = {
  ambassador: [100000, 45000, 25000, 15000, 10000, 8000, 7000, 6000, 5000, 4000],
  reel: [20000, 10000, 6000, 4000, 3000, 2500, 1500, 1000, 1000, 1000],
  teacher: [100000, 45000, 25000, 15000, 10000, 8000, 7000, 6000, 5000, 4000],
};
// Teach for Impact: verified students a teacher needs for each prize rank.
// If no one reaches a rank's minimum, that prize is not given. Fallback
// only: the backend's teacherPrizes (admin settings) win when loaded.
export const TEACHER_MINIMUMS = [3000, 2500, 2000, 1500, 1000, 500, 250, 100, 0, 0];
export const TEACHER_CERTIFICATE_MIN = 10;
export const prizeTotal = (track) => PRIZE_LADDER[track].reduce((a, b) => a + b, 0);

export const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
export const num = (n) => Number(n || 0).toLocaleString('en-IN');

export const campaignOf = (me) => ({ ...FALLBACK, ...(me?.campaign || {}) });

export const fmtDate = (d, opts = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  d ? new Date(d).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', ...opts }) : '';

// Where the participant is (the stage tracker and the cards use this).
//   learn → certified → choose → (consent) → reel / ambassador
export function stageOf(me) {
  if (!me) return 'unknown';
  if (!me.certified) return me.enrolled ? 'learn' : 'enroll';
  const chosen = Boolean(me.paths?.reel || me.paths?.ambassador);
  if (!chosen) return me.consent?.required && !me.consent?.ok ? 'consent' : 'choose';
  if (me.paths?.ambassador && !me.ambassadorActive) return 'consent';
  return 'competing';
}

export const STAGES = [
  { key: 'register', label: 'Register' },
  { key: 'learn', label: 'Enroll and learn' },
  { key: 'certificate', label: 'Get certified' },
  { key: 'choose', label: 'Choose a path' },
  { key: 'compete', label: 'Compete and share' },
];

// Index of the current stage in STAGES (0-based); everything before is done.
export function stageIndex(me) {
  if (!me) return 0;
  if (!me.enrolled) return 1;
  if (!me.certified) return 1;
  const chosen = Boolean(me.paths?.reel || me.paths?.ambassador);
  if (!chosen) return 3;
  return 4;
}

// ── Best Reel ──────────────────────────────────────────────────────────────

export const REEL_MARKS = [
  { label: 'How clearly it explains Skillforall', marks: 25 },
  { label: 'Creativity', marks: 20 },
  { label: 'A real story, in your own voice', marks: 15 },
  { label: 'Captions, easy to read', marks: 10 },
  { label: 'Engagement: shares, saves and comments (top 50 reels)', marks: 30 },
];

export const REEL_CHECKLIST = [
  'One reel per person, solo entries only.',
  '50 to 90 seconds long, showing how you use Skillforall.',
  'Posted publicly on Instagram Reels or YouTube Shorts.',
  `Caption has ${HASHTAGS.join(' ')} and tags ${INSTAGRAM_HANDLE}.`,
  'Your own work. AI tools are fine if you say so in the caption.',
  'Only free or platform music.',
  'No hateful, political or unsafe content.',
  'Keep it public until results are announced.',
];

// ── Impact Ambassador ──────────────────────────────────────────────────────

export const FAIR_PLAY = [
  'Each person counts once, with their own mobile number and email.',
  'Learners do their own course and assessments. You can explain and guide, never take quizzes or submit work for anyone.',
  'Never pay, or promise money or a share of a prize, to anyone for signing up.',
  'Never ask anyone for money, OTP or bank details.',
  'Many sign-ups from one phone or network are checked. In a class or lab, keep the date and place of the session.',
];

// `origin` is the Skillforall site (where learners study), not this one.
export const inviteMessages = (code, link, origin = 'https://skillforall.org') => [
  {
    key: 'whatsapp',
    label: 'WhatsApp',
    text:
      `Free Adobe course + certificate on Skillforall by Ladli Foundation! 🎓\n` +
      `Sign up with my link (my code ${code} fills in automatically):\n${link}\n\n` +
      `20 minutes a day is enough. ${SAFETY_LINE}`,
  },
  {
    key: 'hinglish',
    label: 'Hinglish',
    text:
      `Bhai/behen, free mein Adobe seekho aur certificate pao! 📱\n` +
      `Mere link se register karo, code ${code} apne aap bhar jayega:\n${link}\n\n` +
      `Bilkul free hai. Koi OTP ya paise mat dena kisi ko.`,
  },
  {
    key: 'linkedin',
    label: 'LinkedIn',
    text:
      `I'm an Impact Ambassador in the Skill for All Challenge by Ladli Foundation. ` +
      `Learn Adobe skills for free, at your own pace, and earn a free certificate.\n\n` +
      `Join with my link: ${link}\n\n${HASHTAGS.join(' ')} #Adobe #Upskilling`,
  },
  {
    key: 'reminder',
    label: 'Reminder to a learner',
    text:
      `Hi! Just checking in on your Skillforall course. You're close to your free Adobe certificate. ` +
      `Pick up where you left off: ${origin}/learning\n\n${SAFETY_LINE}`,
  },
];

// ── Sharing ────────────────────────────────────────────────────────────────

export const shareUrls = {
  whatsapp: (text) => `https://wa.me/?text=${encodeURIComponent(text)}`,
  linkedin: (url) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
  x: (text) => `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`,
};

// LinkedIn "Add to profile" → Licenses & certifications, prefilled.
export function addCertificateToLinkedIn({ courseTitle, issuedAt, certId, verifyUrl }) {
  const d = issuedAt ? new Date(issuedAt) : new Date();
  const q = new URLSearchParams({
    startTask: 'CERTIFICATION_NAME',
    name: courseTitle || 'Skillforall certificate',
    organizationName: 'Ladli Foundation',
    issueYear: String(d.getFullYear()),
    issueMonth: String(d.getMonth() + 1),
  });
  if (certId) q.set('certId', certId);
  if (verifyUrl) q.set('certUrl', verifyUrl);
  return `https://www.linkedin.com/profile/add?${q.toString()}`;
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
