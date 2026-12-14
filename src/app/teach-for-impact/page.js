import Link from 'next/link';
import { Award, CheckCircle2, GraduationCap, QrCode, ShieldCheck, Trophy, UserPlus, Users } from 'lucide-react';
import { SafetyNote, SectionHeading } from '@/components/Blocks';
import PageHero from '@/components/home/PageHero';
import Reveal from '@/components/fx/Reveal';
import TeacherBoard from '@/components/teachers/TeacherBoard';
import { ageRange } from '@/config/content';
import { getAgeBand } from '@/lib/campaign';
import { teacherRegisterUrl } from '@/config/site';
import { PRIZE_LADDER, TEACHER_CERTIFICATE_MIN, TEACHER_MINIMUMS, inr, prizeTotal } from '@/lib/challenge';

export const metadata = { title: 'Teach for Impact' };
export const revalidate = 60;

const HOW = [
  { Icon: UserPlus, title: 'Sign up as a teacher', body: 'Register on Skill for All as a Teacher, then finish one free course. Your class code unlocks with your certificate.' },
  { Icon: QrCode, title: 'Share your class code', body: 'Put the QR poster in your class, or share your link. Students sign up free with your code.' },
  { Icon: Users, title: 'Help them finish', body: 'Your dashboard shows who signed up, who is learning and who is certified.' },
  { Icon: Trophy, title: 'Climb the board', body: 'Each student who earns their free certificate counts. The top 10 teachers win cash.' },
];

export default async function TeachForImpactPage() {
  const band = await getAgeBand();
  return (
    <>
      <PageHero
        tone="dark"
        eyebrow={`Track 3 · ${inr(prizeTotal('teacher'))} in cash`}
        title="Teach for Impact"
        highlight="Impact"
        intro={`For teachers, lecturers, trainers and instructors. Bring free Adobe courses and certificates to your students (aged ${ageRange(band)}), and win for the skills you build in your class.`}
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

      <section className="container-x mt-20 grid gap-10 lg:grid-cols-2">
        <div>
          <SectionHeading eyebrow="Cash prizes" title="The top 10 teachers win" />
          <div className="card mt-6 overflow-hidden">
            <table className="w-full text-left text-[14px]">
              <thead className="bg-light-surface text-[12px] uppercase tracking-wide text-light-text-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Rank</th>
                  <th className="px-4 py-3 font-semibold">Needs at least</th>
                  <th className="px-4 py-3 text-right font-semibold">Cash</th>
                </tr>
              </thead>
              <tbody>
                {PRIZE_LADDER.teacher.map((amount, i) => (
                  <tr key={amount + i} className="border-t border-light-border">
                    <td className="px-4 py-2.5 font-semibold text-light-text">{i + 1}</td>
                    <td className="px-4 py-2.5 text-light-text-muted">
                      {TEACHER_MINIMUMS[i] ? `${TEACHER_MINIMUMS[i].toLocaleString('en-IN')} students` : 'No minimum'}
                    </td>
                    <td className="px-4 py-2.5 text-right font-bold text-light-text">{inr(amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="mt-4 space-y-2 text-[13px] text-light-text-muted">
            <li>If no teacher reaches a rank&apos;s minimum, that prize is not given.</li>
            <li>Tie-break: the teacher who reached the tied count first wins.</li>
            <li className="flex gap-2"><Award size={15} className="mt-0.5 shrink-0 text-primary" /> {TEACHER_CERTIFICATE_MIN}+ verified students: a digital Impact Certificate.</li>
          </ul>
        </div>
        <div>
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
              Lab sessions are welcome. Before results we call a sample of each top teacher&apos;s students, so keep a note of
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
