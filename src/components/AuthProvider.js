'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { setAuthToken, setTokenRefreshHandler, setUnauthorizedHandler } from '@/api/client';
import * as api from '@/api/impact';
import { setSignedOut } from '@/lib/sso';

// Access token in localStorage (same as LmsWeb), refresh token in an HttpOnly
// cookie set through the /api proxy.
const TOKEN_KEY = 'impact.accessToken';

const readToken = () => {
  try { return window.localStorage.getItem(TOKEN_KEY); } catch { return null; }
};
const writeToken = (token) => {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch { /* storage blocked: session lasts for this tab only */ }
};

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  const clear = useCallback(() => {
    setAuthToken(null);
    writeToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(clear);
    setTokenRefreshHandler(writeToken);
    const token = readToken();
    if (!token) {
      setReady(true);
      return;
    }
    setAuthToken(token);
    api.fetchMe()
      .then((u) => setUser(u || null))
      .catch(() => clear())
      .finally(() => setReady(true));
  }, [clear]);

  const acceptToken = useCallback(async (token) => {
    setAuthToken(token);
    writeToken(token);
    setSignedOut(false);
    const u = await api.fetchMe();
    setUser(u);
    return u;
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await api.login(email.trim().toLowerCase(), password);
    if (!res?.accessToken) throw new Error('Login failed. Please try again.');
    return acceptToken(res.accessToken);
  }, [acceptToken]);

  const logout = useCallback(async () => {
    setSignedOut(true);
    try { await api.logout(); } catch { /* already logged out server-side */ }
    clear();
  }, [clear]);

  const value = useMemo(
    () => ({ user, ready, isAuthed: Boolean(user), login, logout, acceptToken }),
    [user, ready, login, logout, acceptToken],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
