import { createContext, useContext, useState, useCallback, useRef } from 'react';
import { authAPI } from '../../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin,   setAdmin]   = useState(() => {
    try { return JSON.parse(localStorage.getItem('mep_admin')) || null; }
    catch { return null; }
  });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  // onLoginSuccess callback — set by AppRoutes to call fetchEnquiries
  // after login without creating a circular context dependency
  const onLoginSuccessRef = useRef(null);
  const setOnLoginSuccess = useCallback((fn) => { onLoginSuccessRef.current = fn; }, []);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError('');
    try {
      const { data } = await authAPI.login({ email, password });
      localStorage.setItem('mep_token', data.token);
      localStorage.setItem('mep_admin', JSON.stringify(data.admin));
      setAdmin(data.admin);
      // Load protected data now that token exists
      if (onLoginSuccessRef.current) onLoginSuccessRef.current();
      return { ok: true };
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please try again.';
      setError(msg);
      return { ok: false, message: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('mep_token');
    localStorage.removeItem('mep_admin');
    setAdmin(null);
  }, []);

  return (
    <AuthContext.Provider value={{ admin, login, logout, loading, error, setError, setOnLoginSuccess }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
