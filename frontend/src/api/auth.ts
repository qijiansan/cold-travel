// ============================================================
// 认证 API
// ============================================================

import apiClient from './client';
import type { ApiResponse, LoginRequest, LoginResponse, AuthTokens } from '../types';

/** 用户登录 */
export async function login(data: LoginRequest): Promise<LoginResponse> {
  const res = await apiClient.post<ApiResponse<LoginResponse>>('/auth/login', data);
  return res.data.data;
}

/** 刷新 Token */
export async function refreshToken(refreshToken: string): Promise<AuthTokens> {
  const res = await apiClient.post<ApiResponse<AuthTokens>>('/auth/refresh', { refreshToken });
  return res.data.data;
}

/** 用户登出 */
export async function logout(): Promise<void> {
  await apiClient.post<ApiResponse<void>>('/auth/logout');
}

/** 获取当前用户信息 */
export async function fetchCurrentUser() {
  const res = await apiClient.get<ApiResponse<LoginResponse['user']>>('/auth/me');
  return res.data.data;
}
