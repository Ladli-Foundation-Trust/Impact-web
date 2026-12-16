'use client';

import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Instagram, Linkedin, Lock, Share2 } from 'lucide-react';
import { POSTER_SIZES, downloadDataUrl, drawPoster, posterFileName, sharePosterFile } from '@/lib/posters';
import { copyText, shareUrls } from '@/lib/challenge';
import { cn } from '@/lib/cn';

// Pick a poster (certificate, ambassador, level, reel…), pick a size, then
// download it or share it to LinkedIn / Instagram.
//   posters: [{ kind, id?, label, data, caption, shareUrl, locked?: 'why' }]
// `id` tells apart several posters of the same kind (one per level); it
// defaults to `kind`. `initialKind` matches an id.
export default function PosterStudio({ posters, initialKind, className }) {
  const available = posters.filter(Boolean).map((p) => ({ ...p, id: p.id || p.kind }));
  const [kind, setKind] = useState(() => {
    const first = available.find((p) => p.id === initialKind && !p.locked) || available.find((p) => !p.locked);
    return first?.id || available[0]?.id;
  });
  const [size, setSize] = useState('post');
  const [img, setImg] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [note, setNote] = useState('');

  const current = available.find((p) => p.id === kind) || available[0];
  const dataKey = useMemo(() => JSON.stringify(current?.data || {}), [current]);

  useEffect(() => {
    if (!current || current.locked) {
      setImg('');
      return undefined;
    }
    let cancelled = false;
    setBusy(true);
    drawPoster(current.kind, size, current.data)
      .then((url) => { if (!cancelled) setImg(url); })
      .catch(() => { if (!cancelled) setImg(''); })
      .finally(() => { if (!cancelled) setBusy(false); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.id, current?.locked, size, dataKey]);

  if (!current) return null;
  const fileName = posterFileName(current.id, size);

  const flash = (msg) => {
    setNote(msg);
    setTimeout(() => setNote(''), 4000);
  };

  const onShare = async (target) => {
    if (!img) return;
    const shared = await sharePosterFile(img, fileName, current.caption);
    if (shared) return;
    // Desktop: no file sharing. Download the image and copy the caption, then
    // open the network so the user can attach it.
    downloadDataUrl(img, fileName);
    await copyText(current.caption || '');
    if (target === 'linkedin') {
      window.open(shareUrls.linkedin(current.shareUrl || window.location.origin), '_blank', 'noopener');
      flash('Poster downloaded and caption copied. Attach the image to your LinkedIn post.');
    } else if (target === 'instagram') {
      flash('Poster downloaded and caption copied. Open Instagram on your phone and post it (or add it to your story).');
    } else {
      flash('Poster downloaded and caption copied.');
    }
  };

  const onCopy = async () => {
    if (await copyText(current.caption || '')) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  const ratio = POSTER_SIZES[size];

  return (
    <div className={cn('rounded-[18px] border border-light-border bg-white p-4 shadow-card sm:p-5', className)}>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Poster">
        {available.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={p.id === current.id}
            onClick={() => setKind(p.id)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition',
              p.id === current.id ? 'bg-primary text-white' : 'bg-primary/10 text-primary hover:bg-primary/15',
            )}
          >
            {p.locked ? <Lock size={12} /> : null}
            {p.label}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-start">
        <div
          className="relative mx-auto w-full max-w-[360px] overflow-hidden rounded-[14px] bg-primary-dark"
          style={{ aspectRatio: `${ratio.w} / ${ratio.h}` }}
        >
          {current.locked ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center text-white">
              <Lock size={28} className="text-white/80" />
              <p className="text-[14px] font-semibold">{current.locked}</p>
            </div>
          ) : img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} alt={`${current.label} poster`} className={cn('h-full w-full object-contain transition-opacity', busy && 'opacity-60')} />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-[13px] text-white/80">Drawing your poster…</div>
          )}
        </div>

        <div>
          <p className="text-[12px] font-bold uppercase tracking-wider text-light-text-muted">Size</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {Object.entries(POSTER_SIZES).map(([key, s]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSize(key)}
                className={cn(
                  'rounded-[10px] border px-2 py-2 text-center transition',
                  size === key ? 'border-primary bg-primary/5 text-primary' : 'border-light-border text-light-text hover:border-primary/40',
                )}
              >
                <span className="block text-[13px] font-bold">{s.label}</span>
                <span className="block text-[11px] text-light-text-muted">{s.hint}</span>
              </button>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={!img}
              onClick={() => onShare('linkedin')}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0A66C2] px-4 py-2.5 text-[13px] font-bold text-white transition hover:opacity-90 disabled:opacity-50"
            >
              <Linkedin size={15} /> LinkedIn
            </button>
            <button
              type="button"
              disabled={!img}
              onClick={() => onShare('instagram')}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-accent px-4 py-2.5 text-[13px] font-bold text-white transition hover:bg-accent-dark disabled:opacity-50"
            >
              <Instagram size={15} /> Instagram
            </button>
            <button
              type="button"
              disabled={!img}
              onClick={() => downloadDataUrl(img, fileName)}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary/10 px-4 py-2.5 text-[13px] font-bold text-primary transition hover:bg-primary/15 disabled:opacity-50"
            >
              <Download size={15} /> Download
            </button>
            <button
              type="button"
              disabled={!img}
              onClick={() => onShare('any')}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary/10 px-4 py-2.5 text-[13px] font-bold text-primary transition hover:bg-primary/15 disabled:opacity-50"
            >
              <Share2 size={15} /> Share
            </button>
          </div>
          {note ? <p className="mt-2 text-[12px] font-medium text-success" role="status">{note}</p> : null}

          {current.caption ? (
            <div className="mt-4">
              <div className="flex items-center justify-between">
                <p className="text-[12px] font-bold uppercase tracking-wider text-light-text-muted">Caption</p>
                <button type="button" onClick={onCopy} className="inline-flex items-center gap-1 text-[12px] font-bold text-primary">
                  {copied ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
                </button>
              </div>
              <p className="mt-1.5 whitespace-pre-line rounded-[10px] bg-light-surface p-3 text-[13px] leading-relaxed text-light-text">
                {current.caption}
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
