import { createContext, useEffect, useState } from "react";
import { getCurrentUser, logoutUser } from "../services/auth.service";

export const AuthContext = createContext(null);

function readSavedSession() {
  const token = localStorage.getItem("geoassist_token");
  const savedUser = localStorage.getItem("geoassist_user");

  if (!token || !savedUser) {
    return null;
  }

  try {
    return {
      token: token,
      user: JSON.parse(savedUser),
    };
  } catch {
    localStorage.removeItem("geoassist_token");
    localStorage.removeItem("geoassist_user");
    return null;
  }
}

export function AuthProvider({ children }) {
  const savedSession = readSavedSession();
  const [token, setToken] = useState(savedSession ? savedSession.token : null);
  const [user, setUser] = useState(savedSession ? savedSession.user : null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) {
      localStorage.setItem("geoassist_token", token);
    }
  }, [token]);

  useEffect(function () {
    async function restoreSession() {
      if (!token) {
        return;
      }

      try {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
        localStorage.setItem("geoassist_user", JSON.stringify(currentUser));
      } catch {
        setToken(null);
        setUser(null);
        localStorage.removeItem("geoassist_token");
        localStorage.removeItem("geoassist_user");
      }
    }

    restoreSession();
  }, [token]);

  useEffect(function () {
    function clearSession() {
      setToken(null);
      setUser(null);
    }

    window.addEventListener("geoassist-session-expired", clearSession);
    return function () {
      window.removeEventListener("geoassist-session-expired", clearSession);
    };
  }, []);

  function login(session) {
    const newToken = session.token;
    const newUser = {
      email: session.email,
      role: session.role,
      userId: session.userId,
    };

    localStorage.setItem("geoassist_token", newToken);
    localStorage.setItem("geoassist_user", JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }

  function logout() {
    logoutUser();
    setToken(null);
    setUser(null);
  }

  const value = {
    token,
    user,
    loading,
    setLoading,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}