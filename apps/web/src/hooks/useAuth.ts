'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';

export function useAuth(requireAuth = false) {
  const { user, token, isLoading, error, login, register, logout, fetchMe, clearError } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (token && !user) {
      fetchMe();
    }
  }, [token, user, fetchMe]);

  useEffect(() => {
    if (requireAuth && !isLoading && !user && !token) {
      router.push('/signin?redirect=' + encodeURIComponent(window.location.pathname));
    }
  }, [requireAuth, isLoading, user, token, router]);

  return { user, token, isLoading, error, login, register, logout, clearError, isAuthenticated: !!user };
}
