import { ChevronDown, Film, GraduationCap, Scale, ShieldCheck } from 'lucide-react';
import { faqFor, rulesFor } from '@/config/content';
import { OFFICIAL } from '@/config/site';
import { getAgeBand } from '@/lib/campaign';
import PageHero from '@/components/home/PageHero';
import Reveal from '@/components/fx/Reveal';

export const metadata = { title: 'Rules & FAQ' };
// Re-render at most every 60 s so the age band follows /admin/settings.
export const revalidate = 60;

export default async function RulesPage() {
  const band = await getAgeBand();
  const RULES = rulesFor(band);
  const FAQ = faqFor(band);
  const SECTIONS = [
    { id: 'general', title: 'General rules', Icon: Scale, items: RULES.general },
    { id: 'referral', title: 'Referral and fair-play rules', Icon: ShieldCheck, items: RULES.referral },
    { id: 'reel', title: 'Reel rules', Icon: Film, items: RULES.reel },
    { id: 'teachers', title: 'Teach for Impact rules', Icon: GraduationCap, items: RULES.teacher },
  ];
  return (
    <>
      <PageHero
        eyebrow="Rules & FAQ"
        title="Play fair, win fair"
        highlight="win fair"
        intro="Any fake reel engagement, fake account or fake learner disqualifies the entrant from every track."
      >
        <nav className="flex flex-wrap gap-2" aria-label="Jump to">
          {[...SECTIONS, { id: 'faq', title: 'FAQ' }].map((s) => (
            <a key={s.id} href={`#${s.id}`} className="chip border border-light-border bg-white text-light-text transition hover:border-primary/40 hover:text-primary">
              {s.title}
            </a>
          ))}
        </nav>
      </PageHero>

      <section className="container-x py-12">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-10">
            {SECTIONS.map(({ id, title, Icon, items }) => (
              <Reveal key={id} id={id}>
                <h2 className="flex items-center gap-2 text-[20px] font-bold text-light-text">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon size={16} /></span>
                  {title}
                </h2>
                <ol className="mt-4 space-y-3">
                  {items.map((r, i) => (
                    <li key={r} className="flex gap-3 text-[15px] leading-relaxed text-light-text">
                      <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-light-surface text-[12px] font-bold text-light-text-muted">{i + 1}</span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ol>
              </Reveal>
            ))}
            <p className="text-[14px] text-light-text-muted">
              Soft copies of badges, certificates and Letters of Recommendation are issued digitally after final
              verification. From 500 verified registrations, medals, trophies and hard copies are delivered to your registered
              home address.
            </p>
          </div>

          <aside id="faq">
            <h2 className="text-[20px] font-bold text-light-text">Questions</h2>
            <div className="mt-5 space-y-3">
              {FAQ.map((f, i) => (
                <Reveal key={f.q} delay={i * 50}>
                  <details className="card group p-4 transition open:shadow-lift">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-[15px] font-semibold text-light-text">
                      {f.q}
                      <ChevronDown size={18} className="mt-0.5 shrink-0 text-primary transition group-open:rotate-180" />
                    </summary>
                    <p className="mt-2 text-[14px] leading-relaxed text-light-text-muted">{f.a}</p>
                  </details>
                </Reveal>
              ))}
            </div>
            <p className="mt-6 text-[13px] text-light-text-muted">
              Still stuck? Write to <a className="font-semibold text-primary underline" href={`mailto:${OFFICIAL.email}`}>{OFFICIAL.email}</a>.
            </p>
          </aside>
        </div>
      </section>
    </>
  );
}
