'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, MessageCircle } from 'lucide-react';
import { inviteUrl } from '@/config/site';
import { shareMessage } from '@/config/content';

const PURPLE = '#813287';
const DEEP = '#501C58';
const PINK = '#F05B83';

// Wraps text onto lines no wider than maxWidth; returns the next y.
function wrap(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = word;
      y += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, y);
  return y + lineHeight;
}

// Personal poster (1080×1350, Instagram portrait): name, code, QR, link.
async function drawPoster({ name, code, link }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  const font = getComputedStyle(document.body).fontFamily || 'Arial, sans-serif';
  const f = (weight, size) => `${weight} ${size}px ${font}`;

  ctx.fillStyle = DEEP;
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.fillStyle = PURPLE;
  ctx.fillRect(0, 0, 1080, 520);

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = f(600, 30);
  ctx.fillText('SKILL FOR ALL CHALLENGE · LADLI FOUNDATION', 540, 110);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = f(800, 74);
  ctx.fillText('Learn a free', 540, 230);
  ctx.fillText('Adobe course', 540, 315);
  ctx.fillStyle = PINK;
  ctx.font = f(800, 56);
  ctx.fillText('with me!', 540, 400);

  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = f(500, 32);
  wrap(ctx, `${name} is an Impact Ambassador. Sign up with this code:`, 540, 470, 900, 40);

  // Code pill
  ctx.fillStyle = '#FFFFFF';
  const pillW = 620;
  ctx.beginPath();
  ctx.roundRect(540 - pillW / 2, 570, pillW, 130, 65);
  ctx.fill();
  ctx.fillStyle = DEEP;
  ctx.font = f(800, 84);
  ctx.fillText(code.split('').join(' '), 540, 666);

  // QR
  const qr = await QRCode.toDataURL(link, { margin: 1, width: 360, color: { dark: DEEP, light: '#FFFFFF' } });
  const img = new Image();
  await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; img.src = qr; });
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(540 - 200, 740, 400, 400, 28);
  ctx.fill();
  ctx.drawImage(img, 540 - 180, 760, 360, 360);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = f(600, 30);
  ctx.fillText(link.replace(/^https?:\/\//, ''), 540, 1195);

  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = f(500, 22);
  ctx.fillText('Two-Time National Award Winner · UN ECOSOC Special Consultative Status', 540, 1260);
  ctx.fillText('100% free · Never share OTPs or pay anyone · T&C apply', 540, 1295);

  return canvas.toDataURL('image/png');
}

export default function ShareKit({ code, firstName }) {
  const link = inviteUrl(code);
  const [qr, setQr] = useState(null);
  const [copied, setCopied] = useState(null);
  const [posterBusy, setPosterBusy] = useState(false);

  useEffect(() => {
    QRCode.toDataURL(link, { margin: 1, width: 320, color: { dark: DEEP, light: '#FFFFFF' } }).then(setQr).catch(() => {});
  }, [link]);

  const copy = async (text, what) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied(null), 2000);
    } catch { /* clipboard blocked: the text is visible to copy by hand */ }
  };

  const whatsapp = `https://wa.me/?text=${encodeURIComponent(shareMessage(code, link))}`;

  const downloadPoster = async () => {
    setPosterBusy(true);
    try {
      const url = await drawPoster({ name: firstName || 'Your friend', code, link });
      const a = document.createElement('a');
      a.href = url;
      a.download = `skillforall-impact-${code}.png`;
      a.click();
    } finally {
      setPosterBusy(false);
    }
  };

  return (
    <div className="card grid gap-6 p-5 md:grid-cols-[1fr_auto] md:p-6">
      <div className="min-w-0">
        <p className="text-[13px] font-semibold text-light-text-muted">Your referral code</p>
        <div className="mt-1 flex items-center gap-3">
          <p className="text-[36px] font-extrabold tracking-[0.12em] text-primary">{code}</p>
          <button type="button" onClick={() => copy(code, 'code')} className="rounded-full p-2 text-light-text-muted hover:bg-light-surface" aria-label="Copy code">
            {copied === 'code' ? <Check size={18} className="text-success" /> : <Copy size={18} />}
          </button>
        </div>

        <p className="mt-4 text-[13px] font-semibold text-light-text-muted">Your invite link</p>
        <div className="mt-1 flex items-center gap-2 rounded-[10px] border border-light-border bg-light-surface px-3 py-2.5">
          <span className="min-w-0 flex-1 truncate text-[14px] font-medium text-light-text">{link}</span>
          <button type="button" onClick={() => copy(link, 'link')} className="inline-flex items-center gap-1 text-[13px] font-semibold text-primary">
            {copied === 'link' ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy</>}
          </button>
        </div>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-primary bg-none bg-[#1FA855] hover:bg-[#1a9149]">
            <MessageCircle size={18} /> Share on WhatsApp
          </a>
          <button type="button" onClick={downloadPoster} disabled={posterBusy} className="btn-secondary">
            <Download size={18} /> {posterBusy ? 'Making poster…' : 'Download my poster'}
          </button>
        </div>
        <p className="mt-3 text-[12px] text-light-text-muted">
          Share this code with your friends. They enter it when they sign up, or add it once from their Skillforall profile. It counts only if
          they add it before they earn their certificate.
        </p>
      </div>
      <div className="flex flex-col items-center justify-center">
        {qr ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={qr} alt={`QR code for ${link}`} className="h-40 w-40 rounded-lg border border-light-border" />
        ) : (
          <div className="h-40 w-40 rounded-lg bg-light-surface" />
        )}
        {qr && (
          <a href={qr} download={`skillforall-qr-${code}.png`} className="mt-2 text-[12px] font-semibold text-primary">Download QR</a>
        )}
      </div>
    </div>
  );
}
