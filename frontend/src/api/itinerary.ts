// ============================================================
// 行程 API
// ============================================================

import apiClient from './client';
import type { ApiResponse, Itinerary, CreateItineraryRequest } from '../types';

/** 创建行程 */
export async function createItinerary(data: CreateItineraryRequest): Promise<Itinerary> {
  const res = await apiClient.post<ApiResponse<Itinerary>>('/itineraries', data);
  return res.data.data;
}

/** 获取行程详情 */
export async function fetchItinerary(id: string): Promise<Itinerary> {
  const res = await apiClient.get<ApiResponse<Itinerary>>(`/itineraries/${id}`);
  return res.data.data;
}

/** 获取用户行程列表 */
export async function fetchItineraries(): Promise<Itinerary[]> {
  const res = await apiClient.get<ApiResponse<Itinerary[]>>('/itineraries');
  return res.data.data;
}

/** 更新行程 */
export async function updateItinerary(id: string, data: Partial<CreateItineraryRequest>): Promise<Itinerary> {
  const res = await apiClient.put<ApiResponse<Itinerary>>(`/itineraries/${id}`, data);
  return res.data.data;
}

/** 删除行程 */
export async function deleteItinerary(id: string): Promise<void> {
  await apiClient.delete<ApiResponse<void>>(`/itineraries/${id}`);
}
