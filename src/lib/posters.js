// Share posters for the Skill for All Challenge, drawn on a canvas in the
// browser (no server, no upload). Three sizes:
//   post     1080×1350  Instagram feed / LinkedIn image post (portrait 4:5)
//   story    1080×1920  Instagram / WhatsApp story
//   linkedin 1200×627   LinkedIn / link-preview landscape
// The certificate poster carries the learner's actual certificate (the same
// artwork as the downloaded PDF, see lib/certificateLayout.js).
//
// Kinds: joined, certificate, ambassador (code + QR), level (badge),
// reel (entry). All text is drawn by us; images are the bundled logo and a
// QR code generated locally, so the canvas stays exportable.

import QRCode from 'qrcode';
import logo from '@/assets/skillforalllogo.png';
import certificateTemplate from '@/assets/certificate/template.png';
import { CERT_BG, CERT_H, CERT_INK, CERT_W, certificateLayout } from '@/lib/certificateLayout';

const DEEP = '#501C58';
const PURPLE = '#813287';
const PINK = '#F05B83';
const GOLD = '#F0A500';
const WHITE = '#FFFFFF';

export const POSTER_SIZES = {
  post: { w: 1080, h: 1350, label: 'Instagram post', hint: '1080 × 1350' },
  story: { w: 1080, h: 1920, label: 'Story', hint: '1080 × 1920' },
  linkedin: { w: 1200, h: 627, label: 'LinkedIn', hint: '1200 × 627' },
};

const loadImage = (src) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

let logoPromise = null;
const getLogo = () => {
  if (!logoPromise) logoPromise = loadImage(typeof logo === 'string' ? logo : logo.src);
  return logoPromise;
};

async function qrImage(text) {
  if (!text) return null;
  try {
    const url = await QRCode.toDataURL(text, { width: 600, margin: 1, errorCorrectionLevel: 'M', color: { dark: DEEP, light: '#FFFFFF' } });
    return loadImage(url);
  } catch {
    return null;
  }
}

// The actual certificate, drawn at 1600×1131 like the PDF.
async function certificateCanvas(d) {
  const layout = certificateLayout({ learnerName: d.name, courseTitle: d.courseTitle, issuedAt: d.issuedAt, udin: d.udin });
  const [template, qr] = await Promise.all([
    loadImage(certificateTemplate.src),
    layout.qr
      ? QRCode.toDataURL(d.verifyUrl || d.udin, { width: 360, margin: 0, errorCorrectionLevel: 'M', color: { dark: CERT_INK, light: '#0000' } }).then(loadImage)
      : null,
  ]);
  if (!template) throw new Error('Certificate artwork did not load');
  const canvas = document.createElement('canvas');
  canvas.width = CERT_W;
  canvas.height = CERT_H;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(template, 0, 0, CERT_W, CERT_H);
  ctx.fillStyle = CERT_BG;
  ctx.fillRect(layout.cover.x, layout.cover.y, layout.cover.w, layout.cover.h);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  for (const box of [layout.name, layout.course, layout.date, layout.udinLabel, layout.udinValue]) {
    if (!box?.text) continue;
    ctx.font = `700 ${box.size}px Helvetica, Arial, sans-serif`;
    ctx.fillStyle = box.color;
    ctx.fillText(box.text, box.x + box.w / 2, box.y + box.size * 0.72); // PDFKit's baseline
  }
  if (qr) ctx.drawImage(qr, layout.qr.x, layout.qr.y, layout.qr.size, layout.qr.size);
  return canvas;
}

