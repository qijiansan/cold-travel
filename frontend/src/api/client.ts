// Cold Travel - Axios API 客户端配置
// 路径：src/api/client.ts

import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import type { ApiResponse, ApiError } from '../types/api';

// ============================================
// 配置
// ============================================

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://travel.3tree.top/api';
const REQUEST_TIMEOUT = 30000; // 30 秒

// ============================================
// 创建 Axios 实例
// ============================================

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: REQUEST_TIMEOUT,
  headers: {
    'Content-Type': 'application/json'
  }
});

// ============================================
// 请求拦截器
// ============================================

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // 从 localStorage 获取 access token
    const accessToken = localStorage.getItem('access_token');
    
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    
    // 添加请求 ID（用于日志追踪）
    config.headers['X-Request-ID'] = crypto.randomUUID();
    
    return config;
  },
  (error: AxiosError) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// ============================================
// 响应拦截器
// ============================================

apiClient.interceptors.response.use(
  (response) => {
    // 所有成功响应都包含 success: true
    return response;
  },
  async (error: AxiosError<ApiResponse<any>>) => {
    // 统一错误处理
    const response = error.response;
    
    if (response?.data) {
      const apiError = response.data.error as ApiError;
      
      // Token 过期处理
      if (apiError?.code === 'TOKEN_INVALID' || response.status === 401) {
        // 检查是否是需要认证的请求（通过 URL 判断）
        const url = error.config?.url || '';
        const requireAuthUrls = ['/auth/me', '/auth/logout', '/auth/refresh'];
        const isAuthRequired = requireAuthUrls.some(u => url.includes(u));
        
        // 尝试刷新 token（仅当有 refresh token 且是需要认证的请求时）
        const refreshToken = localStorage.getItem('refresh_token');
        
        if (refreshToken && isAuthRequired) {
          try {
            const refreshResponse = await axios.post(`${API_BASE_URL}/auth/refresh`, {
              refresh_token: refreshToken
            });
            
            // 保存新 tokens
            const { access_token, refresh_token } = refreshResponse.data.data;
            localStorage.setItem('access_token', access_token);
            localStorage.setItem('refresh_token', refresh_token);
            
            // 重试原请求
            const originalRequest = error.config as InternalAxiosRequestConfig;
            originalRequest.headers.Authorization = `Bearer ${access_token}`;
            return apiClient(originalRequest);
            
          } catch (refreshError) {
            // 刷新失败，清除登录状态
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            
            // 触发登出事件（不强制跳转）
            window.dispatchEvent(new CustomEvent('auth:logout'));
            
            return Promise.reject(refreshError);
          }
        } else {
          // 对于非必需认证的请求（如 favorites），401 是正常的，不跳转
          // 只清除 token，不触发跳转
          if (isAuthRequired) {
            localStorage.removeItem('access_token');
            window.dispatchEvent(new CustomEvent('auth:logout'));
          }
        }
      }
      
      // 其他错误，抛出 API 错误
      return Promise.reject({
        isApiError: true,
        code: apiError?.code || 'UNKNOWN_ERROR',
        message: apiError?.message || '请求失败',
        status: response.status
      });
    }
    
    // 网络错误或其他错误
    return Promise.reject({
      isApiError: false,
      message: error.message || '网络错误，请检查连接',
      status: 0
    });
  }
);

// ============================================
// 封装的请求方法（带类型）
// ============================================

export interface RequestConfig {
  headers?: Record<string, string>;
  params?: Record<string, any>;
  timeout?: number;
}

// GET 请求
export function get<T>(url: string, config?: RequestConfig) {
  return apiClient.get<ApiResponse<T>>(url, config);
}

// POST 请求
export function post<T>(url: string, data?: any, config?: RequestConfig) {
  return apiClient.post<ApiResponse<T>>(url, data, config);
}

// PUT 请求
export function put<T>(url: string, data?: any, config?: RequestConfig) {
  return apiClient.put<ApiResponse<T>>(url, data, config);
}

// DELETE 请求
export function del<T>(url: string, config?: RequestConfig) {
  return apiClient.delete<ApiResponse<T>>(url, config);
}

// ============================================
// 导出
// ============================================

export default apiClient;
