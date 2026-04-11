// ============================================================
// 城市 API
// ============================================================

import apiClient from './client';
import type { ApiResponse, PaginatedResponse, City, CityBrief, CityFilterParams } from '../types';

/** 获取城市列表（支持分页和筛选） */
export async function fetchCities(params?: CityFilterParams): Promise<PaginatedResponse<City>> {
  const res = await apiClient.get<ApiResponse<PaginatedResponse<City>>>('/cities', { params });
  return res.data.data;
}

/** 获取城市详情 */
export async function fetchCityById(id: string): Promise<City> {
  const res = await apiClient.get<ApiResponse<City>>(`/cities/${id}`);
  return res.data.data;
}

/** 获取城市简要列表（用于下拉选择等） */
export async function fetchCityBriefs(): Promise<CityBrief[]> {
  const res = await apiClient.get<ApiResponse<CityBrief[]>>('/cities/brief');
  return res.data.data;
}
