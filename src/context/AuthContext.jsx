import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { setAuthToken, setUiPreviewMode } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [uiPreviewMode, setUiPreviewModeState] = useState(false);
  const [dbStatus, setDbStatus] = useState({
    checked: false,
    configured: false,
    connected: false,
    provider: 'MySQL 8',
    sslEnabled: false,
    message: '',
  });
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  const refreshHealth = useCallback(async () => {
    try {
      const res = await api.get('/health');
      const db = res.data?.database || {};
      setDbStatus({
        checked: true,
        configured: Boolean(db.configured),
        connected: Boolean(db.connected),
        provider: db.provider || 'MySQL 8',
        sslEnabled: Boolean(db.sslEnabled),
        message: db.message || '',
      });
    } catch {
      setDbStatus({
        checked: true,
        configured: false,
        connected: false,
        provider: 'MySQL 8',
        sslEnabled: false,
        message: 'Unable to reach CareerPilot API health check.',
      });
    }
  }, []);

  useEffect(() => {
    refreshHealth();
  }, [refreshHealth]);

  const applySession = useCallback((nextToken, nextUser) => {
    setUiPreviewMode(false);
    setUiPreviewModeState(false);
    setAuthToken(nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const enterUiPreviewMode = useCallback(() => {
    setAuthToken(null);
    setToken(null);
    setUser({
      id: null,
      email: 'ui-preview@local',
      role: 'candidate',
      full_name: 'UI Preview (No DB)',
    });
    setUiPreviewMode(true);
    setUiPreviewModeState(true);
    showToast('Entered UI Preview Mode. Connect MySQL or TiDB Cloud to save data.', 'warning');
  }, [showToast]);

  const login = useCallback(
    async (email, password) => {
      const res = await api.post('/auth/login', { email, password });
      const { token: newToken, user: loggedInUser } = res.data.data;
      applySession(newToken, loggedInUser);
      showToast('Signed in to CareerPilot.');
      return loggedInUser;
    },
    [applySession, showToast]
  );

  const register = useCallback(
    async (fullName, email, password) => {
      const res = await api.post('/auth/register', { fullName, email, password });
      const { token: newToken, user: createdUser } = res.data.data;
      applySession(newToken, createdUser);
      showToast('Candidate account created.');
      return createdUser;
    },
    [applySession, showToast]
  );

  const refreshMe = useCallback(async () => {
    if (!token) return null;
    const res = await api.get('/auth/me');
    setUser(res.data.data.user);
    return res.data.data.user;
  }, [token]);

  const logout = useCallback(() => {
    setAuthToken(null);
    setUiPreviewMode(false);
    setUiPreviewModeState(false);
    setToken(null);
    setUser(null);
    showToast('You have been signed out.');
  }, [showToast]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        uiPreviewMode,
        isAuthenticated: Boolean(token && user),
        canAccessDashboard: Boolean((token && user) || uiPreviewMode),
        dbStatus,
        refreshHealth,
        enterUiPreviewMode,
        login,
        register,
        logout,
        refreshMe,
        toast,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }
  return ctx;
}
