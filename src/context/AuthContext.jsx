import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { authApi } from '../api/auth';
import { getAccountTier } from '../utils/accountHelpers.js';

const AuthContext = createContext(null);

const TOKEN_KEY = 'ps_token';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(
    () => sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY) || ''
  );
  const [user, setUser] = useState(null);
  const [onboarding, setOnboarding] = useState(null);
  const [loadingUser, setLoadingUser] = useState(Boolean(token));
  const userRequestRef = useRef(null);

  const saveToken = useCallback((nextToken, { remember = true } = {}) => {
    setToken(nextToken || '');
    sessionStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(TOKEN_KEY);

    if (nextToken) {
      if (remember) {
        localStorage.setItem(TOKEN_KEY, nextToken);
      } else {
        sessionStorage.setItem(TOKEN_KEY, nextToken);
      }
    }
  }, []);

  const clearSession = useCallback(() => {
    saveToken('');
    setUser(null);
    setOnboarding(null);
    localStorage.removeItem('paysplit_user');
  }, [saveToken]);

  const updateOnboarding = useCallback((nextOnboarding) => {
    if (!nextOnboarding) {
      return;
    }

    setOnboarding(nextOnboarding);
    setUser((currentUser) => {
      if (!currentUser) {
        return currentUser;
      }

      const nextUser = { ...currentUser, onboarding: nextOnboarding };
      localStorage.setItem('paysplit_user', JSON.stringify(nextUser));
      return nextUser;
    });
  }, []);

  const refreshUser = useCallback(async ({ blockRoute = false } = {}) => {
    const activeToken = sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);
    if (!activeToken) {
      setUser(null);
      setOnboarding(null);
      localStorage.removeItem('paysplit_user');
      setLoadingUser(false);
      return null;
    }

    if (blockRoute) {
      setLoadingUser(true);
    }

    const request = userRequestRef.current || authApi.getMe();
    userRequestRef.current = request;
    try {
      const response = await request;
      const payload = response?.data ?? response;
      const user = payload?.user ?? payload?.data?.user ?? payload;
      const tier = getAccountTier(response, user?.tier);
      const nextUser = tier === undefined ? user : { ...user, tier };
      const nextOnboarding =
        payload?.onboarding ?? payload?.data?.onboarding ?? nextUser?.onboarding ?? null;

      setUser(nextUser);
      setOnboarding(nextOnboarding);
      localStorage.setItem('paysplit_user', JSON.stringify(nextUser));
      return payload;
    } catch {
      clearSession();
      return null;
    } finally {
      if (userRequestRef.current === request) {
        userRequestRef.current = null;
      }
      if (blockRoute) {
        setLoadingUser(false);
      }
    }
  }, [clearSession]);

  useEffect(() => {
    refreshUser({ blockRoute: true });
  }, [refreshUser]);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore network errors on logout and clear local session anyway
    } finally {
      clearSession();
    }
  }, [clearSession]);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        onboarding,
        loadingUser,
        isAuthenticated: Boolean(token),
        saveToken,
        refreshUser,
        updateOnboarding,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}