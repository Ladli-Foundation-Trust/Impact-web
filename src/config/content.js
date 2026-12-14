// Copy for impact.skillforall.org, from "Skill for All Challenge — Impact
// Plan" (Ladli Foundation), with the decisions taken on 9 Dec 2026:
//   • age band 16–32 for entrants and the learners they skill (18–32 on
//     9 Dec, widened to 16–32 on 10 Dec)
//   • mobile number required and unique
// and the final "User Journey and Messages" plan (10 Dec 2026), updated
// with the final numbers on 12 Dec 2026:
//   • challenge runs 15 Dec 2026 to 28 Feb 2027
//   • levels at 10 / 100 / 500 / 1,000 / 2,000 people skilled
//   • National Impact Ambassador = rank 1 with at least 3,000
//   • cash for ranks 1–10 in each track (PRIZE_LADDER in lib/challenge):
//     Impact Ambassador ₹2,25,000, Best Reel ₹50,000
//   • after the certificate the participant chooses a path (Best Reel,
//     Impact Ambassador or both); a referral code works only after they
//     choose Impact Ambassador
//   • under 18: a parent gives consent (email link) before a reel entry or an
//     ambassador code
//
// Numbers that the backend also enforces (dates, age band, levels, minimums)
// come from GET /impact/summary at runtime when available; the values here
// are the fallback and the source for prize copy.

import { PRIZE_LADDER, TEACHER_CERTIFICATE_MIN, TEACHER_MINIMUMS, inr, prizeTotal } from '@/lib/challenge';

export const PRIZE_POOL = inr(prizeTotal('ambassador') + prizeTotal('reel') + prizeTotal('teacher')); // ₹5,00,000

export const DATES = {
  start: '15 Dec 2026',
  close: '28 Feb 2027, 11:59 pm',
  reelFormOpens: '15 Dec 2026',
};

// `at` (IST date) drives the "We're here" marker; steps without one have
// no fixed date yet.
export const TIMELINE = [
  { date: '15 Dec', at: '2026-12-15', label: 'Challenge launches' },
  { date: '28 Feb', at: '2027-02-28', label: 'Last date to qualify (11:59 pm)', strong: true },
  { date: 'After 28 Feb', label: 'Jury and verification' },
  { date: 'After verification', label: 'Winners announced' },
];

// Fallback only. Pages read the live band from the admin settings via
// lib/campaign.getAgeBand() (server) or useAgeBand() (client), and pass it
// to the copy builders below.
export const AGE_BAND = { min: 16, max: 32 };
export const ageRange = (band = AGE_BAND) => `${band.min}–${band.max}`;

export const STEPS = [
  { title: 'Register free', body: 'Sign up on Skillforall in 2 minutes. Pick Hindi or English for your messages.' },
  { title: 'Enroll in a course', body: 'Pick any one of the 6 free Adobe courses.' },
  { title: 'Learn at your pace', body: 'Short videos and readings, on your phone or laptop. 20 minutes a day is enough.' },
  { title: 'Get your certificate', body: 'Finish the quizzes and assignments to earn your free Adobe certificate.' },
  { title: 'Choose your path', body: 'Make a reel, become an Impact Ambassador, or do both.' },
];

// Stage 4 of the journey: the two paths a certificate unlocks.
export const PATHS = [
  {
    key: 'reel',
    href: '/best-reel',
    title: 'Make my reel',
    prize: 'Up to ₹20,000',
    what: 'Make one 50 to 90 second reel showing how you use Skillforall, post it publicly and submit the link.',
    time: 'About 30 minutes on a phone',
    also: 'Media feature and a Letter of Recommendation for the winner',
  },
  {
    key: 'ambassador',
    href: '/ambassador',
    title: 'Become an Impact Ambassador',
    prize: 'Up to ₹1,00,000',
    what: 'Share your personal link. Everyone who signs up with it and earns a certificate counts as a person you skilled.',
    time: 'A few minutes a day, through the challenge',
    also: 'Badges, certificates and a Letter of Recommendation along the way',
  },
];

