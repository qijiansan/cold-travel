// Cold Travel - 共享类型定义
// 路径：functions/types/index.ts

// ============================================
// API 响应类型
// ============================================

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: ApiError;
}

export interface ApiError {
  code: string;
  message: string;
  details?: any;
}

// ============================================
// 用户类型
// ============================================

export interface User {
  id: string;
  email: string;
  username: string;
  avatar_url: string | null;
  bio: string | null;
  created_at: number;
  updated_at: number;
  last_login_at: number | null;
  status: 'active' | 'banned' | 'deleted';
}

export interface UserPublic {
  id: string;
  email: string;
  username: string;
  avatar_url: string | null;
}

export interface CreateUserInput {
  email: string;
  username: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

// ============================================
// Token 类型
// ============================================

export interface JWTPayload {
  sub: string;        // 用户 ID
  email?: string;     // 用户邮箱
  username?: string;  // 用户名
  iat: number;        // 签发时间
  exp: number;        // 过期时间
  jti: string;        // Token 唯一 ID
  type: 'access' | 'refresh';
}

export interface TokenPair {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: 'Bearer';
}

// ============================================
// 城市类型
// ============================================

export interface City {
  id: string;
  name_cn: string;
  name_en: string;
  country: string;
  province: string | null;
  latitude: number;
  longitude: number;
  timezone: string | null;
  description: string | null;
  best_season: string | null;
  tags: string[];
  image_url: string | null;
  image_gallery: string[];
  heat_score: number;
  view_count: number;
  favorite_count: number;
  is_featured: boolean;
  created_at: number;
  updated_at: number;
}

export interface CityListParams {
  page?: number;
  limit?: number;
  country?: string;
  province?: string;
  search?: string;
  sort?: 'heat_score' | 'view_count' | 'favorite_count' | 'name';
  order?: 'asc' | 'desc';
  is_featured?: boolean;
}

export interface CityListResponse {
  cities: City[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

// ============================================
// 收藏类型
// ============================================

export interface Favorite {
  id: string;
  user_id: string;
  city_id: string;
  created_at: number;
  city?: City;
}

export interface CreateFavoriteInput {
  city_id: string;
}

export interface FavoriteCheckResponse {
  is_favorited: boolean;
  favorite_id: string | null;
}

// ============================================
// 行程类型
// ============================================

export interface Itinerary {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  city_id: string;
  start_date: number;
  end_date: number;
  days: number;
  budget: number | null;
  currency: string;
  status: 'draft' | 'published' | 'archived';
  is_public: boolean;
  view_count: number;
  like_count: number;
  cover_image: string | null;
  created_at: number;
  updated_at: number;
  city?: City;
  activities?: Activity[];
}

export interface Activity {
  id: string;
  itinerary_id: string;
  day_number: number;
  start_time: string | null;
  end_time: string | null;
  title: string;
  description: string | null;
  location_name: string | null;
  location_lat: number | null;
  location_lng: number | null;
  activity_type: string | null;
  cost: number | null;
  cost_type: string | null;
  booking_url: string | null;
  notes: string | null;
  image_url: string | null;
  sort_order: number;
  created_at: number;
  updated_at: number;
}

export interface CreateItineraryInput {
  title: string;
  description?: string;
  city_id: string;
  start_date: number;
  end_date: number;
  days: number;
  budget?: number;
  currency?: string;
  status?: 'draft' | 'published' | 'archived';
  is_public?: boolean;
  cover_image?: string;
  activities?: CreateActivityInput[];
}

export interface CreateActivityInput {
  day_number: number;
  start_time?: string;
  end_time?: string;
  title: string;
  description?: string;
  location_name?: string;
  location_lat?: number;
  location_lng?: number;
  activity_type?: string;
  cost?: number;
  sort_order?: number;
}

// ============================================
// 热度类型
// ============================================

export interface HeatRanking {
  rank: number;
  city: {
    id: string;
    name_cn: string;
    name_en: string;
    country: string;
    image_url: string | null;
  };
  heat_score: number;
  view_count: number;
  favorite_count: number;
  trend?: number;
}

export interface HeatRankingsResponse {
  rankings: HeatRanking[];
  updated_at: number;
}

export interface HeatmapData {
  city_id: string;
  name_cn: string;
  latitude: number;
  longitude: number;
  heat_score: number;
  view_count: number;
  favorite_count: number;
}

export interface HeatmapResponse {
  heatmap: HeatmapData[];
}

// ============================================
// 分页类型
// ============================================

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

// ============================================
// 环境变量类型
// ============================================

export interface Env {
  DB: D1Database;
  JWT_SECRET: string;
  JWT_ISSUER: string;
  JWT_ACCESS_EXPIRY: string;
  JWT_REFRESH_EXPIRY: string;
  ENVIRONMENT: string;
}

// ============================================
// 上下文扩展类型
// ============================================

export interface AppContext {
  user?: User;
  requestId: string;
}