// Landscape: text left, certificate right. Portrait: headline, then the
// certificate across the full width.
function drawCertificatePoster(ctx, { w, h, pad, size, f, c, cert }) {
  const landscape = size === 'linkedin';
  const story = size === 'story';
  const cw = landscape ? 740 : w - 80;
  const ch = (cw * CERT_H) / CERT_W;
  const x = landscape ? w - cw - 36 : 40;
  const y = landscape ? (h - 14 - ch) / 2 : (h - ch) / 2 + 40;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 10;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(cert, x, y, cw, ch);
  ctx.restore();

  ctx.fillStyle = WHITE;
  if (landscape) {
    const colW = x - pad - 28;
    ctx.font = f(800, 38);
    wrap(ctx, c.headline, colW, 5).forEach((line, i) => ctx.fillText(line, pad, 220 + i * 48));
    fitFont(ctx, c.footer, f, 700, 22, 14, colW);
    ctx.fillText(c.footer, pad, h - 80);
    ctx.fillStyle = PINK;
    ctx.font = f(600, 20);
    ctx.fillText('#SkillForAllChallenge', pad, h - 48);
    return;
  }
  ctx.textAlign = 'center';
  const px = story ? 76 : 60;
  ctx.font = f(800, px);
  const lines = wrap(ctx, c.headline, w - pad * 2, 3);
  lines.forEach((line, i) => ctx.fillText(line, w / 2, y - (story ? 110 : 56) - (lines.length - 1 - i) * px * 1.15));
  ctx.font = f(700, story ? 40 : 32);
  ctx.fillText(c.footer, w / 2, y + ch + (story ? 120 : 84));
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.font = f(600, story ? 28 : 24);
  ctx.fillText('#SkillForAllChallenge  #LadliFoundation', w / 2, y + ch + (story ? 176 : 128));
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Wraps text to maxWidth; returns the lines (at most maxLines, last one
// ellipsised).
function wrap(ctx, text, maxWidth, maxLines = 3) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width <= maxWidth || !line) line = test;
    else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    let last = kept[maxLines - 1];
    while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1);
    kept[maxLines - 1] = `${last}…`;
    return kept;
  }
  return lines;
}

// Shrinks the font until `text` fits in one line of maxWidth.
function fitFont(ctx, text, f, weight, start, min, maxWidth) {
  let px = start;
  ctx.font = f(weight, px);
  while (px > min && ctx.measureText(text).width > maxWidth) {
    px -= 2;
    ctx.font = f(weight, px);
  }
  return px;
}

function background(ctx, w, h) {
  ctx.fillStyle = DEEP;
  ctx.fillRect(0, 0, w, h);
  const m = Math.min(w, h);
  ctx.fillStyle = 'rgba(240,91,131,0.22)';
  ctx.beginPath();
  ctx.arc(w * 0.92, h * 0.06, m * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(129,50,135,0.65)';
  ctx.beginPath();
  ctx.arc(w * 0.02, h * 0.98, m * 0.5, 0, Math.PI * 2);
  ctx.fill();
  // Dot grid
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  const step = Math.round(m / 18);
  for (let y = step; y < h; y += step) {
    for (let x = step; x < w; x += step) {
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1.5, m / 540), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function pill(ctx, text, x, y, f, px, { bg = PINK, color = WHITE, align = 'left' } = {}) {
  ctx.font = f(800, px);
  const padX = px * 0.9;
  const tw = ctx.measureText(text).width;
  const bw = tw + padX * 2;
  const bh = px * 2;
  const left = align === 'center' ? x - bw / 2 : x;
  ctx.fillStyle = bg;
  roundRect(ctx, left, y, bw, bh, bh / 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, left + padX, y + bh / 2 + 1);
  return bh;
}

function medal(ctx, cx, cy, r, label, sub, f) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.28, 0, Math.PI * 2);
  ctx.fill();
  // Ribbon tails
  ctx.fillStyle = PINK;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.55, cy + r * 0.6);
  ctx.lineTo(cx - r * 0.85, cy + r * 1.55);
  ctx.lineTo(cx - r * 0.45, cy + r * 1.35);
  ctx.lineTo(cx - r * 0.2, cy + r * 1.7);
  ctx.lineTo(cx - r * 0.05, cy + r * 0.8);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + r * 0.55, cy + r * 0.6);
  ctx.lineTo(cx + r * 0.85, cy + r * 1.55);
  ctx.lineTo(cx + r * 0.45, cy + r * 1.35);
  ctx.lineTo(cx + r * 0.2, cy + r * 1.7);
  ctx.lineTo(cx + r * 0.05, cy + r * 0.8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = r * 0.07;
  ctx.strokeStyle = '#FFE3A1';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.82, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = DEEP;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  fitFont(ctx, label, f, 800, r * 0.62, r * 0.25, r * 1.4);
  ctx.fillText(label, cx, cy - r * 0.08);
  ctx.font = f(800, r * 0.15);
  ctx.fillText(sub, cx, cy + r * 0.42);
  ctx.restore();
}

