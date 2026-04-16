// Cold Travel - API 端点定义
// 路径：src/api/endpoints/index.ts

import { post, get, del } from '../client';
import type {
  RegisterInput,
  LoginInput,
  RegisterResponse,
  LoginResponse,
  User,
  CitiesQueryParams,
  CitiesResponse,
  CityResponse,
  AddFavoriteInput,
  FavoritesResponse,
  CheckFavoriteResponse,
  CreateItineraryInput,
  ItinerariesResponse,
  ItineraryResponse,
  HeatRankingsResponse,
  HeatmapResponse,
} from '../../types/api';

// ============================================
// 认证模块
// ============================================

export const authApi = {
  /**
   * 用户注册
   */
  register: (data: RegisterInput) =>
    post<RegisterResponse>('/auth/register', data),

  /**
   * 用户登录
   */
  login: (data: LoginInput) =>
    post<LoginResponse>('/auth/login', data),

  /**
   * 用户登出
   */
  logout: () =>
    post('/auth/logout'),

  /**
   * 获取当前用户信息
   */
  getMe: () =>
    get<{ user: User }>('/auth/me'),

  /**
   * 刷新 Token
   */
  refreshToken: (refresh_token: string) =>
    post<{
      access_token: string;
      refresh_token: string;
      expires_in: number;
      token_type: 'Bearer';
    }>('/auth/refresh', { refresh_token }),
};

// ============================================
// 城市模块
// ============================================

export const citiesApi = {
  /**
   * 获取城市列表
   */
  getList: (params?: CitiesQueryParams) =>
    get<CitiesResponse>('/cities', { params }),

  /**
   * 获取城市详情
   */
  getById: (id: string) =>
    get<CityResponse>(`/cities/${id}`),
};

// ============================================
// 收藏模块
// ============================================

export const favoritesApi = {
  /**
   * 获取收藏列表
   */
  getList: (params?: { page?: number; limit?: number }) =>
    get<FavoritesResponse>('/favorites', { params }),

  /**
   * 添加收藏
   */
  add: (data: AddFavoriteInput) =>
    post<{ id: string; city_id: string; created_at: number }>('/favorites', data),

  /**
   * 删除收藏
   */
  remove: (id: string) =>
    del(`/favorites/${id}`),

  /**
   * 检查是否已收藏
   */
  check: (cityId: string) =>
    get<CheckFavoriteResponse>(`/favorites/check/${cityId}`),
};

// ============================================
// 行程模块
// ============================================

export const itinerariesApi = {
  /**
   * 获取行程列表
   */
  getList: (params?: { page?: number; limit?: number; status?: string; city_id?: string }) =>
    get<ItinerariesResponse>('/itineraries', { params }),

  /**
   * 创建行程
   */
  create: (data: CreateItineraryInput) =>
    post<ItineraryResponse>('/itineraries', data),

  /**
   * 获取行程详情
   */
  getById: (id: string) =>
    get<ItineraryResponse>(`/itineraries/${id}`),

  /**
   * 删除行程
   */
  remove: (id: string) =>
    del(`/itineraries/${id}`),
};

// ============================================
// 热度模块
// ============================================

export const heatApi = {
  /**
   * 获取热门城市排行榜
   */
  getRankings: (params?: { type?: string; country?: string; limit?: number }) =>
    get<HeatRankingsResponse>('/heat/rankings', { params }),

  /**
   * 获取热度地图数据
   */
  getHeatmap: (params?: { country?: string }) =>
    get<HeatmapResponse>('/heat/heatmap', { params }),
};

// ============================================
// 默认导出
// ============================================

export default {
  auth: authApi,
  cities: citiesApi,
  favorites: favoritesApi,
  itineraries: itinerariesApi,
  heat: heatApi,
};
