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
  reelPrize: 31000,
  ambassadorPrize: 51000,
  consentAgeBelow: 18,
  reviewDays: 3,
  levels: [
    { key: 'starter', name: 'Impact Starter', min: 100, reward: 'Digital badge, and your name on the Impact Wall on the website' },
    { key: 'volunteer', name: 'Impact Volunteer', min: 500, reward: 'Impact Certificate and Volunteering Certificate, by email as PDFs' },
    { key: 'leader', name: 'Impact Leader', min: 1000, reward: 'Featured in the weekly Impact Ambassadors post' },
    { key: 'champion', name: 'Impact Champion', min: 2000, reward: 'Letter of Recommendation from Ladli Foundation Trust, by email' },
    { key: 'hero', name: 'Impact Hero', min: 3500, reward: 'Media feature and awards event invitation. The first 20 to reach this level get ₹2,100 after verification' },
  ],
  rankMinimum: 5000,
};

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

// ── Best Reel starter kit ──────────────────────────────────────────────────

export const REEL_MARKS = [
  { label: 'How clearly it explains Skillforall', marks: 25 },
  { label: 'Creativity', marks: 20 },
  { label: 'A real story, in your own voice', marks: 15 },
  { label: 'Captions, easy to read', marks: 10 },
  { label: 'Engagement: shares, saves and comments (top 50 reels)', marks: 30 },
];

export const REEL_HOOKS = [
  'Roz 100 reels dekhte ho. Ek banao, ₹31,000 jeeto.',
  'I learnt Adobe for free on my phone. Here is what I made in a week.',
  'Nobody told me a free Adobe certificate was this easy to get.',
  'POV: you finally have a certificate to put on LinkedIn.',
  'Ek certificate. Zero fees. Bas phone aur 20 minute roz.',
  'Before: no design skills. After: this.',
];

// Three script shapes for a 50–90 second reel.
export const REEL_SCRIPTS = [
  {
    title: 'Before and after',
    beats: [
      '0–5s: the hook, on screen and spoken.',
      '5–25s: what you couldn’t do before, and why you started.',
      '25–60s: screen-record Skillforall: the course, a lesson, the assessment.',
      '60–80s: show what you made and your certificate.',
      'Last 5s: “Free hai. Link bio mein.” Show your referral code if you have one.',
    ],
  },
  {
    title: 'A day of learning',
    beats: [
      '0–5s: “20 minutes a day. That’s it.”',
      '5–40s: quick cuts of you learning on your phone: bus, canteen, home.',
      '40–70s: the thing you made with Adobe Express, step by step.',
      '70–90s: your certificate on screen, and how to sign up.',
    ],
  },
  {
    title: 'Teach one trick',
    beats: [
      '0–5s: “One Adobe Express trick I learnt for free.”',
      '5–60s: teach it on screen, with captions.',
      '60–80s: where you learnt it: Skillforall, free, with a certificate.',
      'Last 5s: ask viewers to save and share.',
    ],
  },
];

// Free Adobe Express templates (search "reel" there).
export const REEL_TEMPLATES_URL = 'https://www.adobe.com/express/templates/';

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

// ── Impact Ambassador toolkit ──────────────────────────────────────────────

export const FAIR_PLAY = [
  'Each person counts once, with their own mobile number and email.',
  'Learners do their own course and assessments. You can explain and guide, never take quizzes or submit work for anyone.',
  'Never pay, or promise money or a share of a prize, to anyone for signing up.',
  'Never ask anyone for money, OTP or bank details.',
  'Many sign-ups from one phone or network are checked. In a class or lab, keep the date and place of the session.',
];

export const SKILL_HOUR_STEPS = [
  { title: 'Book a room and a time', body: 'One class, one hour. A classroom, a computer lab, a hostel common room or a video call all work.' },
  { title: 'Ask everyone to bring a phone', body: 'Each person needs their own phone with their own mobile number and email.' },
  { title: 'Register together (10 min)', body: 'Show your QR code on the screen or print the poster. Everyone signs up with your link so your code is filled in.' },
  { title: 'Start the first lesson together (30 min)', body: 'Pick a course (most people start with the Adobe Express Crash Course) and watch the first lessons together.' },
  { title: 'Make something (15 min)', body: 'Let everyone try one thing in Adobe Express. This is what keeps them coming back.' },
  { title: 'Set the goal (5 min)', body: 'They count for you only when they earn their certificate. Agree on a date to finish, and make a WhatsApp group to remind each other.' },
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
