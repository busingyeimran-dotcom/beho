import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  apiRequest,
  clearSessionToken,
  setSessionToken,
  type AuthUser,
} from './apiClient';
import { googleSignOut } from './googleAuth';

interface LoginInput {
  email: string;
  password: string;
  rememberMe?: boolean;
}

interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
  city?: string;
  country?: string;
  phone?: string;
}

interface ProfilePatch {
  fullName?: string;
  phone?: string;
  city?: string;
  address?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  refreshUser: () => Promise<AuthUser | null>;
  login: (
    input: LoginInput
  ) => Promise<{ user: AuthUser; destination: string; newlyRegistered?: boolean }>;
  register: (
    input: RegisterInput
  ) => Promise<{ user: AuthUser; destination: string; newlyRegistered?: boolean }>;
  claimStaffAccount: (
    email: string,
    password: string
  ) => Promise<{ user: AuthUser; destination: string }>;
  loginWithGoogleToken: (
    accessToken: string
  ) => Promise<{ user: AuthUser; destination: string; newlyRegistered?: boolean }>;
  logout: () => Promise<void>;
  changePassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<{ user: AuthUser; destination: string }>;
  requestReset: (email: string) => Promise<{ message: string }>;
  resetPassword: (token: string, newPassword: string) => Promise<{ message: string }>;
  updateProfile: (patch: ProfilePatch) => Promise<AuthUser>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async (): Promise<AuthUser | null> => {
    try {
      const res = await apiRequest<{ authenticated: boolean; user: AuthUser | null }>('/api/auth/me');
      const nextUser = res.authenticated && res.user ? res.user : null;
      if (!nextUser) {
        clearSessionToken();
      }
      setUser(nextUser);
      return nextUser;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  // Sliding session refresh every 20 minutes while authenticated
  useEffect(() => {
    if (!user) return;
    const timer = window.setInterval(() => {
      void apiRequest<{ ok: boolean; user: AuthUser; sessionToken?: string }>('/api/auth/refresh', {
        method: 'POST',
      })
        .then((res) => {
          if (res.sessionToken) setSessionToken(res.sessionToken);
        })
        .catch(() => {
          void refreshUser();
        });
    }, 20 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [user, refreshUser]);

  const login = useCallback(async (input: LoginInput) => {
    const res = await apiRequest<{
      ok: boolean;
      user: AuthUser;
      destination: string;
      newlyRegistered?: boolean;
      sessionToken?: string;
    }>('/api/auth/login', {
      method: 'POST',
      body: {
        email: input.email,
        password: input.password,
        rememberMe: input.rememberMe !== false,
      },
    });
    if (res.sessionToken) setSessionToken(res.sessionToken);
    setUser(res.user);
    return {
      user: res.user,
      destination: res.destination,
      newlyRegistered: Boolean(res.newlyRegistered),
    };
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    const res = await apiRequest<{
      ok: boolean;
      user: AuthUser;
      destination: string;
      newlyRegistered?: boolean;
      sessionToken?: string;
    }>('/api/auth/register', {
      method: 'POST',
      body: input,
    });
    if (res.sessionToken) setSessionToken(res.sessionToken);
    setUser(res.user);
    return {
      user: res.user,
      destination: res.destination,
      newlyRegistered: res.newlyRegistered !== false,
    };
  }, []);

  const claimStaffAccount = useCallback(async (email: string, password: string) => {
    const res = await apiRequest<{
      ok: boolean;
      user: AuthUser;
      destination: string;
      sessionToken?: string;
    }>('/api/auth/staff-claim', {
      method: 'POST',
      body: { email, password, rememberMe: true },
    });
    if (res.sessionToken) setSessionToken(res.sessionToken);
    setUser(res.user);
    return {
      user: res.user,
      destination: res.destination,
    };
  }, []);

  const loginWithGoogleToken = useCallback(async (accessToken: string) => {
    const res = await apiRequest<{
      ok: boolean;
      user: AuthUser;
      destination: string;
      newlyRegistered?: boolean;
      sessionToken?: string;
    }>('/api/auth/oauth/google/verify', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    if (res.sessionToken) setSessionToken(res.sessionToken);
    setUser(res.user);
    return {
      user: res.user,
      destination: res.destination,
      newlyRegistered: Boolean(res.newlyRegistered),
    };
  }, []);

  const logout = useCallback(async () => {
    try {
      await Promise.allSettled([
        apiRequest('/api/auth/logout', { method: 'POST' }),
        googleSignOut(),
      ]);
    } finally {
      clearSessionToken();
      setUser(null);
    }
  }, []);

  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    const res = await apiRequest<{ ok: boolean; user: AuthUser; destination: string }>(
      '/api/auth/change-password',
      {
        method: 'POST',
        body: { currentPassword, newPassword },
      }
    );
    setUser(res.user);
    return { user: res.user, destination: res.destination };
  }, []);

  const requestReset = useCallback(async (email: string) => {
    const res = await apiRequest<{ ok: boolean; message: string }>('/api/auth/request-reset', {
      method: 'POST',
      body: { email },
    });
    return { message: res.message };
  }, []);

  const resetPassword = useCallback(async (token: string, newPassword: string) => {
    const res = await apiRequest<{ ok: boolean; message: string }>('/api/auth/reset-password', {
      method: 'POST',
      body: { token, newPassword },
    });
    return { message: res.message };
  }, []);

  const updateProfile = useCallback(async (patch: ProfilePatch) => {
    const res = await apiRequest<{ ok: boolean; user: AuthUser }>('/api/auth/profile', {
      method: 'PATCH',
      body: patch,
    });
    setUser(res.user);
    return res.user;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      refreshUser,
      login,
      register,
      claimStaffAccount,
      loginWithGoogleToken,
      logout,
      changePassword,
      requestReset,
      resetPassword,
      updateProfile,
    }),
    [
      user,
      loading,
      refreshUser,
      login,
      register,
      claimStaffAccount,
      loginWithGoogleToken,
      logout,
      changePassword,
      requestReset,
      resetPassword,
      updateProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
