import { useState, useEffect } from 'react';

const ADMIN_SESSION_KEY = 'lootghar_admin_session';

interface AdminSession {
  email: string;
  timestamp: number;
}

export function useAdminSession() {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load session from localStorage on mount
    try {
      const stored = localStorage.getItem(ADMIN_SESSION_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as AdminSession;
        setSession(parsed);
      }
    } catch (error) {
      console.error('Failed to load admin session:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const saveSession = (email: string) => {
    const newSession: AdminSession = {
      email,
      timestamp: Date.now(),
    };
    localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(newSession));
    setSession(newSession);
  };

  const clearSession = () => {
    localStorage.removeItem(ADMIN_SESSION_KEY);
    setSession(null);
  };

  return {
    session,
    isAuthenticated: !!session,
    isLoading,
    saveSession,
    clearSession,
  };
}
