import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { authStorage } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => authStorage.load());

  const login = useCallback((payload) => {
    authStorage.save(payload);
    setSession(payload);
  }, []);

  const logout = useCallback(() => {
    authStorage.clear();
    setSession(null);
  }, []);

  const refresh = useCallback(() => {
    setSession(authStorage.load());
  }, []);

  const value = useMemo(
    () => ({
      session,
      user: session?.user || null,
      token: session?.token || null,
      login,
      logout,
      refresh
    }),
    [session, login, logout, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}

