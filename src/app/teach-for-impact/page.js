import Link from 'next/link';
import { CheckCircle2, GraduationCap, QrCode, ShieldCheck, Trophy, UserPlus, Users } from 'lucide-react';
import { LevelLadder, SafetyNote, SectionHeading } from '@/components/Blocks';
import PageHero from '@/components/home/PageHero';
import Reveal from '@/components/fx/Reveal';
import TeacherBoard from '@/components/teachers/TeacherBoard';
import { ageRange } from '@/config/content';
import { getAgeBand } from '@/lib/campaign';
import { teacherRegisterUrl } from '@/config/site';

export const metadata = { title: 'Teach for Impact' };
export const revalidate = 60;

const HOW = [
  { Icon: UserPlus, title: 'Sign up as a teacher', body: 'Register on Skill for All as a Teacher, then finish one free course. Your class code unlocks with your certificate.' },
  { Icon: QrCode, title: 'Share your class code', body: 'Put the QR poster in your class, or share your link with your students or beneficiaries. They sign up free with your code.' },
  { Icon: Users, title: 'Help them finish', body: 'Your dashboard shows who signed up, who is learning and who is certified.' },
  { Icon: Trophy, title: 'Reach milestones', body: 'Each student who earns their free certificate counts. Rewards unlock at 50+, 100+, 500+, 1,000+, 2,000+ and 10,000+ students.' },
];

export default async function TeachForImpactPage() {
  const band = await getAgeBand();
  return (
    <>
      <PageHero
        tone="dark"
        eyebrow="Track 3 · ₹10,000 guaranteed at 2,000+ students"
        title="Teach for Impact"
        highlight="Impact"
        intro={`For teachers, lecturers, trainers and instructors. Bring free Adobe courses and certificates to your students (aged ${ageRange(band)}), and earn the same milestone rewards as Impact Ambassadors for the skills you build in your class.`}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <a href={teacherRegisterUrl()} className="btn-light"><GraduationCap size={18} /> Sign up as a teacher</a>
          <Link href="/login?next=/dashboard" className="btn-ghost-light">Teacher log in</Link>
        </div>
      </PageHero>

      <section className="container-x mt-16">
        <SectionHeading eyebrow="How it works" title="Four simple steps" />
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HOW.map(({ Icon, title, body }, i) => (
            <Reveal as="li" key={title} delay={i * 100} variant="scale">
              <div className="card h-full p-5">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon size={21} /></span>
                <p className="mt-4 text-[12px] font-bold uppercase tracking-wide text-light-text-muted">Step {i + 1}</p>
                <p className="text-[17px] font-bold text-light-text">{title}</p>
                <p className="mt-1 text-[14px] leading-snug text-light-text-muted">{body}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="container-x mt-20">
        <SectionHeading
          eyebrow="Rewards ladder"
          title="The same rewards as Impact Ambassadors, at 50+, 100+, 500+, 1,000+, 2,000+ and 10,000+ students"
          highlight="10,000+ students"
          intro="Counted in verified registrations: students who signed up with your class code and earned their certificate. Reach 2,000+ for a guaranteed ₹10,000."
        />
        <div className="mt-10"><LevelLadder unit="verified students" /></div>
      </section>

      <section className="container-x mt-20">
        <div className="max-w-3xl">
          <SectionHeading eyebrow="What counts" title="A student counts when" />
          <ul className="mt-6 space-y-3">
            {[
              'They sign up with your class code or link.',
              `They are ${ageRange(band)} years old on 15 Dec 2026.`,
              'They earn their first free certificate between 15 Dec 2026 and 28 Feb 2027.',
              'They use their own mobile number and email, and do their own course and assessments.',
            ].map((r) => (
              <li key={r} className="flex gap-3 text-[15px] text-light-text">
                <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-primary" /> {r}
              </li>
            ))}
          </ul>
          <div className="card mt-6 flex gap-3 p-4">
            <ShieldCheck size={20} className="mt-0.5 shrink-0 text-primary" />
            <p className="text-[14px] text-light-text">
              Lab sessions are welcome. Before results we call a sample of teachers&apos; students, so keep a note of
              the dates and places of your sessions. ID proof is optional.
            </p>
          </div>
        </div>
      </section>

      <section className="container-x mt-20" id="leaderboard">
        <SectionHeading eyebrow="Live" title="Teacher leaderboard" />
        <div className="mt-8"><TeacherBoard limit={100} /></div>
      </section>

      <section className="container-x mt-14">
        <SafetyNote />
        <p className="mt-4 text-[13px] text-light-text-muted">
          Read the full <Link href="/rules#teachers" className="font-semibold text-primary underline">Teach for Impact rules</Link>.
        </p>
      </section>
    </>
  );
}
