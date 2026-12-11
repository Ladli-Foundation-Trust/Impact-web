import Link from 'next/link';
import { CheckCircle2, Clock, QrCode, Share2, UserPlus, Users } from 'lucide-react';
import { LevelLadder, PrizeCards, SafetyNote, SectionHeading } from '@/components/Blocks';
import PageHero from '@/components/home/PageHero';
import ImpactCalculator from '@/components/home/ImpactCalculator';
import Reveal from '@/components/fx/Reveal';
import Tilt from '@/components/fx/Tilt';
import { ageRange, skilledRules } from '@/config/content';
import { registerUrl } from '@/config/site';
import { getAgeBand } from '@/lib/campaign';

export const metadata = { title: 'Impact Ambassador' };
// Re-render at most every 60 s so the age band follows /admin/settings.
export const revalidate = 60;

const HOW = [
  { Icon: CheckCircle2, title: 'Get certified', body: 'Finish any one free course and earn your free Adobe certificate.' },
  { Icon: UserPlus, title: 'Become an ambassador', body: 'On your dashboard, choose "Become an Impact Ambassador". Your code and link start working right away. Under 18? A parent gives consent first.' },
  { Icon: Share2, title: 'Share your link', body: 'Send your link on WhatsApp, download your poster and QR, or run a Skill Hour in a class, community centre or at home.' },
  { Icon: Users, title: 'Help them finish', body: 'A person counts only when they earn their certificate. Your dashboard shows who has signed up, who is learning and who is done.' },
  { Icon: Clock, title: 'Climb the board', body: 'Counts update every few minutes. Official top-10 lists go up every Monday, with an Ambassador of the Week.' },
];

export default async function AmbassadorPage() {
  const band = await getAgeBand();
  return (
    <>
      <PageHero
        tone="dark"
        eyebrow="Track 1 · ₹1,25,000 in cash"
        title="Become an Impact Ambassador"
        highlight="Impact Ambassador"
        intro={`For certified young people aged ${ageRange(band)} who go on to skill others with their personal referral code. The ambassador who skills the most people is honoured by Ladli Foundation at the awards event.`}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/dashboard" className="btn-light"><QrCode size={18} /> Get my code and poster</Link>
          <a href={registerUrl()} className="btn-ghost-light">Not registered yet? Start here</a>
        </div>
      </PageHero>

      <section className="container-x mt-16">
        <SectionHeading eyebrow="How it works" title="Learn once. Then multiply it." />
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {HOW.map(({ Icon, title, body }, i) => (
            <Reveal as="li" key={title} delay={i * 100} variant="scale">
              <Tilt className="h-full rounded-xl">
                <div className="card h-full p-5">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon size={21} /></span>
                  <p className="mt-4 text-[12px] font-bold uppercase tracking-wide text-light-text-muted">Step {i + 1}</p>
                  <p className="text-[17px] font-bold text-light-text">{title}</p>
                  <p className="mt-1 text-[14px] leading-snug text-light-text-muted">{body}</p>
                </div>
              </Tilt>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="container-x mt-20">
        <SectionHeading
          eyebrow="Rewards ladder"
          title="Rewards unlock at 100, 500, 1,000, 2,000 and 3,500 people skilled"
          intro="Rewards stack: each level keeps everything from the levels below it. Each verified person skilled adds 1 hour to your Volunteering Certificate."
        />
        <div className="mt-10"><LevelLadder /></div>
      </section>

      <section className="mt-20 bg-light-surface py-16">
        <div className="container-x">
          <SectionHeading eyebrow="Try it" title="How far could you go?" center />
          <Reveal className="mt-10"><ImpactCalculator /></Reveal>
        </div>
      </section>

      <section className="container-x mt-20 grid gap-10 lg:grid-cols-2">
        <div>
          <SectionHeading eyebrow="What counts" title="A person counts as skilled when all of these are true" />
          <ul className="mt-6 space-y-3">
            {skilledRules(band).map((r, i) => (
              <Reveal as="li" key={r} delay={i * 70} variant="left" className="flex gap-3 text-[15px] text-light-text">
                <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-primary" /> {r}
              </Reveal>
            ))}
          </ul>
          <Reveal className="card mt-6 flex gap-3 p-4">
            <UserPlus size={20} className="mt-0.5 shrink-0 text-primary" />
            <p className="text-[14px] text-light-text">
              <span className="font-bold">Friend signed up without your code?</span> They can add it once from their Skillforall
              profile. It counts for you only if they add it before they earn their certificate.
            </p>
          </Reveal>
          <p className="mt-5 text-[14px] text-light-text-muted">
            Each learner counts once, even if they finish more than one course. Parents, neighbours and siblings count
            when they are in the age group.
          </p>
        </div>
        <div>
          <SectionHeading eyebrow="Cash prizes" title="Top ranks and the Impact Hero race" />
          <div className="mt-6"><PrizeCards track="Impact Ambassador" compact /></div>
          <ul className="mt-4 space-y-2 text-[13px] text-light-text-muted">
            <li>Rank 1, the National Impact Ambassador, needs at least 5,000 verified people skilled. If no one reaches 5,000, the title is not awarded.</li>
            <li>Ranks 2 and 3 go to the next highest verified counts.</li>
            <li>Tie-break: the ambassador who reached the tied count first wins.</li>
            <li>Impact Hero cash goes to the first 20 ambassadors whose 3,500th learner is verified, in the order they reached 3,500.</li>
          </ul>
        </div>
      </section>

      <section className="container-x mt-14">
        <SafetyNote />
        <p className="mt-4 text-[13px] text-light-text-muted">
          Read the full <Link href="/rules" className="font-semibold text-primary underline">referral and fair-play rules</Link>.
        </p>
      </section>
    </>
  );
}
