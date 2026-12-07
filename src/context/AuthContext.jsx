import { createContext, useContext, useState, useEffect } from 'react';

const AUTH_STORAGE_KEY = 'store_rbac_session_v1';

// Demo admin credentials for local portal authentication
export const ADMIN_DEMO_CREDENTIALS = {
  email: 'abusayeedt202@gmail.com',
  password: '12340tt#AS',
};

function createMockJwt(payload) {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(
    JSON.stringify({
      ...payload,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 12,
    })
  );
  const sig = btoa(`store-atelier-sig-${payload.role}-${payload.id}`);
  return `${header}.${body}.${sig}`;
}

function decodeJwtPayload(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = JSON.parse(atob(parts[1]));
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(AUTH_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed?.token) return null;
      const payload = decodeJwtPayload(parsed.token);
      if (!payload) return null;
      return parsed;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [user]);

  const loginAdmin = (email, password) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (
      normalizedEmail !== ADMIN_DEMO_CREDENTIALS.email ||
      password !== ADMIN_DEMO_CREDENTIALS.password
    ) {
      return {
        ok: false,
        error: 'Invalid administrator credentials. Verify your email and password.',
      };
    }

    const sessionPayload = {
      id: 'usr-admin-01',
      name: 'Alex Mercer',
      email: ADMIN_DEMO_CREDENTIALS.email,
      role: 'admin',
    };
    const token = createMockJwt(sessionPayload);
    setUser({ ...sessionPayload, token });
    return { ok: true };
  };

  const loginCustomer = (
    name = 'Guest Shopper',
    email = 'customer@store.atelier'
  ) => {
    const sessionPayload = {
      id: `usr-cust-${Date.now().toString().slice(-4)}`,
      name,
      email,
      role: 'customer',
    };
    const token = createMockJwt(sessionPayload);
    setUser({ ...sessionPayload, token });
    return { ok: true };
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        isCustomer: user?.role === 'customer',
        loginAdmin,
        loginCustomer,
        logout,
      }}
    >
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
