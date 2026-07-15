import { createContext, useContext, useState, useCallback } from 'react';
import { api } from '../lib/api';

const StaffAuthContext = createContext(null);

export function StaffAuthProvider({ children }) {
  const [staff, setStaff] = useState(() => {
    try {
      const raw = localStorage.getItem('chasma_staff_info');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const login = useCallback(async (email, password) => {
    const data = await api.post('/staff/login', { email, password });
    localStorage.setItem('chasma_staff_token', data.token);
    localStorage.setItem('chasma_staff_info', JSON.stringify(data.staff));
    setStaff(data.staff);
    return data.staff;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('chasma_staff_token');
    localStorage.removeItem('chasma_staff_info');
    setStaff(null);
  }, []);

  return (
    <StaffAuthContext.Provider value={{ staff, login, logout, isLoggedIn: !!staff }}>
      {children}
    </StaffAuthContext.Provider>
  );
}

export function useStaffAuth() {
  const ctx = useContext(StaffAuthContext);
  if (!ctx) throw new Error('useStaffAuth must be used within StaffAuthProvider');
  return ctx;
}
