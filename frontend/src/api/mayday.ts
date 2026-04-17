// ============================================================
// 五一冷门城市推荐 API
// 数据来源：frontend/public/may-day-data.json
// ============================================================

import type { ApiResponse } from '../types';

/** 五一推荐城市数据结构 */
export interface MayDayCity {
  id: string;
  name_cn: string;
  name_en: string;
  province: string;
  base_heat: number;
  corrected_heat: number;
  baidu_rank: number | null;
  normal_price: number;
  holiday_price: number;
  premium_rate: number;
  cold_score: number;
  recommend_level: number;
  recommend_reason: string;
  holiday_dates: string;
  normal_dates: string;
  data_source: string;
  verified_at: string;
}

/** 获取五一推荐城市列表 */
export async function fetchMayDayRecommendations(): Promise<MayDayCity[]> {
  try {
    const response = await fetch('/may-day-data.json');
    if (!response.ok) {
      throw new Error('Failed to fetch May Day data');
    }
    const data: MayDayCity[] = await response.json();
    return data;
  } catch (error) {
    console.error('Error loading May Day recommendations:', error);
    throw error;
  }
}

/** 获取单个城市详情 */
export async function fetchMayDayCity(id: string): Promise<MayDayCity | null> {
  const cities = await fetchMayDayRecommendations();
  return cities.find(city => city.id === id) || null;
}

/** 按推荐等级筛选 */
export function filterByRecommendLevel(
  cities: MayDayCity[],
  level: number
): MayDayCity[] {
  return cities.filter(city => city.recommend_level === level);
}

/** 按冷门分数排序 */
export function sortByColdScore(
  cities: MayDayCity[],
  order: 'asc' | 'desc' = 'desc'
): MayDayCity[] {
  return [...cities].sort((a, b) => 
    order === 'desc' ? b.cold_score - a.cold_score : a.cold_score - b.cold_score
  );
}

/** 按价格涨幅排序 */
export function sortByPremiumRate(
  cities: MayDayCity[],
  order: 'asc' | 'desc' = 'asc'
): MayDayCity[] {
  return [...cities].sort((a, b) => 
    order === 'asc' ? a.premium_rate - b.premium_rate : b.premium_rate - a.premium_rate
  );
}
