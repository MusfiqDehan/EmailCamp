'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import {
  ensureCsrfCookie,
  fetchProfileDetails,
  logoutUser,
} from '@/features/auth/api';
import { clearCsrfToken } from '@/lib/api-client';

export interface UserOrganization {
  id: string;
  name: string;
  slug?: string;
  description?: string;
  logo?: string;
  is_owner?: boolean;
  is_admin?: boolean;
}

export interface User {
  id: string;
  email: string;
  username?: string;
  first_name: string;
  last_name: string;
  profile_picture?: string;
  is_org_admin?: boolean;
  is_org_owner?: boolean;
  is_platform_admin?: boolean;
  organization?: UserOrganization | null;
}

interface ProfileApiPayload {
  id: string;
  email: string;
  username?: string;
  first_name?: string;
  last_name?: string;
  profile_picture?: string;
  is_org_admin?: boolean;
  is_org_owner?: boolean;
  is_platform_admin?: boolean;
  organization_details?: UserOrganization | null;
  organization?: UserOrganization | null;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (userData: User) => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function normalizeUser(payload: ProfileApiPayload): User {
  const org = payload.organization_details ?? payload.organization ?? null;
  return {
    id: payload.id,
    email: payload.email,
    username: payload.username,
    first_name: payload.first_name || '',
    last_name: payload.last_name || '',
    profile_picture: payload.profile_picture,
    is_platform_admin: Boolean(payload.is_platform_admin),
    is_org_admin: Boolean(payload.is_org_admin),
    is_org_owner: Boolean(payload.is_org_owner),
    organization: org
      ? {
          ...org,
          is_owner: org.is_owner ?? Boolean(payload.is_org_owner),
          is_admin: org.is_admin ?? Boolean(payload.is_org_admin),
        }
      : null,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const isLoggingOutRef = useRef(false);
  const router = useRouter();
  const queryClient = useQueryClient();

  const fetchCurrentUser = useCallback(async () => {
    try {
      const payload = await fetchProfileDetails<ProfileApiPayload>();
      if (payload?.id) {
        setUser(normalizeUser(payload));
        return;
      }
      setUser(null);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Ensure CSRF cookie is present before any state-changing request
        await ensureCsrfCookie().catch(() => undefined);
        // Always verify authoritative identity & role flags from the backend
        await fetchCurrentUser();
      } finally {
        setIsLoading(false);
      }
    };

    void initializeAuth();
  }, [fetchCurrentUser]);

  const login = useCallback(
    (userData: User) => {
      queryClient.clear();
      setUser(normalizeUser(userData));
      router.replace('/dashboard');
      router.refresh();
    },
    [queryClient, router]
  );

  const logout = useCallback(async () => {
    if (isLoggingOutRef.current) return;
    isLoggingOutRef.current = true;
    try {
      await logoutUser();
    } catch {
      // Best-effort server revocation; clear client state regardless
    } finally {
      queryClient.clear();
      clearCsrfToken();
      setUser(null);
      isLoggingOutRef.current = false;
      router.replace('/login');
      router.refresh();
    }
  }, [queryClient, router]);

  const refreshUser = useCallback(async () => {
    await fetchCurrentUser();
  }, [fetchCurrentUser]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function usePlatformAdmin(): boolean {
  const { user } = useAuth();
  return user?.is_platform_admin ?? false;
}

export function useOrgAdmin(): boolean {
  const { user } = useAuth();
  return Boolean(
    user?.is_org_admin || user?.organization?.is_owner || user?.organization?.is_admin
  );
}
