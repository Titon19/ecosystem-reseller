'use client';

import { useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { RootState } from '@/store';
import { setCredentials, logout as logoutAction } from '@/store/slices/authSlice';
import { storage, AUTH_KEY } from '@/utils/storage';

export function useAuth() {
  const dispatch = useDispatch();
  const router = useRouter();
  const { user, token, isAuthenticated } = useSelector((state: RootState) => state.auth);

  const checkAuth = useCallback(() => {
    const savedAuth = storage.get<{ user: any; token: string }>(AUTH_KEY);
    if (savedAuth && !isAuthenticated) {
      dispatch(setCredentials(savedAuth));
    }
    return !!savedAuth;
  }, [dispatch, isAuthenticated]);

  const logout = useCallback(() => {
    storage.remove(AUTH_KEY);
    dispatch(logoutAction());
    router.push('/login');
  }, [dispatch, router]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return {
    user,
    token,
    isAuthenticated,
    checkAuth,
    logout
  };
}