export const COURSES = [
  'Generative AI Content Creation',
  'Social Media Content and Strategy',
  'Ideate and Visualize Creative Ideas Using AI Tools',
  'Adobe Express Crash Course',
  'Making Accessible Designs',
  'Multimedia Content Creation',
];

export const TRACKS = [
  {
    key: 'ambassador',
    href: '/ambassador',
    title: 'Impact Ambassador',
    cash: inr(prizeTotal('ambassador')),
    blurb: 'Get certified, choose "Become an Impact Ambassador", then skill others with your personal link. Rewards unlock at 10, 100, 500, 1,000 and 2,000 people skilled, and the top 10 win cash.',
    cta: 'How it works',
  },
  {
    key: 'reel',
    href: '/best-reel',
    title: 'Best Reel',
    cash: inr(prizeTotal('reel')),
    blurb: 'Make a 50 to 90 second reel showing how to use Skillforall and what you made. A jury picks the top 10.',
    cta: 'Reel rules',
  },
  {
    key: 'teacher',
    href: '/teach-for-impact',
    title: 'Teach for Impact',
    cash: inr(prizeTotal('teacher')),
    blurb: 'For teachers and trainers. Sign up as a teacher, share your class code, and help your students earn their free certificates. The top 10 teachers win cash.',
    cta: 'For teachers',
  },
];

// Level ladder (fallback; the backend's levels win when loaded).
export const LEVELS = [
  { key: 'starter', name: 'Impact Starter', min: 10, reward: 'Digital badge, and your name on the Impact Wall on the website' },
  { key: 'volunteer', name: 'Impact Volunteer', min: 100, reward: 'Impact Certificate and Volunteering Certificate, by email as PDFs' },
  { key: 'leader', name: 'Impact Leader', min: 500, reward: 'Featured in the weekly Impact Ambassadors post' },
  { key: 'champion', name: 'Impact Champion', min: 1000, reward: 'Letter of Recommendation from Ladli Foundation Trust, by email' },
  { key: 'hero', name: 'Impact Hero', min: 2000, reward: 'Media feature and awards event invitation' },
];

// National Impact Ambassador: rank 1 with at least this many (fallback;
// the backend's rankMinimum wins when loaded).
export const RANK_MINIMUM = 3000;
export const HERO_THRESHOLD = 2000;

const ORDINAL = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];

// Ranks 1–10 in each track, from PRIZE_LADDER (final prize table).
export const PRIZES = [
  ...PRIZE_LADDER.ambassador.map((amount, i) => ({
    track: 'Impact Ambassador',
    rank: i + 1,
    prize: i === 0 ? 'Rank 1 · National Impact Ambassador (at least 3,000 skilled)' : `Rank ${i + 1}`,
    cash: inr(amount),
    also: i === 0 ? 'Honoured on stage at the awards event, plus all level rewards' : 'All level rewards',
  })),
  ...PRIZE_LADDER.reel.map((amount, i) => ({
    track: 'Best Reel',
    rank: i + 1,
    prize: ORDINAL[i],
    cash: inr(amount),
    also: i === 0 ? 'Media feature, Letter of Recommendation' : i < 3 ? 'Media feature' : '',
  })),
  ...PRIZE_LADDER.teacher.map((amount, i) => ({
    track: 'Teach for Impact',
    rank: i + 1,
    prize: TEACHER_MINIMUMS[i] ? `Rank ${i + 1} (at least ${TEACHER_MINIMUMS[i].toLocaleString('en-IN')} students)` : `Rank ${i + 1}`,
    cash: inr(amount),
    also: i === 0 ? 'Honoured at the awards event, plus the Impact Certificate' : 'Impact Certificate',
  })),
];

export const skilledRules = (band = AGE_BAND) => [
  'They signed up with your link or code after you became an Impact Ambassador, or added your code once later from their Skillforall profile, before earning their certificate.',
  'They completed all assessments and earned their certificate between 15 Dec 2026 and 28 Feb 2027, 11:59 pm.',
  `They are ${band.min} to ${band.max} years old.`,
  'They are a real, unique person with their own mobile number, email and a single account.',
  'They pass verification if Ladli Foundation calls them.',
];

