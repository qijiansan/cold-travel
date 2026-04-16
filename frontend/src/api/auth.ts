// ============================================================
// 认证 API
// ============================================================

import apiClient from './client';
import type { ApiResponse, LoginRequest, LoginResponse, AuthTokens, User } from '../types';

export interface RegisterInput {
  email: string;
  username: string;
  password: string;
}

export interface RegisterResponse {
  user: User;
  tokens: AuthTokens;
}

/** 用户注册 */
export async function register(data: RegisterInput): Promise<RegisterResponse> {
  const res = await apiClient.post<ApiResponse<RegisterResponse>>('/auth/register', data);
  return res.data.data;
}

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
