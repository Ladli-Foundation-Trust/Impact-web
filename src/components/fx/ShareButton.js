'use client';

import { useState } from 'react';
import { Check, Share2 } from 'lucide-react';
import { IMPACT_SITE_URL } from '@/config/site';
import { ageRange } from '@/config/content';
import { useAgeBand } from '@/components/LiveStats';
import { cn } from '@/lib/cn';

const shareText = (band) =>
  `Free Adobe courses + certificate by Ladli Foundation, plus badges, certificates, medals, trophies and a guaranteed ₹10,000 when you skill 2,000+ friends! Ages ${ageRange(band)}. #SkillForAllChallenge`;

// Native share sheet where available, WhatsApp otherwise.
export default function ShareButton({ className, label = 'Share this challenge', url, light = false }) {
  const [done, setDone] = useState(false);
  const TEXT = shareText(useAgeBand());
  const link = url || (typeof window !== 'undefined' ? window.location.href : IMPACT_SITE_URL);

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Skill for All Challenge', text: TEXT, url: link });
        setDone(true);
        setTimeout(() => setDone(false), 2500);
      } catch { /* cancelled */ }
      return;
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${TEXT}\n${link}`)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <button type="button" onClick={share} className={cn(light ? 'btn-ghost-light' : 'btn-secondary', className)}>
      {done ? <Check size={17} /> : <Share2 size={17} />} {done ? 'Thanks for sharing!' : label}
    </button>
  );
}