export const REEL_SCORING = [
  { label: 'How clearly the reel explains Skillforall', marks: 25 },
  { label: 'Creativity', marks: 20 },
  { label: 'Real story, own voice', marks: 15 },
  { label: 'Captions and easy to read', marks: 10 },
];

export const rulesFor = (band = AGE_BAND) => ({
  general: [
    'One account per person. Your name must match your government ID.',
    `Entrants and the learners they skill must be ${band.min} to ${band.max} years old on 15 Dec 2026.`,
    'Under 18? You can register and learn right away. A parent must give consent, through the link we email them, before you can submit a reel or become an Impact Ambassador.',
    'Your certificate unlocks two paths: Best Reel and Impact Ambassador. Choose one or both on your dashboard.',
    'We message you about your progress by email and dashboard notifications, in Hindi or English as you chose, and never between 9 pm and 9 am.',
    'Prizes are paid by bank transfer after an ID check, to the winner\'s own account.',
    'Prize money is subject to applicable taxes.',
    'Ladli Foundation staff, jury members and their families cannot win cash prizes.',
    'Ladli Foundation\'s decision is final.',
  ],
  reel: [
    'One reel per person. Solo entries only.',
    'The reel must be your own work. AI tools are allowed if you say so in the caption.',
    'Use only free or platform music.',
    'Keep the reel public until results are announced.',
    'No hateful, political or unsafe content.',
    'Ladli Foundation can repost your reel with your name.',
    'You may show your referral code in your reel.',
  ],
  referral: [
    'Your referral code works only after you earn your own certificate and choose "Become an Impact Ambassador" on your dashboard (and, if you are under 18, after a parent gives consent).',
    'The learner enters your code at sign-up, or adds it once later from their Skillforall profile. It counts only if it was entered before they earned their first certificate.',
    'Each learner can use only one code, and it can\'t be changed once saved.',
    'No self-referrals, and no accounts you create for anyone else.',
    'Learners must do their own course and assessments. You may explain, guide and run group sessions, but you may not take quizzes or submit assignments for anyone.',
    'Never pay, or promise money or a share of a prize, to anyone for signing up.',
    'Never ask a learner for money, OTPs or bank details.',
    'Many accounts or certificates from one phone, laptop or network are flagged for review. Shared devices in a classroom or lab are allowed when the teacher confirms the session.',
    'Before results, Ladli Foundation calls a random sample of at least 10% of the learners of every top-50 ambassador. If more than 1 in 5 sampled learners cannot confirm they did the course, the ambassador\'s whole count is reviewed and can be cancelled.',
  ],
  teacher: [
    'Teach for Impact is for teachers, lecturers, trainers and instructors aged 18 or over. Sign up on skillforall.org (choose "Teacher" when you register) with your own email and mobile number.',
    'Your class code (TFI-XXXXXX) unlocks after you finish one free course and earn your own certificate. Uploading an ID proof is optional.',
    'A teacher account is separate from a learner account. A teacher can\'t also be an Impact Ambassador, and a teacher\'s own certificates don\'t count.',
    `A student counts when they sign up with your code and earn their first certificate between 15 Dec 2026 and 28 Feb 2027, aged ${band.min} to ${band.max}, with their own mobile number and email.`,
    'Each top-10 prize has a minimum number of verified students. If no teacher reaches a prize\'s minimum, that prize is not given. Ties go to the teacher who reached the count first.',
    'Students must do their own course and assessments. Running class sessions in a lab is welcome; doing quizzes or assignments for students is not.',
    'Before results, Ladli Foundation calls a sample of the students of every top-10 teacher. Fake or bulk sign-ups lead to suspension and loss of every prize.',
    `Teachers with ${TEACHER_CERTIFICATE_MIN} or more verified students get a digital Impact Certificate after verification.`,
  ],
});

