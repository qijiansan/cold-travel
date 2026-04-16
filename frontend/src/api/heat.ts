// ============================================================
// 热度 API
// ============================================================

import apiClient from './client';
import type { ApiResponse, HeatmapData, CityHeatRanking } from '../types';

/** 获取度地图数据 */
export async function fetchHeatmap(): Promise<HeatmapData> {
  const res = await apiClient.get<ApiResponse<HeatmapData>>('/heat/heatmap');
  return res.data.data;
}

/** 获取城市热度排行 */
export async function fetchHeatRankings(
  order: 'asc' | 'desc' = 'desc',
  limit: number = 20
): Promise<CityHeatRanking[]> {
  const res = await apiClient.get<ApiResponse<CityHeatRanking[]>>('/heat/rankings', {
    params: { order, limit },
  });
  return res.data.data;
}
