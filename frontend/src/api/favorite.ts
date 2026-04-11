// ============================================================
// 收藏 API
// ============================================================

import apiClient from './client';
import type { ApiResponse, Favorite } from '../types';

/** 获取收藏列表 */
export async function fetchFavorites(): Promise<Favorite[]> {
  const res = await apiClient.get<ApiResponse<Favorite[]>>('/favorites');
  return res.data.data;
}

/** 添加收藏 */
export async function addFavorite(cityId: string): Promise<Favorite> {
  const res = await apiClient.post<ApiResponse<Favorite>>('/favorites', { cityId });
  return res.data.data;
}

/** 移除收藏 */
export async function removeFavorite(favoriteId: string): Promise<void> {
  await apiClient.delete<ApiResponse<void>>(`/favorites/${favoriteId}`);
}

/** 检查城市是否已收藏 */
export async function checkFavorite(cityId: string): Promise<boolean> {
  const res = await apiClient.get<ApiResponse<{ favorited: boolean }>>(`/favorites/check/${cityId}`);
  return res.data.data.favorited;
}
