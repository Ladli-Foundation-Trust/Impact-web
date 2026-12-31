import apiClient from './client';

const data = (r) => r.data?.data;

// Public
export const fetchSummary = () => apiClient.get('/impact/summary').then(data);
export const fetchLeaderboard = () => apiClient.get('/impact/leaderboard').then(data);
// "Find my standing": q is an email or referral code.
// → { found: false } | { found, name, track, peopleSkilled, rank, totalRanked, level, rankUpdatedAt,
//     certified, breakdown: { invited, counted, pending, rejected }, reasons: [{ status, reason, label, n }] }
export const lookupStanding = (q) =>
  apiClient.get('/impact/leaderboard/lookup', { params: { q } }).then(data);
export const fetchTeacherLeaderboard = () => apiClient.get('/impact/teachers/leaderboard').then(data);
export const fetchInvite = (code) => apiClient.get(`/impact/invite/${encodeURIComponent(code)}`).then(data);

// Logged-in ambassador
export const fetchMyImpact = () => apiClient.get('/impact/me').then(data);
// Stage 4 of the journey: 'reel' | 'ambassador'. Returns the fresh /impact/me.
export const choosePath = (path) => apiClient.post('/impact/me/paths', { path }).then(data);
// { parentEmail?: string, language?: 'en'|'hi' }
// → { consentRequested, summary }
export const savePreferences = (body) => apiClient.patch('/impact/me/preferences', body).then(data);
export const fetchMyReferrals = (page = 1) =>
  apiClient.get('/impact/me/referrals', { params: { page, limit: 20 } }).then(data);

// Teach for Impact (teacher accounts)
export const fetchTeacherMe = () => apiClient.get('/impact/teacher/me').then(data);
export const updateTeacher = (body) => apiClient.patch('/impact/teacher/me', body).then(data);
export const fetchTeacherStudents = (page = 1) =>
  apiClient.get('/impact/teacher/me/students', { params: { page, limit: 20 } }).then(data);
export const uploadTeacherIdProof = (file) => {
  const form = new FormData();
  form.append('file', file);
  return apiClient.post('/impact/teacher/me/id-proof', form, { timeout: 60000 }).then(data);
};

// Best Reel entry
export const fetchMyReel = () => apiClient.get('/impact/reels/me').then(data);
export const submitReel = (payload) => apiClient.post('/impact/reels', payload).then(data);

// Winnings + impact documents (logged in)
export const fetchMyWinnings = () => apiClient.get('/impact/me/winnings').then(data);
export const fetchMyDocuments = () => apiClient.get('/impact/me/documents').then(data);

// Authenticated file download (PDF/CSV) saved with a given name. Errors from
// a blob response are unwrapped into a readable message.
// Works on desktop and mobile browsers: the file is fetched with the bearer
// token (and the refresh cookie), turned into an object URL and saved through
// an <a download>. Browsers without the download attribute open it instead.
const downloadBlob = async (url, filename, mime) => {
  let res;
  try {
    res = await apiClient.get(url, { responseType: 'blob', timeout: 60000 });
  } catch (err) {
    // The interceptor can't read a JSON error inside a Blob: unwrap it here.
    let message = '';
    try {
      const body = typeof Blob !== 'undefined' && err.data instanceof Blob ? JSON.parse(await err.data.text()) : null;
      if (body) message = body.error?.message || body.message || '';
    } catch { /* not JSON: fall back below */ }
    if (!message && err.status === 403) message = 'This document is not unlocked yet.';
    if (!message && err.status === 401) message = 'Please log in again to download.';
    if (!message) message = err.message;
    const out = new Error(message || 'Download failed. Please try again.');
    out.status = err.status;
    throw out;
  }
  const blob = mime && res.data?.type !== mime ? new Blob([res.data], { type: mime }) : res.data;
  const href = URL.createObjectURL(blob);
  const a = document.createElement('a');
  if ('download' in a) {
    a.href = href;
    a.download = filename;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
  } else {
    window.location.href = href;
  }
  setTimeout(() => URL.revokeObjectURL(href), 60000);
};
export const downloadMyDocument = (type, filename = `skill-for-all-${type}.pdf`) =>
  downloadBlob(`/impact/me/documents/${encodeURIComponent(type)}`, filename, 'application/pdf');

