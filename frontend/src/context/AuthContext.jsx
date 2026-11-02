import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const AuthContext = createContext(null);

// Where each role lands after logging in
export function getHomePathForRole(role) {
  if (role === "ORGANIZER") return "/provider/dashboard";
  if (role === "ADMIN") return "/admin/dashboard";
  return "/student/dashboard";
}

// Read the saved session once, when the app starts
function readSavedSession() {
  try {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (!token || !savedUser) {
      return { token: null, user: null };
    }

    return { token, user: JSON.parse(savedUser) };
  } catch {
    // Corrupted data in storage: start clean
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    return { token: null, user: null };
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSavedSession);

  // Save a new session (called after a successful login or register)
  const login = useCallback((token, user) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    setSession({ token, user });
  }, []);

  // Clear the session
  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setSession({ token: null, user: null });
  }, []);

  // Update saved user details (for example after editing the profile name)
  const updateUser = useCallback((changes) => {
    setSession((current) => {
      if (!current.user) return current;

      const user = { ...current.user, ...changes };
      localStorage.setItem("user", JSON.stringify(user));

      return { ...current, user };
    });
  }, []);

  // api.js sends "auth:expired" when the server rejects the token.
  // ProtectedRoute then sees user = null and redirects to /login.
  useEffect(() => {
    function handleExpired() {
      setSession({ token: null, user: null });
    }

    window.addEventListener("auth:expired", handleExpired);

    return () => window.removeEventListener("auth:expired", handleExpired);
  }, []);

  const value = useMemo(
    () => ({
      user: session.user,
      token: session.token,
      isAuthenticated: Boolean(session.token && session.user),
      isStudent: session.user?.role === "STUDENT",
      isOrganizer: session.user?.role === "ORGANIZER",
      isAdmin: session.user?.role === "ADMIN",
      login,
      logout,
      updateUser,
    }),
    [session, login, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }

  return context;
}
