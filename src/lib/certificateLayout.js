// Where each value sits on the certificate artwork. These are the same
// numbers the backend uses to draw the PDF (adobe-lms-backend
// src/services/certificateGenerator.js), in the artwork's 1600×1131 design
// space, so the certificate on the share posters matches the downloaded PDF.
// Copy of LmsWeb src/lib/certificateLayout.js: change all three together.

export const CERT_W = 1600;
export const CERT_H = 1131;
export const CERT_BG = '#f8f8f7';
export const CERT_INK = '#1a1a1a';
export const CERT_RED = '#d51e25';
// The artwork itself is src/assets/certificate/template.png, a copy of the
// backend's src/assets/certificate-template.png.

// Rough width of bold Helvetica/Inter text, in em, so long names and course
// titles shrink to fit like they do in the PDF (fitFontSize there).
function approxWidthEm(text) {
  let w = 0;
  for (const ch of String(text)) {
    if (ch === ' ') w += 0.28;
    else if (/[A-Z0-9]/.test(ch)) w += 0.7;
    else if (/[iljtf.,'|:;!]/.test(ch)) w += 0.3;
    else if (/[mw]/.test(ch)) w += 0.88;
    else w += 0.58;
  }
  return w;
}

export function fitSize(text, { maxWidth, start, min }) {
  const em = approxWidthEm(text) || 1;
  return Math.max(min, Math.min(start, Math.floor(maxWidth / em)));
}

export const formatIssued = (issuedAt) =>
  issuedAt
    ? new Date(issuedAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Kolkata' })
    : '';

// Every piece, as boxes in design units. `y` is the top of the text box as
// PDFKit uses it; `baseline` is how far below `y` the baseline falls (em).
export function certificateLayout({ learnerName = '', courseTitle = '', issuedAt, udin }) {
  const date = formatIssued(issuedAt);
  const qrSize = 90;
  const qrY = CERT_H - 90 - qrSize - 40;
  return {
    // The artwork has a sample course title baked in; the PDF paints over it.
    cover: { x: 300, y: 698, w: 1000, h: 62 },
    name: { text: learnerName, x: 0, y: 515, w: CERT_W, size: fitSize(learnerName, { maxWidth: 1150, start: 62, min: 36 }), color: CERT_RED },
    course: { text: courseTitle, x: 0, y: 717, w: CERT_W, size: fitSize(courseTitle, { maxWidth: 1150, start: 38, min: 20 }), color: CERT_INK },
    date: { text: date, x: 150, y: 910, w: 252, size: fitSize(date, { maxWidth: 240, start: 32, min: 18 }), color: CERT_RED },
    qr: udin ? { x: CERT_W / 2 - qrSize / 2, y: qrY, size: qrSize } : null,
    udinLabel: udin ? { text: 'UDIN', x: CERT_W / 2 - 125, y: qrY + qrSize + 8, w: 250, size: 10, color: CERT_INK } : null,
    udinValue: udin ? { text: udin, x: CERT_W / 2 - 125, y: qrY + qrSize + 24, w: 250, size: 14, color: CERT_RED } : null,
  };
}
