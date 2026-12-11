// Shareable level badge, drawn on a canvas. Two sizes from the plan:
// Instagram story (1080×1920) and LinkedIn post (1200×627).
const DEEP = '#501C58';
const PURPLE = '#813287';
const PINK = '#F05B83';
const GOLD = '#F0A500';

export const BADGE_SIZES = {
  story: { w: 1080, h: 1920, label: 'Instagram story' },
  linkedin: { w: 1200, h: 627, label: 'LinkedIn' },
};

function medal(ctx, cx, cy, r, levelIndex, f) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = r * 0.08;
  ctx.strokeStyle = '#FFE3A1';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.82, 0, Math.PI * 2);
  ctx.stroke();
  // Stars = level number
  ctx.fillStyle = DEEP;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = f(800, r * 0.62);
  ctx.fillText(String(levelIndex + 1), cx, cy - r * 0.05);
  ctx.font = f(700, r * 0.16);
  ctx.fillText('LEVEL', cx, cy + r * 0.45);
  ctx.restore();
}

export async function drawBadge({ size = 'story', name, level, levelIndex, count }) {
  const { w, h } = BADGE_SIZES[size];
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const font = getComputedStyle(document.body).fontFamily || 'Arial, sans-serif';
  const f = (weight, px) => `${weight} ${Math.round(px)}px ${font}`;

  ctx.fillStyle = DEEP;
  ctx.fillRect(0, 0, w, h);
  // Soft accents
  ctx.fillStyle = 'rgba(240,91,131,0.25)';
  ctx.beginPath();
  ctx.arc(w * 0.9, h * 0.08, Math.min(w, h) * 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(129,50,135,0.6)';
  ctx.beginPath();
  ctx.arc(w * 0.05, h * 0.95, Math.min(w, h) * 0.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';

  if (size === 'story') {
    ctx.font = f(600, 34);
    ctx.fillText('SKILL FOR ALL CHALLENGE', w / 2, 230);
    medal(ctx, w / 2, 640, 230, levelIndex, f);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = f(800, 96);
    ctx.fillText(level, w / 2, 1060);
    ctx.fillStyle = PINK;
    ctx.font = f(700, 52);
    ctx.fillText(`${Number(count).toLocaleString('en-IN')} people skilled`, w / 2, 1150);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = f(600, 56);
    ctx.fillText(name, w / 2, 1320);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.font = f(500, 36);
    ctx.fillText('Impact Ambassador · Ladli Foundation Trust', w / 2, 1390);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = f(700, 40);
    ctx.fillText('Learn free. Skill others. Win.', w / 2, 1640);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.font = f(500, 34);
    ctx.fillText('impact.skillforall.org', w / 2, 1710);
  } else {
    medal(ctx, 260, h / 2, 170, levelIndex, f);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = f(600, 24);
    ctx.fillText('SKILL FOR ALL CHALLENGE · LADLI FOUNDATION TRUST', 500, 150);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = f(800, 66);
    ctx.fillText(level, 500, 250);
    ctx.fillStyle = PINK;
    ctx.font = f(700, 38);
    ctx.fillText(`${Number(count).toLocaleString('en-IN')} people skilled`, 500, 315);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = f(600, 40);
    ctx.fillText(name, 500, 420);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.font = f(500, 26);
    ctx.fillText('Impact Ambassador · impact.skillforall.org', 500, 470);
  }
  ctx.fillStyle = PURPLE;
  ctx.fillRect(0, h - 12, w, 12);
  return canvas.toDataURL('image/png');
}
