import { highlight } from '@/components/fx/Highlight';
import { cn } from '@/lib/cn';

// Header band for inner pages: soft moving colour in the corner, dotted
// texture, staggered entrance. `highlight` marks part of the title: on dark
// it turns yellow with a drawn underline, on light it gets the marker pen.
export default function PageHero({ eyebrow, title, intro, children, tone = 'light', highlight: part }) {
  const dark = tone === 'dark';
  return (
    <section
      className={cn(
        'relative isolate overflow-hidden border-b',
        dark ? 'border-transparent bg-gradient-to-br from-[#813287] via-[#6A2A72] to-[#501C58] text-white' : 'border-light-border bg-light-surface',
      )}
    >
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className={cn('aurora-blob -right-24 -top-24 h-72 w-72 animate-blob', dark ? 'bg-accent/60' : 'bg-primary/40')} />
        <div className={cn('aurora-blob -bottom-32 left-1/3 h-72 w-72 animate-blob', dark ? 'bg-[#6a2a9c]' : 'bg-accent/30')} style={{ animationDelay: '-9s' }} />
        <div className={cn('absolute inset-0', dark ? 'dot-grid opacity-30' : 'dot-grid-dark opacity-70')} />
      </div>
      <div className="hl-play container-x py-12 md:py-16">
        {eyebrow &&
          (dark ? (
            <p className="line-up inline-flex items-center rounded-full bg-white/10 px-4 py-1.5 text-[12px] font-bold uppercase tracking-[1.2px] text-white/90 ring-1 ring-white/20">
              {eyebrow}
            </p>
          ) : (
            <p className="eyebrow line-up">{eyebrow}</p>
          ))}
        <h1
          className={cn('line-up mt-4 max-w-3xl text-[34px] font-extrabold leading-[1.15] tracking-[-1px] sm:text-[46px]', dark ? 'text-white' : 'text-light-text')}
          style={{ '--d': '100ms' }}
        >
          {dark
            ? highlight(title, part, { kind: 'swoosh', color: '#FFD23F', textClass: 'text-[#FFD23F]' })
            : highlight(title, part, { tone: 'yellow' })}
        </h1>
        {intro && (
          <p className={cn('line-up mt-4 max-w-2xl text-[16px] leading-relaxed', dark ? 'text-white/85' : 'text-light-text-muted')} style={{ '--d': '200ms' }}>
            {intro}
          </p>
        )}
        {children && <div className="line-up mt-7" style={{ '--d': '300ms' }}>{children}</div>}
      </div>
    </section>
  );
}
