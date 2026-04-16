// ============================================================
// Type Definitions for travel.3tree.top API Integration
// ============================================================

// --- 城市数据 ---
/** 城市详细信息 */
export interface City {
  id: string;
  name: string;
  province: string;
  lat: number;
  lng: number;
  heatLevel: number;
  description: string;
  tags?: string[];
  bestSeason?: string;
  avgCost?: number;
  imageUrl?: string;
  // 新增：真实价格数据
  avg_flight_price?: number;
  avg_hotel_price?: number;
  cold_score?: number;
  // 评判依据
  reason?: {
    hotelPrice: 'low' | 'medium' | 'high';
    flightPrice: 'low' | 'medium' | 'high';
    crowdLevel: 'low' | 'medium' | 'high';
    sceneryScore: number;
    cultureScore: number;
    foodScore: number;
    accessibility: 'easy' | 'medium' | 'hard';
  };
}

/** 城市简要信息（用于列表/排行） */
export interface CityBrief {
  id: string;
  name: string;
  heatLevel: number;
}

// --- 热度数据 ---
/** 城市热度排行项 */
export interface CityHeatRanking {
  cityId: string;
  cityName: string;
  province: string;
  heatLevel: number;
  score: number;
  trend: 'up' | 'down' | 'stable';
}

/** 热度地图数据 */
export interface HeatmapData {
  regions: Array<{
    province: string;
    heatScore: number;
    cityCount: number;
    topCities: CityBrief[];
  }>;
}

// --- 收藏 ---
export interface Favorite {
  id: string;
  cityId: string;
  userId: string;
  createdAt: string;
  city?: City; // 关联的城市信息
}

// --- 行程规划 ---
/** 行程中的活动项 */
export interface Activity {
  id: string;
  type: 'transport' | 'accommodation' | 'attraction' | 'dining' | 'shopping' | 'other';
  name: string;
  duration?: number; // 分钟
  description?: string;
  dayIndex?: number; // 第几天
}

/** 行程 */
export interface Itinerary {
  id: string;
  userId: string;
  title?: string;
  cities: CityBrief[];
  activities: Activity[];
  totalDays: number;
  startDate?: string;
  endDate?: string;
  createdAt: string;
  updatedAt?: string;
}

/** 创建行程的请求体 */
export interface CreateItineraryRequest {
  title?: string;
  cities: string[]; // city IDs
  activities?: Activity[];
  totalDays: number;
  startDate?: string;
  endDate?: string;
}

// --- 用户与认证 ---
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number; // timestamp ms
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  tokens: AuthTokens;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

// --- API 响应 ---
/** 标准 API 响应 */
export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

/** 分页响应 */
export interface PaginatedResponse<T> {
  cities: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

// --- 筛选参数 ---
export interface CityFilterParams {
  heatLevel?: number[];
  province?: string;
  keyword?: string;
  tag?: string;
  season?: string;
  sortBy?: 'heat-desc' | 'heat-asc' | 'name-asc' | 'name-desc';
  cursor?: string;
  limit?: number;
}
