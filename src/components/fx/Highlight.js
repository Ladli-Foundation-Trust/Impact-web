import { cn } from '@/lib/cn';

// Text highlighters, ported from the Skillforall hero. All solid colours
// (no gradients on text). They animate when an ancestor has `.is-visible`
// (set by <Reveal>) or `.hl-play` (always on, for heroes). See globals.css.

const MARKER_TONES = {
  yellow: 'hl-yellow', // light backgrounds: classic yellow highlighter
  pink: 'hl-pink', // light backgrounds: soft pink
  dark: 'hl-on-dark', // purple backgrounds: pink highlighter behind white text
};

// Highlighter pen sweeping behind the words.
export function Mark({ children, tone = 'yellow', delay, className }) {
  return (
    <span
      className={cn('hl-marker', MARKER_TONES[tone], className)}
      style={delay != null ? { '--hl-delay': `${delay}ms` } : undefined}
    >
      {children}
    </span>
  );
}

// Hand-drawn underline that draws itself in.
export function Swoosh({ children, color = '#FFD23F', delay, className }) {
  return (
    <span
      className={cn('hl-swoosh relative inline-block whitespace-nowrap', className)}
      style={delay != null ? { '--hl-delay': `${delay}ms` } : undefined}
    >
      {children}
      <svg
        aria-hidden="true"
        viewBox="0 0 120 12"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -bottom-[0.18em] left-0 h-[0.22em] min-h-[7px] w-full overflow-visible"
      >
        <path
          d="M2 9 C 30 2, 70 2, 118 7"
          pathLength="1"
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </span>
  );
}

// Tilted white tag in Adobe red, like the Skillforall hero.
export function BrandTag({ children = 'Adobe', className }) {
  return <span className={cn('brand-tag', className)}>{children}</span>;
}

// Wraps the first occurrence of `part` inside `text` with a highlighter.
// kind: 'mark' (marker) or 'swoosh' (underline + colour).
export function highlight(text, part, { kind = 'mark', tone = 'yellow', color, textClass } = {}) {
  if (!part || typeof text !== 'string') return text;
  const at = text.indexOf(part);
  if (at < 0) return text;
  const inner =
    kind === 'swoosh' ? (
      <Swoosh color={color} className={textClass}>{part}</Swoosh>
    ) : (
      <Mark tone={tone} className={textClass}>{part}</Mark>
    );
  return (
    <>
      {text.slice(0, at)}
      {inner}
      {text.slice(at + part.length)}
    </>
  );
}
