import { NextResponse } from 'next/server';
import { MAINTENANCE, isMaintenanceOn } from '@/config/maintenance';

// Maintenance gate: when on, answer every request with a self-contained 503
// page (or a JSON 503 for the API proxy), so no page, layout, client JS or
// backend call ever runs. Turn it on/off in src/config/maintenance.js.

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function maintenancePage() {
  const title = escapeHtml(MAINTENANCE.title);
  const message = escapeHtml(MAINTENANCE.message);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#813287">
<title>${title} · Skill for All Challenge</title>
<style>
  *{box-sizing:border-box;margin:0}
  html,body{height:100%}
  body{display:flex;align-items:center;justify-content:center;padding:24px;
    font-family:system-ui,-apple-system,"Segoe UI",Roboto,Poppins,sans-serif;
    background:#f7f3f8;color:#2b1630}
  .card{max-width:440px;width:100%;background:#fff;border-radius:20px;padding:40px 28px;
    text-align:center;box-shadow:0 10px 30px rgba(80,28,88,.10)}
  .dot{width:56px;height:56px;border-radius:50%;margin:0 auto 20px;background:#813287;
    display:flex;align-items:center;justify-content:center}
  h1{font-size:22px;font-weight:700;color:#501C58;margin-bottom:10px}
  p{font-size:15px;line-height:1.6;color:#5b4a5e}
  .brand{margin-top:24px;font-size:12px;color:#9a8a9d}
</style>
</head>
<body>
  <main class="card">
    <div class="dot" aria-hidden="true">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/></svg>
    </div>
    <h1>${title}</h1>
    <p>${message}</p>
    <div class="brand">Skill for All Challenge · Ladli Foundation</div>
  </main>
</body>
</html>`;
}

export function middleware(request) {
  if (!isMaintenanceOn()) return NextResponse.next();

  const headers = {
    'Retry-After': '3600',
    'Cache-Control': 'no-store, max-age=0',
  };

  if (request.nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.json(
      { status: 'error', message: MAINTENANCE.message, maintenance: true },
      { status: 503, headers },
    );
  }

  return new NextResponse(maintenancePage(), {
    status: 503,
    headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8' },
  });
}

// Everything except Next's own build assets and the favicon.
export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.png).*)'],
};
