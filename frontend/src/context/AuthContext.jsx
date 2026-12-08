import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

function readStoredAuth() {
  try {
    const token = localStorage.getItem('sp_token');
    const rawCustomer = localStorage.getItem('sp_customer');
    const customer = rawCustomer ? JSON.parse(rawCustomer) : null;
    const role = customer?.role || localStorage.getItem('sp_role') || null;
    return { customer, token, role };
  } catch {
    return { customer: null, token: null, role: null };
  }
}

export function AuthProvider({ children }) {
  const initial = readStoredAuth();
  const [customer, setCustomer] = useState(initial.customer);
  const [token, setToken] = useState(initial.token);
  const [role, setRole] = useState(initial.role);

  const login = (customerData, authToken) => {
    const resolvedRole = customerData?.role || 'customer';
    setCustomer(customerData);
    setToken(authToken);
    setRole(resolvedRole);
    localStorage.setItem('sp_token', authToken);
    localStorage.setItem('sp_customer', JSON.stringify(customerData));
    localStorage.setItem('sp_role', resolvedRole);
  };

  const logout = () => {
    setCustomer(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem('sp_token');
    localStorage.removeItem('sp_customer');
    localStorage.removeItem('sp_role');
  };

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
