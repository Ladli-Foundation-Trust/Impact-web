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

// ── FINAL reward structure (approved 15 Dec 2026) ─────────────────────────
// The ONLY rewards for Impact Ambassador AND Teach for Impact (identical for
// both). Mirrors adobe-lms-backend src/config/impact.js (the backend's
// GET /impact/me → campaign.levels / campaign.specialReward win at runtime).
// There are no rank-based / top-10 prizes in either initiative.
// `min` = verified registrations: a learner who signed up with the code and
// earned their certificate.
//   digital  = soft copies, downloadable from My Rewards on the dashboard
//   physical = delivered to the registered home address
//   cash     = guaranteed cash prize at this milestone
export const LEVELS = [
  {
    key: 'junior', name: 'Junior Change Maker', min: 50, cash: 0,
    digital: ['badge', 'appreciation-certificate'],
    physical: [],
    rewards: ['Personalised Digital Badge (soft copy)', 'Appreciation Certificate (soft copy)'],
  },
  {
    key: 'volunteer', name: 'Impact Volunteer', min: 100, cash: 0,
    digital: ['badge', 'volunteering-certificate', 'impact-certificate'],
    physical: [],
    rewards: ['Personalised Digital Badge (soft copy)', 'Volunteering Certificate (soft copy)', 'Impact Certificate (soft copy)'],
  },
  {
    key: 'leader', name: 'Impact Leader', min: 500, cash: 0,
    digital: ['volunteering-certificate', 'appreciation-certificate', 'recommendation-letter'],
    physical: ['Medal', 'Volunteering Certificate', 'Appreciation Certificate', 'Letter of Recommendation'],
    rewards: ['Medal', 'Volunteering Certificate (soft copy + hard copy)', 'Appreciation Certificate (soft copy + hard copy)', 'Letter of Recommendation (LOR) (soft copy + hard copy)'],
  },
  {
    key: 'champion', name: 'Impact Champion', min: 1000, cash: 0,
    digital: ['volunteering-certificate', 'appreciation-certificate', 'recommendation-letter'],
    physical: ['Trophy', 'Medal', 'Volunteering Certificate', 'Appreciation Certificate', 'Letter of Recommendation'],
    rewards: ['Trophy', 'Medal', 'Volunteering Certificate (soft copy + hard copy)', 'Appreciation Certificate (soft copy + hard copy)', 'Letter of Recommendation (LOR) (soft copy + hard copy)'],
  },
  {
    key: 'hero', name: 'Impact Hero', min: 2000, cash: 10000,
    digital: ['volunteering-certificate', 'appreciation-certificate', 'recommendation-letter'],
    physical: ['Trophy', 'Medal', 'Volunteering Certificate', 'Appreciation Certificate', 'Letter of Recommendation'],
    rewards: ['Guaranteed ₹10,000 cash prize', 'Trophy', 'Medal', 'Volunteering Certificate (soft copy + hard copy)', 'Appreciation Certificate (soft copy + hard copy)', 'Letter of Recommendation (LOR) (soft copy + hard copy)'],
  },
];

// 10,000 verified registrations: ₹50,000 GUARANTEED for every eligible
// participant who gets there, and entry to a SEPARATE ₹1,00,000 competition
// (one per initiative), won by the qualifier with the highest verified count.
// The ₹1,00,000 is NOT guaranteed: never present it as such.
export const SPECIAL_REWARD = {
  key: 'special', name: 'Special Cash Rewards', min: 10000, guaranteed: 50000, competition: 100000,
};

export const HARD_COPY_NOTE = 'Hard copies are delivered to your registered home address.';

// Soft copies (GET /impact/me/documents/:type returns the PDF).
export const DOC_TYPES = {
  badge: 'Personalised Digital Badge',
  'appreciation-certificate': 'Appreciation Certificate',
  'volunteering-certificate': 'Volunteering Certificate',
  'impact-certificate': 'Impact Certificate',
  'recommendation-letter': 'Letter of Recommendation (LOR)',
};

// Best Reel: a separate jury competition (revised 15 Dec 2026), ranks 1–10,
// ₹1,00,000 in all.
export const REEL_PRIZES = [50000, 30000, 4000, 3000, 2500, 2500, 2000, 2000, 2000, 2000];

export const FALLBACK = {
  reelPrize: REEL_PRIZES[0],
  reelPrizes: REEL_PRIZES,
  consentAgeBelow: 18,
  reviewDays: 3,
  levels: LEVELS,
  specialReward: SPECIAL_REWARD,
};

// Rank prizes exist only for Best Reel now.
export const PRIZE_LADDER = { reel: REEL_PRIZES };
export const prizeTotal = (track) => (PRIZE_LADDER[track] || []).reduce((a, b) => a + b, 0);

// The five levels then the 10,000 special cash rewards, in ascending order.
export function milestonesOf(campaign = FALLBACK) {
  const levels = campaign.levels || LEVELS;
  const sp = campaign.specialReward || SPECIAL_REWARD;
  return [
    ...levels,
    {
      key: sp.key, name: sp.name, min: sp.min, cash: sp.guaranteed, special: true,
      digital: [], physical: [],
      rewards: [
        `Guaranteed ₹${Number(sp.guaranteed).toLocaleString('en-IN')} cash prize, for every eligible participant who reaches 10,000`,
        `Entry to the ₹${Number(sp.competition).toLocaleString('en-IN')} cash prize competition (won by the highest verified count; not guaranteed)`,
      ],
    },
  ];
}

// Level (title) reached for a count, and the next milestone (incl. 10,000).
export function progressOf(count = 0, campaign = FALLBACK) {
  const all = milestonesOf(campaign);
  const levels = campaign.levels || LEVELS;
  const current = [...levels].reverse().find((l) => count >= l.min) || null;
  const next = all.find((l) => count < l.min) || null;
  return { current, next, toNext: next ? next.min - count : 0 };
}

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
