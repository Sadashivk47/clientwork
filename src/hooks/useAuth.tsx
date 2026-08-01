import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { User } from '../types';
import { getAuthToken, setAuthToken, setCurrentUser, getCurrentUser, clearAuth, defaultUser, defaultToken } from '../lib/auth';
import { loginApi, registerApi, fetchMeApi } from '../lib/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  initializing: boolean;
  isAdmin: boolean;
  login: (email: string, passwordHash: string) => Promise<void>;
  register: (name: string, email: string, passwordHash: string, role?: 'STAFF' | 'ADMIN') => Promise<void>;
  logout: () => void;
  error: string | null;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const existingToken = getAuthToken();
    const existingUser = getCurrentUser();
    if (existingToken && existingUser) {
      return existingUser;
    }
    // If no explicit logout flag, default to defaultUser for seamless initial preview
    if (existingToken === null && localStorage.getItem('tool_library_logged_out') === 'true') {
      return null;
    }
    setAuthToken(defaultToken);
    setCurrentUser(defaultUser);
    return defaultUser;
  });

  const [token, setToken] = useState<string | null>(() => {
    const existingToken = getAuthToken();
    if (existingToken) return existingToken;
    if (localStorage.getItem('tool_library_logged_out') === 'true') return null;
    return defaultToken;
  });

  const [loading, setLoading] = useState<boolean>(false);
  const [initializing, setInitializing] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Validate session on app initialization
  useEffect(() => {
    let isMounted = true;
    async function verifyAuth() {
      const activeToken = getAuthToken();
      if (activeToken) {
        try {
          const freshUser = await fetchMeApi();
          if (isMounted && freshUser) {
            setUser(freshUser);
            setCurrentUser(freshUser);
          }
        } catch (e) {
          console.warn('Session token verification fallback:', e);
        }
      }
      if (isMounted) {
        setInitializing(false);
      }
    }

    verifyAuth();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = async (email: string, passwordHash: string) => {
    setLoading(true);
    setError(null);
    try {
      localStorage.removeItem('tool_library_logged_out');
      const data = await loginApi(email, passwordHash);
      setAuthToken(data.token);
      setCurrentUser(data.user);
      setToken(data.token);
      setUser(data.user);
    } catch (err: any) {
      setError(err.message || 'Failed to login');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name: string, email: string, passwordHash: string, role: 'STAFF' | 'ADMIN' = 'STAFF') => {
    setLoading(true);
    setError(null);
    try {
      localStorage.removeItem('tool_library_logged_out');
      const data = await registerApi(name, email, passwordHash, role);
      setAuthToken(data.token);
      setCurrentUser(data.user);
      setToken(data.token);
      setUser(data.user);
    } catch (err: any) {
      setError(err.message || 'Failed to create account');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.setItem('tool_library_logged_out', 'true');
    clearAuth();
    setToken(null);
    setUser(null);
  };

  const clearError = () => setError(null);

  const isAdmin = user?.role === 'ADMIN';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        initializing,
        isAdmin,
        login,
        register,
        logout,
        error,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
