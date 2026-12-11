import { Sparkles } from 'lucide-react';
import { HOOKS } from '@/config/content';

// Endless strip of the plan's Hinglish hooks. Content is duplicated once so
// the -50% loop is seamless; the copy is hidden from screen readers.
export default function HookMarquee() {
  const row = (hidden) => (
    <ul className="flex shrink-0 items-center gap-8 pr-8" aria-hidden={hidden || undefined}>
      {HOOKS.map((h) => (
        <li key={h} className="flex items-center gap-8 whitespace-nowrap text-[15px] font-semibold text-light-text sm:text-[17px]">
          {h}
          <Sparkles size={16} className="text-accent" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="mask-fade-x overflow-hidden border-y border-light-border bg-light-surface py-4">
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
