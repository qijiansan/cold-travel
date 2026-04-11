// ============================================================
// 认证 Store (带 persist 持久化)
// ============================================================

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { login, logout as apiLogout } from '../api/auth';
import type { User, AuthTokens, LoginRequest } from '../types';

interface AuthState {
  // 数据
  user: User | null;
  tokens: AuthTokens | null;

  // 状态
  loading: boolean;
  error: string | null;
  initialized: boolean;

  // Actions
  login: (data: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User | null) => void;
  setTokens: (tokens: AuthTokens | null) => void;
  clearError: () => void;
  isTokenExpired: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      tokens: null,
      loading: false,
      error: null,
      initialized: false,

      login: async (data: LoginRequest) => {
        set({ loading: true, error: null });
        try {
          const result = await login(data);
          set({
            user: result.user,
            tokens: result.tokens,
            loading: false,
            initialized: true,
          });
          // 同步到 localStorage（供 axios 拦截器使用）
          localStorage.setItem('auth_tokens', JSON.stringify(result.tokens));
          localStorage.setItem('auth_user', JSON.stringify(result.user));
        } catch (err: any) {
          set({ error: err.message || '登录失败', loading: false });
        }
      },

      logout: async () => {
        try {
          await apiLogout();
        } catch {
          // 服务端登出失败也继续本地清除
        }
        localStorage.removeItem('auth_tokens');
        localStorage.removeItem('auth_user');
        set({ user: null, tokens: null });
      },

      setUser: (user) => set({ user }),
      setTokens: (tokens) => set({ tokens }),
      clearError: () => set({ error: null }),

      isTokenExpired: () => {
        const { tokens } = get();
        if (!tokens) return true;
        return Date.now() >= tokens.expiresAt;
      },
    }),
    {
      name: 'auth-storage', // localStorage key
      partialize: (state) => ({
        user: state.user,
        tokens: state.tokens,
      }),
    }
  )
);
