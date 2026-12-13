
import {
  createContext,
  useContext,
  useState,
} from "react";

const AuthContext = createContext(null);

const API_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8081/api"
).replace(/\/$/, "");

export function AuthProvider({ children }) {
  const [token, setToken] = useState(
    () => sessionStorage.getItem("adminToken")
  );

  const [user, setUser] = useState(() => {
    try {
      const savedUser = sessionStorage.getItem("adminUser");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  // Save authenticated session
  const saveSession = (data, expectedRole) => {
    if (!data?.accessToken || data.role !== expectedRole) {
      throw new Error("Authentication failed.");
    }

    const authenticatedUser = {
      userId: data.userId,
      name: data.name,
      email: data.email,
      role: data.role,
    };

    sessionStorage.setItem("adminToken", data.accessToken);
    sessionStorage.setItem(
      "adminUser",
      JSON.stringify(authenticatedUser)
    );

    setToken(data.accessToken);
    setUser(authenticatedUser);

    return authenticatedUser;
  };

  // Shared authentication request
  const authRequest = async (endpoint, payload, expectedRole) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const message =
        typeof data === "string"
          ? data
          : data?.detail ||
            data?.message ||
            "Authentication failed. Please try again.";

      throw new Error(message);
    }

    return saveSession(data, expectedRole);
  };

  // Administrator login
  const login = (email, password) => {
    return authRequest(
      "/auth/login",
      { email, password },
      "ADMIN"
    );
  };

  // Customer login
  const customerLogin = (email, password) => {
    return authRequest(
      "/auth/customer/login",
      { email, password },
      "CUSTOMER"
    );
  };

  // Customer registration
  const register = (name, email, password) => {
    return authRequest(
      "/auth/register",
      { name, email, password },
      "CUSTOMER"
    );
  };

  // Logout
  const logout = () => {
    sessionStorage.removeItem("adminToken");
    sessionStorage.removeItem("adminUser");

    setToken(null);
    setUser(null);
  };

  // Role checks
  const isAuthenticated = Boolean(token && user);

  const isAdmin =
    isAuthenticated && user.role === "ADMIN";

  const isCustomer =
    isAuthenticated && user.role === "CUSTOMER";

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        login,
        customerLogin,
        register,
        logout,
        isAuthenticated,
        isAdmin,
        isCustomer,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}
