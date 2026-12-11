import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// Same proxy as LmsWeb: forwards /api/* to the backend server-side, stripping
// browser-only headers so the backend sees a server-to-server call (no CORS),
// and passes Set-Cookie back so the refresh-token cookie lands on this site.
const TARGET = (
  process.env.API_PROXY_TARGET ||
  (process.env.NODE_ENV === 'development' ? 'http://127.0.0.1:3000' : 'https://backend.skillforall.org')
).replace(/\/$/, '');

async function proxy(req, ctx) {
  const { path = [] } = await ctx.params;
  const url = `${TARGET}/api/${path.join('/')}${req.nextUrl.search || ''}`;

  const headers = new Headers(req.headers);
  // `expect` / `keep-alive` / `transfer-encoding` make Node's fetch throw.
  ['origin', 'referer', 'host', 'connection', 'content-length', 'expect', 'keep-alive', 'transfer-encoding']
    .forEach((h) => headers.delete(h));
  // Keep the visitor's IP for the backend's fair-play signup checks.
  const ip = req.headers.get('x-forwarded-for') || req.ip;
  if (ip) headers.set('x-forwarded-for', ip);

  const init = { method: req.method, headers, redirect: 'manual' };
  if (req.method !== 'GET' && req.method !== 'HEAD') init.body = await req.arrayBuffer();

  let upstream;
  try {
    upstream = await fetch(url, init);
  } catch (err) {
    return NextResponse.json({ status: 'error', message: `Upstream request failed: ${err.message}` }, { status: 502 });
  }

  const res = new NextResponse(await upstream.arrayBuffer(), { status: upstream.status });
  upstream.headers.forEach((value, key) => {
    const k = key.toLowerCase();
    if (['set-cookie', 'content-encoding', 'content-length', 'transfer-encoding'].includes(k)) return;
    res.headers.set(key, value);
  });
  (upstream.headers.getSetCookie?.() || []).forEach((c) => res.headers.append('set-cookie', c));
  return res;
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
export const OPTIONS = proxy;
