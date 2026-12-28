import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import { getUserProfile } from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

  const [token, setToken] = useState(
    () => localStorage.getItem("token")
  );

  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  const [authError, setAuthError] = useState("");

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");

    setToken(null);
    setUser(null);
    setAuthError("");
    setLoading(false);
  };

  const login = async (data) => {
    localStorage.setItem("token", data.token);

    try {
      const profile = await getUserProfile();

      localStorage.setItem("username", profile.username);

      setUser(profile);
      setToken(data.token);
      setAuthError("");
      setLoading(false);

    } catch (error) {
      logout();
      throw error;
    }
  };

  useEffect(() => {

    let cancelled = false;

    const restoreSession = async () => {

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const profile = await getUserProfile();

        if (!cancelled) {
          setUser(profile);
          setAuthError("");

          localStorage.setItem(
            "username",
            profile.username
          );
        }

      } catch (error) {

        if (cancelled) return;

        const status = error.response?.status;

        if ([401, 403, 404].includes(status)) {
          logout();
        } else {
          setUser(null);
          setAuthError(
            "Unable to verify your session. Please refresh and try again."
          );
        }

      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      cancelled = true;
    };

  }, [token]);

  const isAuthenticated = Boolean(token && user);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        username: user?.username || null,
        role: user?.role || null,
        isAuthenticated,
        loading,
        authError,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}