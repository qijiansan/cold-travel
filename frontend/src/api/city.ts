// ============================================================
// 城市 API
// ============================================================

import apiClient from './client';
import type { ApiResponse, PaginatedResponse, City, CityBrief, CityFilterParams } from '../types';

/** 获取城市列表（支持分页和筛选） */
export async function fetchCities(params?: CityFilterParams): Promise<PaginatedResponse<City>> {
  // 将前端的 sortBy 转换为后端的 sort + order
  const apiParams: Record<string, any> = {};
  
  if (params?.limit) apiParams.limit = params.limit;
  if (params?.province) apiParams.province = params.province;
  if (params?.keyword) apiParams.search = params.keyword;
  
  // sortBy 转换：'heat-desc' → sort='heat_score', order='desc'
  if (params?.sortBy) {
    const [field, direction] = params.sortBy.split('-');
    const sortFieldMap: Record<string, string> = {
      'heat': 'heat_score',
      'name': 'name_cn',
      'cold': 'cold_score',
      'view': 'view_count'
    };
    apiParams.sort = sortFieldMap[field] || 'heat_score';
    apiParams.order = direction || 'desc';
  } else {
    // 默认：按冷门指数排序（冷门优先）
    apiParams.sort = 'heat_score';
    apiParams.order = 'asc';  // 冷门城市优先
  }
  
  const res = await apiClient.get<ApiResponse<PaginatedResponse<City>>>('/cities', { params: apiParams });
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
