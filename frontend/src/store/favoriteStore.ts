// ============================================================
// 收藏 Store
// ============================================================

import { create } from 'zustand';
import { fetchFavorites, addFavorite, removeFavorite } from '../api/favorite';
import type { Favorite } from '../types';

interface FavoriteState {
  // 数据
  favorites: Favorite[];
  favoriteCityIds: Set<string>;

  // 状态
  loading: boolean;
  error: string | null;

  // Actions
  loadFavorites: () => Promise<void>;
  addFavorite: (cityId: string) => Promise<void>;
  removeFavorite: (favoriteId: string) => Promise<void>;
  isFavorited: (cityId: string) => boolean;
  clearError: () => void;
}

export const useFavoriteStore = create<FavoriteState>((set, get) => ({
  favorites: [],
  favoriteCityIds: new Set(),
  loading: false,
  error: null,

  loadFavorites: async () => {
    set({ loading: true, error: null });
    try {
      const favorites = await fetchFavorites();
      // 确保 favorites 是有效数组
      const validFavorites = Array.isArray(favorites) ? favorites : [];
      const cityIds = new Set(validFavorites.map((f) => f.cityId));
      set({ favorites: validFavorites, favoriteCityIds: cityIds, loading: false });
    } catch (err: any) {
      // 401 等错误，保持空状态
      set({ favorites: [], favoriteCityIds: new Set(), loading: false });
    }
  },

  addFavorite: async (cityId: string) => {
    // 乐观更新
    const prev = get().favoriteCityIds;
    set({ favoriteCityIds: new Set(prev).add(cityId) });
    try {
      const newFav = await addFavorite(cityId);
      set((state) => ({
        favorites: [...state.favorites, newFav],
      }));
    } catch (err: any) {
      // 回滚
      set({ favoriteCityIds: prev });
      set({ error: err.message || '添加收藏失败' });
    }
  },

  removeFavorite: async (favoriteId: string) => {
    // 找到对应的 cityId 用于乐观更新
    const fav = get().favorites.find((f) => f.id === favoriteId);
    const prevFavs = get().favorites;
    const prevCityIds = get().favoriteCityIds;

    // 乐观更新
    set({
      favorites: prevFavs.filter((f) => f.id !== favoriteId),
      favoriteCityIds: new Set([...prevCityIds].filter((id) => id !== fav?.cityId)),
    });

    try {
      await removeFavorite(favoriteId);
    } catch (err: any) {
      // 回滚
      set({ favorites: prevFavs, favoriteCityIds: prevCityIds });
      set({ error: err.message || '取消收藏失败' });
    }
  },

  isFavorited: (cityId: string) => get().favoriteCityIds.has(cityId),

  clearError: () => set({ error: null }),
}));
