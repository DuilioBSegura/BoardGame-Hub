import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { refreshAccessToken, registerAuthBridge } from "../services/api";
import { authService } from "../services/authService";
import type { TokenResponse, User } from "../types";

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const accessTokenRef = useRef<string | null>(null);

  const setSession = useCallback((data: TokenResponse) => {
    accessTokenRef.current = data.access_token;
    setUser(data.user);
  }, []);

  const clearSession = useCallback(() => {
    accessTokenRef.current = null;
    setUser(null);
  }, []);

  useEffect(() => {
    registerAuthBridge({
      getAccessToken: () => accessTokenRef.current,
      setSession,
      clearSession,
    });
  }, [setSession, clearSession]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const refreshed = await refreshAccessToken();
        if (active && refreshed) {
          setSession(refreshed);
        }
      } catch {
        // Unauthenticated on initial bootstrap
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [setSession]);

  const login = useCallback(
    async (username: string, password: string) => {
      const data = await authService.login(username, password);
      setSession(data);
    },
    [setSession]
  );

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      clearSession();
    }
  }, [clearSession]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: user !== null,
        isAdmin: user?.role === "admin",
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser utilizado dentro de AuthProvider.");
  }
  return context;
}
