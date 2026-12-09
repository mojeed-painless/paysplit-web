import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/auth';

const AuthContext = createContext(null);

const TOKEN_KEY = 'ps_token';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(
    () => sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY) || ''
  );
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(Boolean(token));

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
  }, [saveToken]);

  const refreshUser = useCallback(async () => {
    const activeToken = sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);
    if (!activeToken) {
      setUser(null);
      setLoadingUser(false);
      return null;
    }

    setLoadingUser(true);
    try {
      const profile = await authApi.me();
      setUser(profile);
      return profile;
    } catch {
      clearSession();
      return null;
    } finally {
      setLoadingUser(false);
    }
  }, [clearSession]);

  useEffect(() => {
    refreshUser();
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
        loadingUser,
        isAuthenticated: Boolean(token),
        saveToken,
        refreshUser,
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