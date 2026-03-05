import React, { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    // Check local storage for mock session on load
    const storedUser = localStorage.getItem('smartDemandUser');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    const storedAlerts = localStorage.getItem('smartDemandAlerts');
    if (storedAlerts) {
      setNotifications(JSON.parse(storedAlerts));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const data = await authService.loginAPI(email, password);
      setUser(data.user);
      // Store both user data and token in local storage
      localStorage.setItem('smartDemandUser', JSON.stringify({
        ...data.user,
        token: data.access_token
      }));
      
      // Fetch login alerts immediately, avoiding page-refresh loops
      try {
        const alertData = await authService.triggerLoginAlerts(email);
        setNotifications(alertData.notifications || []);
        localStorage.setItem('smartDemandAlerts', JSON.stringify(alertData.notifications || []));
      } catch (err) {
        console.error("Failed to fetch initial alerts", err);
      }
      
      return data.user;
    } catch (error) {
      throw error;
    }
  };

  const signup = async (userData) => {
    try {
      const data = await authService.registerAPI(userData);
      setUser(data.user);
      // Store both user data and token in local storage
      localStorage.setItem('smartDemandUser', JSON.stringify({
        ...data.user,
        token: data.access_token
      }));

      // Fetch login alerts for new users (though likely empty)
      try {
        const alertData = await authService.triggerLoginAlerts(data.user.email);
        setNotifications(alertData.notifications || []);
        localStorage.setItem('smartDemandAlerts', JSON.stringify(alertData.notifications || []));
      } catch (err) {
        console.error("Failed to fetch initial alerts", err);
      }

      return data.user;
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    setNotifications([]);
    localStorage.removeItem('smartDemandUser');
    localStorage.removeItem('smartDemandAlerts');
  };

  const clearNotification = (id) => {
    const updated = notifications.filter(n => n.id !== id);
    setNotifications(updated);
    localStorage.setItem('smartDemandAlerts', JSON.stringify(updated));
  }

  const value = {
    user,
    login,
    signup,
    logout,
    loading,
    notifications,
    clearNotification
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
