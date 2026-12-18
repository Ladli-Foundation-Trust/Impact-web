import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Award, BookOpen, ChevronDown, ClipboardCheck, Film, GraduationCap, PlayCircle, UserPlus, Users } from 'lucide-react';
import adobeLogo from '@/assets/adobeLogo.png';
import { COURSES, TRACKS, faqFor } from '@/config/content';
import { coursesUrl, registerUrl } from '@/config/site';
import { getAgeBand } from '@/lib/campaign';
import { inr, prizeTotal } from '@/lib/challenge';
import { LevelLadder, PrizeCards, SafetyNote, SectionHeading, TrustStrip } from '@/components/Blocks';
import { HomeCounters, HomeLeaderboards } from '@/components/HomeLive';
import Hero from '@/components/home/Hero';
import ActivityTicker from '@/components/home/ActivityTicker';
import ImpactCalculator from '@/components/home/ImpactCalculator';
import Timeline from '@/components/home/Timeline';
import PrizePodiumBanner from '@/components/home/PrizePodiumBanner';
import Reveal from '@/components/fx/Reveal';
import Tilt from '@/components/fx/Tilt';
import ShareButton from '@/components/fx/ShareButton';
import { BrandTag, Mark, Swoosh } from '@/components/fx/Highlight';

// Re-render at most every 60 s so the age band follows /admin/settings.
export const revalidate = 60;

const TRACK_ICONS = { ambassador: Users, reel: Film, teacher: GraduationCap };
const TRACK_TONES = {
  ambassador: 'bg-primary text-white',
  reel: 'bg-accent text-white',
  teacher: 'bg-amber text-white',
};

const HOW_STEPS = [
  { Icon: UserPlus, title: 'Register & Enrol', body: 'Create your free account and choose a course.' },
  { Icon: PlayCircle, title: 'Start Learning', body: 'Watch videos and complete the lessons.' },
  { Icon: ClipboardCheck, title: 'Take the Quiz', body: 'Test your knowledge with a quick quiz.' },
  { Icon: Award, title: 'Get Certificate', body: 'Download your certificate and join the competitions!' },
];

