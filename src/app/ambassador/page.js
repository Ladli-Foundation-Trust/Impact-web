import Link from 'next/link';
import { CheckCircle2, Clock, QrCode, Share2, UserPlus, Users } from 'lucide-react';
import { LevelLadder, SafetyNote, SectionHeading } from '@/components/Blocks';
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
  { Icon: Share2, title: 'Share your link', body: 'Send your link to your friends on WhatsApp, or download your poster and QR code to share.' },
  { Icon: Users, title: 'Help them finish', body: 'A person counts only when they earn their certificate. Your dashboard shows who has signed up, who is learning and who is done.' },
  { Icon: Clock, title: 'Reach milestones', body: 'Counts update every few minutes. Rewards unlock at 50+, 100+, 500+, 1,000+, 2,000+ and 10,000+ people skilled.' },
];

export default async function AmbassadorPage() {
  const band = await getAgeBand();
  return (
    <>
      <PageHero
        tone="dark"
        eyebrow="Track 1 · ₹10,000 guaranteed at 2,000+ people skilled"
        title="Become an Impact Ambassador"
        highlight="Impact Ambassador"
        intro={`For certified young people aged ${ageRange(band)} who go on to skill others with their personal referral code. Earn badges, certificates, a medal, a trophy and guaranteed cash as you reach each milestone.`}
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
          title="Rewards unlock at 50+, 100+, 500+, 1,000+, 2,000+ and 10,000+ people skilled"
          highlight="10,000+"
          intro="Counted in verified registrations: people who signed up with your code and earned their certificate. Each verified person skilled also adds 1 hour to your Volunteering Certificate."
        />
        <div className="mt-10"><LevelLadder /></div>
      </section>

      <section className="mt-20 bg-light-surface py-16">
        <div className="container-x">
          <SectionHeading eyebrow="Try it" title="How far could you go?" center />
          <Reveal className="mt-10"><ImpactCalculator /></Reveal>
        </div>
      </section>

      <section className="container-x mt-20">
        <div className="max-w-3xl">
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