// Content per poster kind → { kicker, headline, highlight, name, lines[],
// qr (text to encode) | medal {label, sub}, footer }.
function contentFor(kind, d) {
  const site = (d.siteUrl || 'skillforall.org').replace(/^https?:\/\//, '').replace(/\/$/, '');
  switch (kind) {
    case 'certificate':
      return {
        headline: 'I earned my free Adobe certificate',
        footer: `Learn free on ${site}`,
        certificate: true, // the certificate itself says the rest
      };
    case 'ambassador':
      return {
        kicker: 'IMPACT AMBASSADOR',
        headline: 'I’m an Impact Ambassador. Learn Adobe free with me',
        highlight: d.code ? `Use my code ${d.code}` : null,
        name: d.name,
        lines: ['Free courses · Free Adobe certificate', 'Scan to sign up'],
        qr: d.link,
        footer: d.link ? d.link.replace(/^https?:\/\//, '') : site,
      };
    case 'level':
      return {
        kicker: d.kicker || (d.levelNo ? `LEVEL ${d.levelNo} UNLOCKED` : 'LEVEL UNLOCKED'),
        headline: `I’ve reached ${d.level || 'Impact Ambassador'}`,
        highlight: d.min
          ? `${Number(d.min).toLocaleString('en-IN')}+ verified registrations`
          : `${Number(d.count || 0).toLocaleString('en-IN')} verified registrations`,
        name: d.name,
        lines: ['Impact Ambassador · Skill for All Challenge', 'Skilling India, one learner at a time'],
        medal: { label: d.levelShort || '★', sub: d.levelNo ? `LEVEL ${d.levelNo}` : 'IMPACT' },
        footer: d.link ? d.link.replace(/^https?:\/\//, '') : site,
      };
    case 'reel':
      return {
        kicker: 'BEST REEL ENTRY',
        headline: 'My reel is in the Skill for All Challenge',
        highlight: 'Watch, like and share it!',
        name: d.name,
        lines: [d.entryId ? `Entry ${d.entryId}` : null, d.platform ? `On ${d.platform}` : null].filter(Boolean),
        qr: d.reelUrl,
        footer: 'Shares, saves and comments count',
      };
    case 'joined':
    default:
      return {
        kicker: 'I’M IN',
        headline: 'I’ve joined the Skill for All Challenge',
        highlight: d.courseTitle ? `Learning ${d.courseTitle}` : 'Learning Adobe skills for free',
        name: d.name,
        lines: ['Free courses · Free Adobe certificate', 'Join me'],
        qr: d.link,
        footer: d.link ? d.link.replace(/^https?:\/\//, '') : site,
      };
  }
}

// Draws one poster and returns a PNG data URL.
export async function drawPoster(kind, size = 'post', data = {}) {
  const { w, h } = POSTER_SIZES[size] || POSTER_SIZES.post;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (document.fonts?.ready) await document.fonts.ready;
  const family = getComputedStyle(document.body).fontFamily || 'Arial, sans-serif';
  const f = (weight, px) => `${weight} ${Math.round(px)}px ${family}`;

  const c = contentFor(kind, data);
  const [logoImg, qr, cert] = await Promise.all([getLogo(), qrImage(c.qr), c.certificate ? certificateCanvas(data) : null]);

  background(ctx, w, h);

  const landscape = size === 'linkedin';
  const pad = landscape ? 56 : 80;

  // Header: logo + wordmark + org
  const logoH = landscape ? 52 : 72;
  let hx = pad;
  if (logoImg) {
    const lw = (logoImg.width / logoImg.height) * logoH;
    ctx.fillStyle = WHITE;
    roundRect(ctx, pad - 10, pad - 10, lw + 20, logoH + 20, 16);
    ctx.fill();
    ctx.drawImage(logoImg, pad, pad, lw, logoH);
    hx = pad + lw + 28;
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = WHITE;
  ctx.font = f(800, landscape ? 30 : 40);
  ctx.fillText('Skillforall', hx, pad + logoH * 0.52);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = f(600, landscape ? 18 : 24);
  ctx.fillText(cert && landscape ? 'LADLI FOUNDATION' : 'SKILL FOR ALL CHALLENGE · LADLI FOUNDATION', hx, pad + logoH * 0.95);

  if (cert) {
    drawCertificatePoster(ctx, { w, h, pad, size, f, c, cert });
  } else if (landscape) {
    // Left column text, right column QR / medal.
    const colW = qr || c.medal ? w - pad * 2 - 380 : w - pad * 2;
    let y = pad + logoH + 54;
    y += pill(ctx, c.kicker, pad, y, f, 20) + 26;
    ctx.fillStyle = WHITE;
    ctx.font = f(800, 46);
    ctx.textBaseline = 'alphabetic';
    for (const line of wrap(ctx, c.headline, colW, 2)) {
      y += 50;
      ctx.fillText(line, pad, y);
    }
    if (c.highlight) {
      ctx.fillStyle = PINK;
      ctx.font = f(700, 30);
      y += 50;
      ctx.fillText(wrap(ctx, c.highlight, colW, 1)[0], pad, y);
    }
    if (c.name) {
      ctx.fillStyle = WHITE;
      ctx.font = f(700, 30);
      y += 56;
      ctx.fillText(wrap(ctx, c.name, colW, 1)[0], pad, y);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = f(500, 22);
    for (const line of c.lines.slice(0, 2)) {
      y += 34;
      ctx.fillText(line, pad, y);
    }
    const boxX = w - pad - 330;
    const boxY = (h - 330) / 2 + 10;
    if (qr) {
      ctx.fillStyle = WHITE;
      roundRect(ctx, boxX, boxY, 330, 330, 26);
      ctx.fill();
      ctx.drawImage(qr, boxX + 22, boxY + 22, 286, 286);
    } else if (c.medal) {
      medal(ctx, boxX + 165, boxY + 140, 130, c.medal.label, c.medal.sub, f);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = f(600, 22);
    ctx.fillText(`${c.footer}  ·  ${'#SkillForAllChallenge'}`, pad, h - 40);
  } else {
    const story = size === 'story';
    const cx = w / 2;
    let y = pad + logoH + (story ? 170 : 80);
    y += pill(ctx, c.kicker, cx, y, f, story ? 30 : 26, { align: 'center' }) + (story ? 60 : 40);

    if (c.medal && !qr) {
      const r = story ? 200 : 115;
      medal(ctx, cx, y + r * 1.15, r, c.medal.label, c.medal.sub, f);
      y += r * 2 + (story ? 220 : 120);
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = WHITE;
    const hPx = story ? 80 : 68;
    ctx.font = f(800, hPx);
    for (const line of wrap(ctx, c.headline, w - pad * 2, 3)) {
      y += hPx * 1.12;
      ctx.fillText(line, cx, y);
    }
    if (c.highlight) {
      ctx.fillStyle = PINK;
      const px = story ? 48 : 40;
      ctx.font = f(700, px);
      for (const line of wrap(ctx, c.highlight, w - pad * 2, 2)) {
        y += px * 1.35;
        ctx.fillText(line, cx, y);
      }
    }

    if (qr) {
      const q = story ? 420 : 330;
      y += story ? 70 : 44;
      ctx.fillStyle = WHITE;
      roundRect(ctx, cx - q / 2 - 24, y, q + 48, q + 48, 32);
      ctx.fill();
      ctx.drawImage(qr, cx - q / 2, y + 24, q, q);
      y += q + 48;
    }

    if (c.name) {
      ctx.fillStyle = WHITE;
      const px = story ? 52 : 44;
      fitFont(ctx, c.name, f, 700, px, 28, w - pad * 2);
      y += px * 1.6;
      ctx.fillText(c.name, cx, y);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    const lp = story ? 34 : 28;
    ctx.font = f(500, lp);
    for (const line of c.lines.slice(0, 2)) {
      y += lp * 1.45;
      ctx.fillText(line, cx, y);
    }

    // Footer
    ctx.fillStyle = WHITE;
    const fp = story ? 34 : 28;
    fitFont(ctx, c.footer, f, 700, fp, 18, w - pad * 2);
    ctx.fillText(c.footer, cx, h - (story ? 170 : 110));
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = f(600, story ? 28 : 24);
    ctx.fillText('#SkillForAllChallenge  #LadliFoundation', cx, h - (story ? 118 : 66));
  }

  ctx.fillStyle = PURPLE;
  ctx.fillRect(0, h - 14, w, 14);
  ctx.fillStyle = PINK;
  ctx.fillRect(0, h - 14, w * 0.25, 14);

  return canvas.toDataURL('image/png');
}

export const posterFileName = (kind, size) => `skillforall-${kind}-${size}.png`;

// Shares the PNG through the system share sheet when the browser can share
// files (most phones), else returns false so the caller can download it.
export async function sharePosterFile(dataUrl, fileName, text) {
  try {
    const blob = await (await fetch(dataUrl)).blob();
    const file = new File([blob], fileName, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], text });
      return true;
    }
  } catch (err) {
    if (err?.name === 'AbortError') return true; // user closed the sheet
  }
  return false;
}

export function downloadDataUrl(dataUrl, fileName) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
