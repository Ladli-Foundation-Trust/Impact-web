import Link from 'next/link';
import Image from 'next/image';
import ladliLogo from '@/assets/ladliLogo.png';
import { OFFICIAL, MAIN_SITE_URL } from '@/config/site';

export default function Footer() {
  const socials = [OFFICIAL.instagram, OFFICIAL.youtube, OFFICIAL.x, OFFICIAL.facebook, OFFICIAL.linkedin];
  return (
    <footer className="mt-16 border-t border-light-border bg-light-surface">
      <div className="container-x grid gap-8 py-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Image src={ladliLogo} alt="Ladli Foundation Trust" style={{ height: 44, width: 'auto' }} />
          <p className="mt-3 max-w-md text-[13px] leading-relaxed text-light-text-muted">
            Ladli Foundation Trust · Two-Time National Award Winner · UN ECOSOC Special Consultative Status ·
            100% free · Not a job guarantee · T&amp;C apply
          </p>
          <p className="mt-3 text-[13px] font-semibold text-light-text">
            We never ask for money, OTPs or bank details. Winners are contacted only from{' '}
            <a className="text-primary underline" href={`mailto:${OFFICIAL.email}`}>{OFFICIAL.email}</a>.
          </p>
        </div>
        <div>
          <p className="text-[13px] font-bold text-light-text">Challenge</p>
          <ul className="mt-3 space-y-2 text-[13px] text-light-text-muted">
            <li><Link href="/ambassador" className="hover:text-primary">Impact Ambassador</Link></li>
            <li><Link href="/best-reel" className="hover:text-primary">Best Reel</Link></li>
            <li><Link href="/leaderboard" className="hover:text-primary">Leaderboard</Link></li>
            <li><Link href="/winners" className="hover:text-primary">Hall of Fame</Link></li>
            <li><Link href="/rules" className="hover:text-primary">Rules &amp; FAQ</Link></li>
            <li><a href={MAIN_SITE_URL} className="hover:text-primary">Skillforall courses</a></li>
          </ul>
        </div>
        <div>
          <p className="text-[13px] font-bold text-light-text">Official pages</p>
          <ul className="mt-3 space-y-2 text-[13px] text-light-text-muted">
            {socials.map((s) => (
              <li key={s.href}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-primary">{s.label}</a>
              </li>
            ))}
            <li><a href={OFFICIAL.website.href} target="_blank" rel="noopener noreferrer" className="hover:text-primary">{OFFICIAL.website.label}</a></li>
          </ul>
        </div>
      </div>
      {/* Extra bottom space on mobile so the sticky CTA never covers the footer. */}
      <div className="border-t border-light-border py-4 pb-24 text-center text-[12px] text-light-text-muted md:pb-4">
        © {new Date().getFullYear()} Ladli Foundation Trust · Adobe Creative &amp; AI Digital Skills Accelerator
      </div>
    </footer>
  );
}