export const faqFor = (band = AGE_BAND) => [
  {
    q: 'Is it really free?',
    a: 'Yes. The courses and certificates are 100% free. We never ask for money, OTPs or bank details, and neither will a genuine Impact Ambassador.',
  },
  {
    q: 'When does my referral code work?',
    a: 'Once you earn your own certificate and choose "Become an Impact Ambassador" on your dashboard. Your code is the same one shown on your Skillforall profile.',
  },
  {
    q: 'I got my certificate. What now?',
    a: 'Choose your path on your dashboard: make a 50 to 90 second reel (top 10 win, up to ₹20,000), become an Impact Ambassador (top 10 win, up to ₹1,00,000), or do both.',
  },
  {
    q: 'I am under 18. Can I take part?',
    a: `Yes, if you are at least ${band.min}. Register and learn right away. Add a parent's email address when you sign up, and they get an email link to give consent. You can submit a reel or become an Impact Ambassador once they do.`,
  },
  {
    q: 'My friend already signed up without my code. Can they add it now?',
    a: 'Yes, once. They can add it from their Skillforall profile (Edit profile → Referred by). It counts for you only if they add it before they earn their first certificate, and it can\'t be changed after that.',
  },
  {
    q: 'Who counts as a person I skilled?',
    a: `Someone aged ${band.min}–${band.max} who used your code (at sign-up, or added once before their certificate) and earned their certificate between 15 Dec 2026 and 28 Feb 2027, with their own mobile number and email. Parents, neighbours and siblings count if they are in that age group.`,
  },
  {
    q: 'Why is my count "provisional"?',
    a: 'Dashboard counts update every few minutes and are checked before results. Final counts are set after verification calls, once the challenge closes on 28 Feb.',
  },
  {
    q: 'Can I take part in both Best Reel and Impact Ambassador?',
    a: 'Yes. Choose both paths on your dashboard. A reel can even carry your referral code, so one reel can help you in both tracks.',
  },
  {
    q: 'I am a teacher. How do I take part?',
    a: 'Register on Skill for All and choose "Teacher" (the Teach for Impact page links there). Finish one free course and earn your certificate: your class code and link unlock then. Share them with your students; each student who earns a free certificate with your code counts for you. The top 10 teachers win cash prizes.',
  },
  {
    q: 'Do teachers need to upload an ID proof?',
    a: 'No. It is optional. Your code unlocks as soon as you earn your own certificate on Skill for All.',
  },
  {
    q: 'How will winners be contacted?',
    a: 'Only from skillforall@ladlifoundation.org or our official pages. Ignore anyone else claiming to be from the challenge.',
  },
  {
    q: 'Is this a job guarantee?',
    a: 'No. You get real skills, a portfolio and a certificate that help your career, but it is not a job guarantee.',
  },
];

export const TRUST = [
  'Two-Time National Award Winner',
  'UN ECOSOC Special Consultative Status',
  'Registered on NSE Social Stock Exchange',
  '100% free',
];

export const TRUST_STATS = [
  { value: '3.5M+', label: 'people helped directly' },
  { value: '1.5L+', label: 'youth interns and volunteers trained' },
  { value: '539', label: 'school facilities built' },
];

// Hinglish hooks from the plan (marquee). "Mummy ko bhi sikhao" was replaced
// on 9 Dec: learners must be in the age band (16–32 since 10 Dec).
export const HOOKS = [
  'Ek certificate. Phir 100 logon ko sikhao.',
  'Roz 100 reels dekhte ho. Ek banao, ₹20,000 jeeto.',
  'Resume mein likho: maine 1,000 logon ko skill kiya.',
  '100 log = Impact Certificate.',
  '1,000 log = Recommendation Letter.',
  'Har dost jo seekhe = 1 ghanta volunteering.',
  'Bhai-behen, dost ko sikhao.',
  'Tum seekho. Doston ko sikhao. ₹1,00,000 jeeto.',
  'Stage pe sammaan tumhara.',
];

// Share copy for WhatsApp etc. (Hinglish hooks from the plan).
export const shareMessage = (code, link) =>
  `Free Adobe course + certificate on Skillforall by Ladli Foundation! 🎓\n` +
  `Sign up with my code *${code}* and learn with me:\n${link}\n\n` +
  `100% free. Never share OTPs or pay anyone. ${'#SkillForAllChallenge'}`;
