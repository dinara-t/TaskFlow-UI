import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { authService } from "../services/auth-service";
import {
  AUTH_EXPIRED_EVENT,
  clearStoredAuth,
  getStoredToken,
  getStoredUser,
  storeAuth,
} from "../services/auth-storage";
import type {
  AuthUser,
  LoginRequest,
  RegisterRequest,
} from "../types/auth";

type AuthContextValue = {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isInitialising: boolean;
  login: (dto: LoginRequest) => Promise<void>;
  register: (dto: RegisterRequest) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isInitialising, setIsInitialising] = useState(true);

  const clearAuthState = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const logout = useCallback(() => {
    clearStoredAuth();
    clearAuthState();
  }, [clearAuthState]);

  useEffect(() => {
    let cancelled = false;

    function handleExpiredAuth() {
      if (!cancelled) {
        clearAuthState();
      }
    }

    window.addEventListener(
      AUTH_EXPIRED_EVENT,
      handleExpiredAuth,
    );

    async function initialiseAuth() {
      const storedToken = getStoredToken();
      const storedUser = getStoredUser();

      /*
       * A token and user must exist together. If one is missing, clear
       * the incomplete session instead of treating it as authenticated.
       */
      if (!storedToken || !storedUser) {
        clearStoredAuth();

        if (!cancelled) {
          clearAuthState();
          setIsInitialising(false);
        }

        return;
      }

      try {
        /*
         * Validate the stored JWT against the API instead of trusting
         * localStorage.
         */
        const currentUser = await authService.getCurrentUser();

        if (cancelled) {
          return;
        }

        storeAuth(storedToken, currentUser);
        setToken(storedToken);
        setUser(currentUser);
      } catch {
        clearStoredAuth();

        if (!cancelled) {
          clearAuthState();
        }
      } finally {
        if (!cancelled) {
          setIsInitialising(false);
        }
      }
    }

    void initialiseAuth();

    return () => {
      cancelled = true;

      window.removeEventListener(
        AUTH_EXPIRED_EVENT,
        handleExpiredAuth,
      );
    };
  }, [clearAuthState]);

  const login = useCallback(async (dto: LoginRequest) => {
    const response = await authService.login(dto);

    storeAuth(response.token, response.user);
    setToken(response.token);
    setUser(response.user);
  }, []);

  const register = useCallback(async (dto: RegisterRequest) => {
    const response = await authService.register(dto);

    storeAuth(response.token, response.user);
    setToken(response.token);
    setUser(response.user);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      isInitialising,
      login,
      register,
      logout,
    }),
    [
      user,
      token,
      isInitialising,
      login,
      register,
      logout,
    ],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export { AuthContext };