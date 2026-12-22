import type { EAccessRole, IUserSession } from "@visitapp/shared-types";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  clearAccessToken,
  getAccessToken,
  request,
  setAccessToken,
} from "../lib/api";

interface AuthContextValue {
  user: IUserSession | null;
  isChecking: boolean;
  faceRequired: boolean;
  hasAccess: (path: string, access?: EAccessRole | EAccessRole[]) => boolean;
  checkSession: () => Promise<boolean>;
  clearSession: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children?: React.ReactNode }) {
  const [user, setUser] = useState<IUserSession | null>(null);
  const [isChecking, setIsChecking] = useState(() =>
    Boolean(getAccessToken()),
  );
  const sessionRequestRef = useRef<Promise<IUserSession | null> | null>(null);

  const fetchSession = useCallback(async () => {
    if (!getAccessToken()) {
      return null;
    }

    if (!sessionRequestRef.current) {
      sessionRequestRef.current = (async () => {
        try {
          const res = await request<IUserSession>("/api/auth/session", {
            method: "GET",
          });

          if (!res.success || res.status_code !== 200 || !res.data) {
            if (res.status_code === 401) {
              clearAccessToken();
            }
            return null;
          }

          if (!res.data.token) {
            clearAccessToken();
            return null;
          }

          setAccessToken(res.data.token);
          return res.data;
        } catch {
          return null;
        }
      })().finally(() => {
        sessionRequestRef.current = null;
      });
    }

    return sessionRequestRef.current;
  }, []);

  const checkSession = useCallback(async () => {
    if (!getAccessToken()) {
      setUser(null);
      setIsChecking(false);
      return false;
    }

    setIsChecking(true);
    const session = await fetchSession();
    setUser(session);
    setIsChecking(false);
    return session !== null;
  }, [fetchSession]);

  const clearSession = useCallback(() => {
    clearAccessToken();
    setUser(null);
    setIsChecking(false);
  }, []);

  useEffect(() => {
    if (!getAccessToken()) {
      return;
    }

    let active = true;
    void fetchSession().then((session) => {
      if (active) {
        setUser(session);
        setIsChecking(false);
      }
    });

    return () => {
      active = false;
    };
  }, [fetchSession]);

  const hasAccess = useCallback(
    (path: string, access: EAccessRole | EAccessRole[] = "read") => {
      if (!user) {
        return false;
      }
      if (user.role_data === "all") {
        return true;
      }
      const wanted = Array.isArray(access) ? access : [access];
      return user.permissions.some(
        (item) => item.path === path && wanted.includes(item.access),
      );
    },
    [user],
  );

  const faceRequired = Boolean(user?.auth_face && !user.face_verified);

  return (
    <AuthContext.Provider
      value={{
        user,
        isChecking,
        faceRequired,
        hasAccess,
        checkSession,
        clearSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}

