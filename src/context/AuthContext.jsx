import { useState, useEffect, useCallback } from "react"; // Add useCallback
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { AuthContext } from "./UseAuth";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Wrap logout in useCallback to remove the linting error
  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("assignedCounter");
    localStorage.removeItem("activeCounter");
    setUser(null);
  }, []); // Empty array because it doesn't depend on other state

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem("token");
      if (token) {
        try {
          const decoded = jwtDecode(token);
          const currentTime = Date.now() / 1000;

          if (decoded.exp < currentTime) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            localStorage.removeItem("assignedCounter");
            localStorage.removeItem("activeCounter");
            setUser(null);
          } else {
            const storedUser = localStorage.getItem("user");
            if (storedUser) {
              const parsedUser = JSON.parse(storedUser);
              setUser((prev) => (prev?.id !== parsedUser.id ? parsedUser : prev));
            }
          }
        } catch (err) {
          console.error("Session sync error:", err);
          logout();
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, [logout]); // Now we can safely add logout here

  const login = async (email, password) => {
    try {
      const response = await axios.post("/api/auth/login", { email, password });
      const { token, user: userData } = response.data;
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(userData));
      setUser(userData);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Login failed",
      };
    }
  };

  const checkSession = useCallback(() => {
    const token = localStorage.getItem("token");
    if (!token) return false;

    try {
      const decoded = jwtDecode(token);
      const currentTime = Date.now() / 1000;
      const isValid = decoded?.exp && decoded.exp > currentTime;

      if (!isValid) {
        logout();
        return false;
      }

      return true;
    } catch {
      logout();
      return false;
    }
  }, [logout]);

  const register = async (userData) => {
    try {
      const response = await axios.post("/api/auth/register", userData);
      const { token, user: newUser } = response.data;
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(newUser));
      setUser(newUser);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Registration failed",
      };
    }
  };

  const value = {
    user,
    loading,
    login,
    checkSession,
    register,
    logout,
    isAuthenticated: !!user,
    mustChangePassword: user?.mustChangePassword,
    isAdmin: user?.role === "admin",
    isManager: user?.role === "manager" || user?.role === "admin",
    isUser: user?.role === "user",
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
