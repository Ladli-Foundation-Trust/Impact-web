/** @type {import('next').NextConfig} */
//
// API PROXY (same approach as LmsWeb): the browser calls this site's own
// /api/v1/*, and src/app/api/[...path]/route.js forwards it to the backend
// server-side, so the backend's CORS allow-list never blocks it and the
// refresh-token cookie lives on impact.skillforall.org.
const nextConfig = {
  reactStrictMode: true,
};

module.exports = nextConfig;