// Admin / jury (backend restricts these to admin + sub-admin)
export const adminGetSettings = () => apiClient.get('/impact/admin/settings').then(data);
export const adminUpdateSettings = (body) => apiClient.patch('/impact/admin/settings', body).then(data);
export const adminRebuild = () => apiClient.post('/impact/admin/rebuild').then(data);
export const adminFlags = (params) => apiClient.get('/impact/admin/flags', { params }).then(data);
export const adminReviewFlag = (body) => apiClient.post('/impact/admin/flags/review', body).then(data);
// track: 'ambassador' (default) | 'teacher'
export const adminVerification = (track) => apiClient.get('/impact/admin/verification', { params: { track } }).then(data);
export const adminDrawSample = (body = {}) => apiClient.post('/impact/admin/verification/sample', body).then(data);
export const adminSampleFor = (userId) => apiClient.get(`/impact/admin/verification/${userId}`).then(data);
export const adminRecordCall = (id, body) => apiClient.patch(`/impact/admin/verification/rows/${id}`, body).then(data);
export const adminCancelAmbassador = (userId, note) =>
  apiClient.post(`/impact/admin/ambassadors/${userId}/cancel`, { note }).then(data);
export const adminListWinners = () => apiClient.get('/impact/admin/winners').then(data);
export const adminCreateWinner = (body) => apiClient.post('/impact/admin/winners', body).then(data);
export const adminUpdateWinner = (id, body) => apiClient.patch(`/impact/admin/winners/${id}`, body).then(data);
export const adminDeleteWinner = (id) => apiClient.delete(`/impact/admin/winners/${id}`).then(data);
export const adminListTeachers = (params) => apiClient.get('/impact/admin/teachers', { params }).then(data);
export const adminSetTeacherStatus = (userId, body) => apiClient.patch(`/impact/admin/teachers/${userId}`, body).then(data);
// Cash prizes: Impact Hero ₹10,000 at 2,000+ and the top 10 at 10,000+. track: 'ambassador' | 'teacher'
export const adminCashSuggestions = (track = 'ambassador') =>
  apiClient.get('/impact/admin/cash-suggestions', { params: { track } }).then(data);
// Opens the optional ID proof in a new tab (needs the bearer token).
export const adminOpenTeacherIdProof = async (userId) => {
  const tab = window.open('', '_blank');
  const res = await apiClient.get(`/impact/admin/teachers/${userId}/id-proof`, { responseType: 'blob' });
  const url = URL.createObjectURL(res.data);
  if (tab) tab.location.href = url;
  else window.location.href = url;
  setTimeout(() => URL.revokeObjectURL(url), 60000);
};
export const adminListReels = (params) => apiClient.get('/impact/admin/reels', { params }).then(data);
export const adminScoreReel = (id, body) => apiClient.patch(`/impact/admin/reels/${id}`, body).then(data);

// CSV exports need the bearer token, so fetch as a blob and save it.
export const adminDownloadCsv = async (path, filename) => {
  const res = await apiClient.get(`/impact/admin/export/${path}`, { responseType: 'blob' });
  const url = URL.createObjectURL(res.data);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

// Auth (same backend as skillforall.org)
// Teacher sign-up now happens on the main site (unified signup).
export const login = (email, password) =>
  apiClient.post('/auth/login', { email, password }).then((r) => r.data);
// Swaps the one-time code from skillforall.org for a login here (app/sso).
export const redeemHandoff = (code) => apiClient.post('/auth/handoff/redeem', { code }).then((r) => r.data);
export const logout = () => apiClient.post('/auth/logout').then((r) => r.data);
export const fetchMe = () => apiClient.get('/auth/me').then((r) => r.data?.data?.user);
// After Google sign-in: put the refresh cookie on this site (see backend
// authController.startSession) so the session survives past 15 minutes.
export const startSession = () => apiClient.post('/auth/session').then((r) => r.data);
