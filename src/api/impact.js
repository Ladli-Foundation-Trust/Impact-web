import apiClient from './client';

const data = (r) => r.data?.data;

// Public
export const fetchSummary = () => apiClient.get('/impact/summary').then(data);
export const fetchLeaderboard = () => apiClient.get('/impact/leaderboard').then(data);
export const fetchInvite = (code) => apiClient.get(`/impact/invite/${encodeURIComponent(code)}`).then(data);

// Logged-in ambassador
export const fetchMyImpact = () => apiClient.get('/impact/me').then(data);
// Stage 4 of the journey: 'reel' | 'ambassador'. Returns the fresh /impact/me.
export const choosePath = (path) => apiClient.post('/impact/me/paths', { path }).then(data);
// { parentPhone?: '10 digits', language?: 'en'|'hi', whatsappOptIn?: bool }
// → { consentRequested, summary }
export const savePreferences = (body) => apiClient.patch('/impact/me/preferences', body).then(data);
export const fetchMyReferrals = (page = 1) =>
  apiClient.get('/impact/me/referrals', { params: { page, limit: 20 } }).then(data);

// Best Reel entry
export const fetchMyReel = () => apiClient.get('/impact/reels/me').then(data);
export const submitReel = (payload) => apiClient.post('/impact/reels', payload).then(data);

// Winnings + impact documents (logged in)
export const fetchMyWinnings = () => apiClient.get('/impact/me/winnings').then(data);
export const submitWinnerDetails = (id, body) =>
  apiClient.post(`/impact/me/winnings/${id}/details`, body).then(data);
export const fetchMyDocuments = () => apiClient.get('/impact/me/documents').then(data);

// Authenticated file download (PDF/CSV) saved with a given name. Errors from
// a blob response are unwrapped into a readable message.
const downloadBlob = async (url, filename) => {
  let res;
  try {
    res = await apiClient.get(url, { responseType: 'blob' });
  } catch (err) {
    throw err;
  }
  const href = URL.createObjectURL(res.data);
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
};
export const downloadMyDocument = (type, filename) => downloadBlob(`/impact/me/documents/${type}`, filename);

// Admin / jury (backend restricts these to admin + sub-admin)
export const adminGetSettings = () => apiClient.get('/impact/admin/settings').then(data);
export const adminUpdateSettings = (body) => apiClient.patch('/impact/admin/settings', body).then(data);
export const adminRebuild = () => apiClient.post('/impact/admin/rebuild').then(data);
export const adminFlags = (params) => apiClient.get('/impact/admin/flags', { params }).then(data);
export const adminReviewFlag = (body) => apiClient.post('/impact/admin/flags/review', body).then(data);
export const adminVerification = () => apiClient.get('/impact/admin/verification').then(data);
export const adminDrawSample = (body = {}) => apiClient.post('/impact/admin/verification/sample', body).then(data);
export const adminSampleFor = (userId) => apiClient.get(`/impact/admin/verification/${userId}`).then(data);
export const adminRecordCall = (id, body) => apiClient.patch(`/impact/admin/verification/rows/${id}`, body).then(data);
export const adminCancelAmbassador = (userId, note) =>
  apiClient.post(`/impact/admin/ambassadors/${userId}/cancel`, { note }).then(data);
export const adminListWinners = () => apiClient.get('/impact/admin/winners').then(data);
export const adminCreateWinner = (body) => apiClient.post('/impact/admin/winners', body).then(data);
export const adminUpdateWinner = (id, body) => apiClient.patch(`/impact/admin/winners/${id}`, body).then(data);
export const adminDeleteWinner = (id) => apiClient.delete(`/impact/admin/winners/${id}`).then(data);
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
export const login = (email, password) =>
  apiClient.post('/auth/login', { email, password }).then((r) => r.data);
export const logout = () => apiClient.post('/auth/logout').then((r) => r.data);
export const fetchMe = () => apiClient.get('/auth/me').then((r) => r.data?.data?.user);
// After Google sign-in: put the refresh cookie on this site (see backend
// authController.startSession) so the session survives past 15 minutes.
export const startSession = () => apiClient.post('/auth/session').then((r) => r.data);
