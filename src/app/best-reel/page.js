import Link from 'next/link';
import { Camera, Film, Hash, Send, Upload } from 'lucide-react';
import { PrizeCards, SectionHeading } from '@/components/Blocks';
import PageHero from '@/components/home/PageHero';
import { ReelFormStatus, ScoreBars } from '@/components/home/ReelBits';
import Reveal from '@/components/fx/Reveal';
import Tilt from '@/components/fx/Tilt';
import { rulesFor } from '@/config/content';
import { PRIZE_LADDER, inr, prizeTotal } from '@/lib/challenge';

// Reel rules don't mention age; the fallback band is fine here.
const RULES = rulesFor();
import { HASHTAGS, OFFICIAL, registerUrl } from '@/config/site';

export const metadata = { title: 'Best Reel' };

const STEPS = [
  { Icon: Upload, title: 'Get certified', body: <>Register and finish any one free course. <a className="font-semibold text-primary underline" href={registerUrl()}>Start here</a>.</> },
  { Icon: Camera, title: 'Film 50–90 seconds', body: 'Show how to use Skillforall and what you made with it. Your story, your voice.' },
  { Icon: Hash, title: 'Post it', body: <>On Instagram or YouTube Shorts with <span className="font-semibold">{HASHTAGS}</span>, tagging <span className="font-semibold">{OFFICIAL.instagram.label}</span>.</> },
  { Icon: Send, title: 'Submit the link', body: <>Paste your reel link and pick your certificate on the <Link href="/best-reel/submit" className="font-semibold text-primary underline">entry form</Link>.</> },
];

export default function BestReelPage() {
  return (
    <>
      <PageHero
        tone="dark"
        eyebrow={`Track 2 · ${inr(prizeTotal('reel'))} in cash · 1st prize ${inr(PRIZE_LADDER.reel[0])}`}
        title="Make the best 50–90 second reel"
        highlight="best"
        intro="Show how to use Skillforall and what you made with it. A jury of experts picks the top 10."
      >
        <div className="flex flex-col items-start gap-4">
          <ReelFormStatus />
          <Link href="/best-reel/submit" className="btn-light"><Film size={18} /> Submit your reel</Link>
        </div>
      </PageHero>

      <section className="container-x mt-16">
        <SectionHeading eyebrow="How to enter" title="Four steps to enter" />
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ Icon, title, body }, i) => (
            <Reveal as="li" key={title} delay={i * 100} variant="scale">
              <Tilt className="h-full rounded-xl">
                <div className="card h-full p-5">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent-dark"><Icon size={21} /></span>
                  <p className="mt-4 text-[12px] font-bold uppercase tracking-wide text-light-text-muted">Step {i + 1}</p>
                  <p className="text-[17px] font-bold text-light-text">{title}</p>
                  <p className="mt-1 text-[14px] leading-snug text-light-text-muted">{body}</p>
                </div>
              </Tilt>
            </Reveal>
          ))}
        </ol>
        <Reveal className="card mt-6 flex items-start gap-3 p-4">
          <Hash size={18} className="mt-0.5 shrink-0 text-primary" />
          <p className="text-[14px] text-light-text">
            <span className="font-bold">Two tracks, one reel.</span> Show your referral code in the reel, and everyone who signs
            up with it counts toward your Impact Ambassador total too.
          </p>
        </Reveal>
      </section>

      <section className="container-x mt-20 grid gap-10 lg:grid-cols-2">
        <div>
          <SectionHeading eyebrow="Judging" title="How the 100 marks work" />
          <Reveal className="card mt-6 p-6"><ScoreBars /></Reveal>
          <p className="mt-4 text-[14px] text-light-text-muted">
            The jury marks every valid reel out of 70. The top 50 get up to 30 more marks for shares, saves and comments. The
            jury picks the final top 10. Fake likes or fake followers remove the reel from the contest.
          </p>
        </div>
        <div>
          <SectionHeading eyebrow="Reel rules" title="Keep it real" />
          <ul className="mt-6 space-y-2.5">
            {RULES.reel.map((r, i) => (
              <Reveal as="li" key={r} delay={i * 60} variant="left" className="flex gap-2 text-[14px] text-light-text">
                <Film size={16} className="mt-0.5 shrink-0 text-primary" /> {r}
              </Reveal>
            ))}
          </ul>
          <p className="mt-4 text-[13px] text-light-text-muted">
            See all <Link href="/rules" className="font-semibold text-primary underline">rules</Link>.
          </p>
        </div>
      </section>

      <section className="container-x mt-20">
        <SectionHeading eyebrow="Prizes" title={`Top 10 reels share ${inr(prizeTotal('reel'))}`} />
        <div className="mt-8"><PrizeCards track="Best Reel" /></div>
        <Reveal className="mt-8">
          <Link href="/best-reel/submit" className="btn-primary"><Film size={18} /> Submit your reel</Link>
        </Reveal>
      </section>
    </>
  );
}
