// 价格查询 API
import apiClient from './client';

export interface PriceData {
  city_id: string;
  departure_city: string;
  flight_price: number | null;
  hotel_price: number | null;
  currency: string;
  is_holiday: boolean;
  holiday_name: string | null;
  cold_score?: number;
  cached_at: number | null;
  is_cache: boolean;
  needs_refresh: boolean;
}

/**
 * 查询城市价格（成都出发）
 * @param cityId 城市 ID
 * @param holiday 节假日名称（可选，传则查节假日价格）
 */
export async function getPrice(cityId: string, holiday?: string): Promise<PriceData> {
  const params = new URLSearchParams({ city_id: cityId });
  if (holiday) params.set('holiday', holiday);

  const res = await apiClient.get(`/prices?${params.toString()}`);
  return res.data.data;
}

/**
 * 批量查询所有城市的基准价格
 */
export interface BatchPriceData {
  city_id: string;
  flight_price: number | null;
  hotel_price: number | null;
  cold_score?: number;
  updated_at: number;
}

export async function getAllPrices(): Promise<BatchPriceData[]> {
  const res = await apiClient.get('/prices/batch');
  return res.data.data.prices;
}

/**
 * 刷新城市价格
 */
export async function refreshPrice(cityId: string, holiday?: string, adminToken?: string) {
  const body: any = { city_id: cityId };
  if (holiday) body.holiday = holiday;

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (adminToken) headers['Authorization'] = `Bearer ${adminToken}`;

  const res = await apiClient.post('/prices/refresh', body, { headers });
  return res.data;
}

/**
 * 格式化缓存时间显示
 */
export function formatCacheTime(cachedAt: number | null): string {
  if (!cachedAt) return '价格待更新';
  const days = Math.floor((Date.now() - cachedAt) / (24 * 60 * 60 * 1000));
  if (days === 0) return '今天更新';
  if (days === 1) return '昨天更新';
  if (days < 7) return `${days}天前更新`;
  if (days < 30) return `${Math.floor(days / 7)}周前更新`;
  return `${Math.floor(days / 30)}月前更新`;
}
