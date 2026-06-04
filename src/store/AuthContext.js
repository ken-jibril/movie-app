import React, { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { initializeService, loadCredentials, clearCredentials } from '../services/jellyfinService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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
        setError('Failed to load existing credentials');
      } finally {
        setLoading(false);
      }
    };

    checkForExistingCredentials();
  }, []);

  // Login function
  const login = async (serverUrl, username, password) => {
    setLoading(true);
    setError(null);
    try {
      const userData = await initializeService(serverUrl, username, password);
      setUser({
        username: userData.User.Name || username,
        serverUrl: serverUrl,
        userId: userData.User.Id,
      });
      return { success: true };
    } catch (err) {
      setError('Login failed: ' + err.message);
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
    } catch (err) {
      setError('Logout failed: ' + err.message);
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

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};