import { createContext, useContext, useState, useCallback } from 'react';
import { api } from '../lib/api';

const CustomerAuthContext = createContext(null);

export function CustomerAuthProvider({ children }) {
  const [customer, setCustomer] = useState(() => {
    try {
      const raw = localStorage.getItem('chasma_customer_info');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  // Passwordless: phone number is the identity. If the phone is new, pass a name to create the account.
  const authenticate = useCallback(async (phone, name) => {
    const data = await api.post('/customers/auth', { phone, name });
    localStorage.setItem('chasma_customer_token', data.token);
    localStorage.setItem('chasma_customer_info', JSON.stringify(data.customer));
    setCustomer(data.customer);
    return data.customer;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('chasma_customer_token');
    localStorage.removeItem('chasma_customer_info');
    setCustomer(null);
  }, []);

  return (
    <CustomerAuthContext.Provider value={{ customer, authenticate, logout, isLoggedIn: !!customer }}>
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth() {
  const ctx = useContext(CustomerAuthContext);
  if (!ctx) throw new Error('useCustomerAuth must be used within CustomerAuthProvider');
  return ctx;
}