export default async function HomePage() {
  const FAQ = faqFor(await getAgeBand());
  return (
    <>
      <Hero />

      {/* Cash rewards podium: overlaps the hero so it shows with little scrolling */}
      <section className="container-x relative z-10 -mt-12">
        <PrizePodiumBanner />
      </section>

      {/* Live counters + activity */}
      <section className="container-x mt-5 space-y-3">
        <HomeCounters />
        <ActivityTicker />
      </section>

      {/* Steps: each card lights up in turn (CSS only, .step-card) */}
      <section className="container-x mt-12 lg:mt-14" id="how">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="How it works"
            title="Get your free certificate in 4 easy steps"
            highlight="4 easy steps"
            intro="Register for free, complete a course and earn your certificate. It's that simple!"
          />
          <Reveal className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <a href={registerUrl()} className="btn-primary">
              Register Free <ArrowRight size={18} />
            </a>
            <a href={coursesUrl} className="btn-secondary">
              Explore 6 Free Courses
            </a>
          </Reveal>
        </div>

        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_STEPS.map(({ Icon, title, body }, i) => (
            <Reveal as="li" key={title} delay={i * 90}>
              <div className="step-card card card-hover relative h-full overflow-hidden p-5" style={{ '--step': i }}>
                <div className="flex items-center justify-between">
                  <span className="step-icon inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white">
                    <Icon size={21} />
                  </span>
                  <span className="text-[34px] font-extrabold leading-none text-primary/20" aria-hidden="true">{i + 1}</span>
                </div>
                <p className="mt-4 text-[17px] font-bold text-light-text">{title}</p>
                <p className="mt-1 text-[14px] leading-snug text-light-text-muted">{body}</p>
                <span className="step-bar" aria-hidden="true" />
              </div>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* Three paths */}
      <section className="container-x mt-12 lg:mt-14">
        <SectionHeading
          eyebrow="Then choose your path"
          title="Three paths, real rewards"
          highlight="real rewards"
          highlightTone="pink"
          intro="Learners: once you are certified, pick Make my reel, Become an Impact Ambassador, or both. Teachers: sign up as a teacher and skill your students with your class code."
          wide
        />
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {TRACKS.map((t, i) => {
            const Icon = TRACK_ICONS[t.key];
            return (
              <Reveal key={t.key} delay={i * 120} variant="scale">
                <Tilt className="h-full rounded-xl">
                  <Link href={t.href} className="card path-card group flex h-full flex-col p-5 transition hover:border-primary/40 hover:shadow-glow">
                    <span className="flex items-center gap-3">
                      <span className={`path-icon inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${TRACK_TONES[t.key]}`}>
                        <Icon size={24} />
                      </span>
                      <span className="text-[21px] font-bold leading-tight text-light-text">{t.title}</span>
                    </span>
                    <p className="mt-3 text-[14px] font-bold text-accent-dark">{t.prize}</p>
                    <p className="mt-2 flex-1 text-[14px] leading-relaxed text-light-text-muted">{t.blurb}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-[14px] font-semibold text-primary">
                      {t.cta} <ArrowRight size={16} className="transition group-hover:translate-x-1" />
                    </span>
                  </Link>
                </Tilt>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Calculator */}
      <section className="mt-12 bg-light-surface py-10 lg:mt-14 lg:py-12" id="calculator">
        <div className="container-x">
          <SectionHeading
            eyebrow="Impact calculator"
            title="Slide to see what you could win"
            highlight="you could win"
            intro="Every person you skill adds 1 point and 1 volunteering hour. See which milestone you reach and what it brings."
            center
          />
          <Reveal className="mt-6"><ImpactCalculator /></Reveal>
        </div>
        
      </section>

      {/* Ladder */}
      <section className="container-x mt-12">
        <LevelLadder
          header={(
            <SectionHeading
              eyebrow="Reward ladder"
              title="Every step up brings a reward"
              highlight="reward"
              intro="Skill more people to climb from Change Maker to Impact Hero."
            />
          )}
        />
      </section>

      {/* Leaderboards */}
      <section className="container-x mt-12 lg:mt-14" id="leaderboard">
        <SectionHeading
          eyebrow="Live leaderboard"
          title="Who is skilling the most people?"
          highlight="the most people"
          highlightTone="pink"
          intro="Counts update every few minutes. Rewards unlock at each milestone you reach."
          wide
        />
        <div className="mt-6"><HomeLeaderboards /></div>
      </section>

      {/* Courses */}
      <section className="container-x mt-12 lg:mt-14">
        <Reveal className="card grid items-center gap-6 overflow-hidden p-5 md:grid-cols-[1fr_1.5fr] md:p-7">
          <div>
            <Image src={adobeLogo} alt="Adobe" style={{ height: 34, width: 'auto' }} />
            <h2 className="h-section mt-4">
              The 6 <Mark>free</Mark> <BrandTag className="brand-tag-light" /> courses
            </h2>
            <p className="mt-3 text-[15px] text-light-text-muted">
              Finish any one of them, with its quizzes and assignments, to earn your free Adobe certificate.
            </p>
            <a href={coursesUrl} className="btn-primary mt-6">Browse courses</a>
          </div>
          <ul className="grid gap-2 sm:grid-cols-2">
            {COURSES.map((c, i) => (
              <Reveal as="li" key={c} delay={i * 60}>
                <a href={coursesUrl} className="flex h-full items-start gap-3 rounded-lg bg-light-surface p-4 text-[14px] font-semibold text-light-text transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-lift">
                  <BookOpen size={18} className="mt-0.5 shrink-0 text-primary" /> {c}
                </a>
              </Reveal>
            ))}
          </ul>
        </Reveal>
      </section>

      {/* Prizes */}
      <section className="container-x mt-12 lg:mt-14" id="prizes">
        <SectionHeading
          eyebrow="Best Reel prizes"
          title={`${inr(prizeTotal('reel'))} for the top 10 reels`}
          highlight={inr(prizeTotal('reel'))}
          intro="Best Reel is a separate jury competition. You can enter it and be an Impact Ambassador too."
          wide
        />
        <div className="mt-6"><PrizeCards track="Best Reel" /></div>
      </section>

      {/* Timeline */}
      <section className="container-x mt-12 lg:mt-14">
        <SectionHeading eyebrow="Key dates" title="15 Dec 2026 to 31 Mar 2027" />
        <div className="mt-6"><Timeline /></div>
      </section>

      {/* FAQ teaser */}
      <section className="container-x mt-12 lg:mt-14">
        <SectionHeading eyebrow="Quick answers" title="Before you start" />
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {FAQ.slice(0, 4).map((f, i) => (
            <Reveal key={f.q} delay={i * 70}>
              <details className="card group h-full p-5 transition open:shadow-lift">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-[15px] font-semibold text-light-text">
                  {f.q}
                  <ChevronDown size={18} className="mt-0.5 shrink-0 text-primary transition group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-[14px] leading-relaxed text-light-text-muted">{f.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-4">
          <Link href="/rules" className="inline-flex items-center gap-1 text-[14px] font-semibold text-primary">All rules &amp; FAQ <ArrowRight size={15} /></Link>
        </Reveal>
      </section>

      <section className="container-x mt-12 space-y-3 lg:mt-14">
        <TrustStrip />
        <SafetyNote />
      </section>

      {/* Final CTA */}
      <section className="container-x mt-6">
        <Reveal variant="scale" className="relative isolate overflow-hidden rounded-2xl bg-primary px-6 py-9 text-center text-white md:px-12">
          <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
            <div className="aurora-blob -left-20 -top-20 h-64 w-64 animate-blob bg-accent" />
            <div className="aurora-blob -bottom-24 -right-10 h-72 w-72 animate-blob bg-primary-dark" style={{ animationDelay: '-8s' }} />
            <div className="dot-grid absolute inset-0 opacity-40" />
          </div>

          <h2 className="text-[28px] font-extrabold leading-[1.25] tracking-[-0.8px] sm:text-[38px]">
            Ek course karo. <Swoosh color="#FFD23F" className="text-[#FFD23F]">100 logon</Swoosh> ko sikhao.
            Impact badhao!
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-[18px] text-white/85">
            Khud seekho, doston ko sikhao aur har milestone par paao badges,
            certificates aur exciting rewards!
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={registerUrl()} className="btn-light">Register free <ArrowRight size={18} /></a>
            <Link href="/dashboard" className="btn-ghost-light">Open my Impact dashboard</Link>
            <ShareButton light />
          </div>
        </Reveal>
      </section>
    </>
  );
}
