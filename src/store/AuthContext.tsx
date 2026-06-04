import React, { createContext, useContext, useEffect, useState } from "react";
import {
  clearCredentials,
  initializeService,
  loadCredentials,
} from "../services/jellyfinService";

interface User {
  username: string;
  serverUrl: string;
  userId: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (
    serverUrl: string,
    username: string,
    password: string,
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Check for existing credentials on app start
  useEffect(() => {
    const checkForExistingCredentials = async () => {
      try {
        const credentials = await loadCredentials();
        if (credentials) {
          // In a real app, you might want to refresh the token here
          // For now, we'll set the user and assume token is valid
          setUser({
            username: credentials.username,
            serverUrl: credentials.serverUrl,
            userId: credentials.userId,
          });
        }
      } catch (err) {
        setError("Failed to load existing credentials");
      } finally {
        setLoading(false);
      }
    };

    checkForExistingCredentials();
  }, []);

  // Login function
  const login = async (
    serverUrl: string,
    username: string,
    password: string,
  ): Promise<{ success: boolean; error?: string }> => {
    setLoading(true);
    setError(null);
    try {
      const userData = await initializeService(serverUrl, username, password);
      setUser({
        username: userData.user.Name || username,
        serverUrl: serverUrl,
        userId: userData.user.Id,
      });
      return { success: true };
    } catch (err: any) {
      setError("Login failed: " + err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = async () => {
    setLoading(true);
    try {
      await clearCredentials();
      setUser(null);
    } catch (err: any) {
      setError("Logout failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    loading,
    error,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
