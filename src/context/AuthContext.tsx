import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { AuthUser } from '../types';
import {
  fetchCurrentUser,
  getStoredUser,
  loginUser,
  logoutUser,
  registerUser,
  setUnauthorizedListener,
} from '../services/authService';
import { AuthContext } from './authContextValue';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => getStoredUser());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setUnauthorizedListener(() => {
      setUser(null);
    });

    let active = true;
    fetchCurrentUser()
      .then(verifiedUser => {
        if (active) {
          setUser(verifiedUser);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
      setUnauthorizedListener(null);
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const session = await loginUser({ email, password });
    setUser(session.user);
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const session = await registerUser({ name, email, password });
    setUser(session.user);
  }, []);

  const logout = useCallback(async () => {
    await logoutUser();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
