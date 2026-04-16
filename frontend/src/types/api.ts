// Cold Travel Platform - TypeScript 类型定义
// 供前端和后端共享使用

// ============================================
// 通用类型
// ============================================

export interface ApiResponse<T> {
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

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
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
  last_login_at: number | null;
}

export interface RegisterInput {
  email: string;
  username: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface Tokens {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: 'Bearer';
}

export interface RegisterResponse {
  user: User;
  tokens: Tokens;
}

export interface LoginResponse {
  user: User;
  tokens: Tokens;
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

export interface CitySummary {
  id: string;
  name_cn: string;
  name_en: string;
  country: string;
  province: string | null;
  latitude: number;
  longitude: number;
  description: string | null;
  best_season: string | null;
  tags: string[];
  image_url: string | null;
  heat_score: number;
  favorite_count: number;
  is_featured: boolean;
}

export interface CitiesQueryParams {
  page?: number;
  limit?: number;
  country?: string;
  province?: string;
  search?: string;
  sort?: 'heat_score' | 'view_count' | 'favorite_count' | 'name';
  order?: 'asc' | 'desc';
  is_featured?: boolean;
}

export interface CitiesResponse {
  cities: CitySummary[];
  pagination: PaginationInfo;
}

export interface CityResponse {
  city: City;
}

// ============================================
// 收藏类型
// ============================================

export interface Favorite {
  id: string;
  city_id: string;
  city: CitySummary;
  created_at: number;
}

export interface FavoritesResponse {
  favorites: Favorite[];
  pagination: PaginationInfo;
}

export interface AddFavoriteInput {
  city_id: string;
}

export interface CheckFavoriteResponse {
  is_favorited: boolean;
  favorite_id: string | null;
}

// ============================================
// 行程类型
// ============================================

export type ItineraryStatus = 'draft' | 'published' | 'archived';

export type ActivityType = 
  | 'sightseeing'
  | 'dining'
  | 'shopping'
  | 'transport'
  | 'accommodation'
  | 'entertainment';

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
  activity_type: ActivityType | null;
  cost: number | null;
  cost_type: 'estimated' | 'actual' | null;
  booking_url: string | null;
  notes: string | null;
  image_url: string | null;
  sort_order: number;
  created_at: number;
  updated_at: number;
}

export interface Itinerary {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  city_id: string;
  city: CitySummary;
  start_date: number;
  end_date: number;
  days: number;
  budget: number | null;
  currency: string;
  status: ItineraryStatus;
  is_public: boolean;
  view_count: number;
  like_count: number;
  cover_image: string | null;
  activities: Activity[];
  user?: {
    id: string;
    username: string;
    avatar_url: string | null;
  };
  created_at: number;
  updated_at: number;
}

export interface ItinerarySummary {
  id: string;
  title: string;
  description: string | null;
  city: CitySummary;
  start_date: number;
  end_date: number;
  days: number;
  budget: number | null;
  status: ItineraryStatus;
  is_public: boolean;
  cover_image: string | null;
  created_at: number;
}

export interface ItinerariesQueryParams {
  page?: number;
  limit?: number;
  status?: ItineraryStatus;
  city_id?: string;
}

export interface ItinerariesResponse {
  itineraries: ItinerarySummary[];
  pagination: PaginationInfo;
}

export interface ItineraryResponse {
  itinerary: Itinerary;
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
  status?: ItineraryStatus;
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
  activity_type?: ActivityType;
  cost?: number;
  sort_order?: number;
}

// ============================================
// 热度类型
// ============================================

export type HeatRankingType = 'overall' | 'country' | 'trending';

export interface HeatRanking {
  rank: number;
  city: CitySummary;
  heat_score: number;
  view_count: number;
  favorite_count: number;
  trend?: number;
}

export interface HeatRankingsQueryParams {
  type?: HeatRankingType;
  country?: string;
  limit?: number;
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

export interface HeatmapQueryParams {
  country?: string;
}

export interface HeatmapResponse {
  heatmap: HeatmapData[];
}

// ============================================
// 认证状态
// ============================================

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// ============================================
// 错误码定义
// ============================================

export enum ErrorCode {
  UNAUTHORIZED = 'UNAUTHORIZED',
  TOKEN_INVALID = 'TOKEN_INVALID',
  FORBIDDEN = 'FORBIDDEN',
  NOT_FOUND = 'NOT_FOUND',
  INVALID_INPUT = 'INVALID_INPUT',
  EMAIL_EXISTS = 'EMAIL_EXISTS',
  USERNAME_EXISTS = 'USERNAME_EXISTS',
  ALREADY_FAVORITED = 'ALREADY_FAVORITED',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  INTERNAL_ERROR = 'INTERNAL_ERROR'
}

// ============================================
// API 客户端配置
// ============================================

export interface ApiClientConfig {
  baseURL: string;
  timeout?: number;
  headers?: Record<string, string>;
}

export interface RequestConfig {
  headers?: Record<string, string>;
  params?: Record<string, any>;
  timeout?: number;
}
