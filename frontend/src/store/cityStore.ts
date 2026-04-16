// ============================================================
// 城市 Store
// ============================================================

import { create } from 'zustand';
import { fetchCities, fetchCityById } from '../api/city';
import type { City, CityFilterParams } from '../types';

interface CityState {
  // 数据
  cities: City[];
  currentCity: City | null;

  // 状态
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  cursor: string | null;

  // Actions
  loadCities: (params?: CityFilterParams) => Promise<void>;
  loadCity: (id: string) => Promise<void>;
  setCurrentCity: (city: City | null) => void;
  clearError: () => void;
}

export const useCityStore = create<CityState>((set, get) => ({
  cities: [],
  currentCity: null,
  loading: false,
  error: null,
  hasMore: false,
  cursor: null,

  loadCities: async (params?: CityFilterParams) => {
    set({ loading: true, error: null });
    try {
      const result = await fetchCities(params);
      // fetchCities 已返回解包后的 PaginatedResponse: { cities: [...], pagination: {...} }
      const citiesArray = result?.cities ?? (Array.isArray(result) ? result : []);
      const cities = Array.isArray(citiesArray) ? citiesArray : [];
      set({
        cities: params?.cursor ? [...get().cities, ...cities] : cities,
        cursor: result?.pagination?.page && result?.pagination?.total_pages && result.pagination.page < result.pagination.total_pages 
          ? String(result.pagination.page + 1) 
          : null,
        hasMore: !!(result?.pagination?.page && result?.pagination?.total_pages && result.pagination.page < result.pagination.total_pages),
        loading: false,
      });
    } catch (err: any) {
      set({ error: err.message || '加载城市数据失败', loading: false });
    }
  },

  loadCity: async (id: string) => {
    // ⚠️ 不设置全局 loading，避免影响主页面渲染
    try {
      const city = await fetchCityById(id);
      set({ currentCity: city });
    } catch (err: any) {
      console.warn('loadCity error:', err.message);
    }
  },

  setCurrentCity: (city) => set({ currentCity: city }),
  clearError: () => set({ error: null }),
}));
