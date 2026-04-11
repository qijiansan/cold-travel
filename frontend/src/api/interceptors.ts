// ============================================================
// Axios 请求/响应拦截器
// ============================================================

import { AxiosError } from 'axios';
import { apiClient } from './client';

// --- 请求拦截器：自动附加 Token ---
apiClient.interceptors.request.use(
  (config) => {
    // 从 localStorage 读取 access token
    const tokens = localStorage.getItem('auth_tokens');
    if (tokens) {
      try {
        const { accessToken } = JSON.parse(tokens);
        if (accessToken) {
          config.headers.Authorization = `Bearer ${accessToken}`;
        }
      } catch {
        // 忽略解析错误，继续请求
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// --- 响应拦截器：统一错误处理 + Token 刷新 ---
apiClient.interceptors.response.use(
  (response) => {
    // 直接返回业务数据
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as any;

    // 401 未授权 → 尝试刷新 token
    if (error.response?.status === 401 && !originalRequest._retried) {
      originalRequest._retried = true;
      try {
        const tokens = localStorage.getItem('auth_tokens');
        if (tokens) {
          const { refreshToken } = JSON.parse(tokens);
          // 调用刷新接口（这里直接用 fetch 避免循环依赖）
          const resp = await fetch('/api/auth/refresh', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken }),
          });
          if (resp.ok) {
            const newTokens = await resp.json();
            localStorage.setItem('auth_tokens', JSON.stringify(newTokens.data));
            // 重试原请求
            originalRequest.headers.Authorization = `Bearer ${newTokens.data.accessToken}`;
            return apiClient(originalRequest);
          }
        }
        // 刷新失败，清除本地认证
        localStorage.removeItem('auth_tokens');
        localStorage.removeItem('auth_user');
        window.dispatchEvent(new Event('auth:logout'));
      } catch {
        // 刷新失败，静默处理
      }
    }

    // 提取错误信息
    const message = (error.response?.data as any)?.message
      || error.message
      || '网络请求失败';

    return Promise.reject(new Error(message));
  }
);

export {};
