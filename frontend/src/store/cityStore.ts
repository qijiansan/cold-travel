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
      set({
        cities: params?.cursor ? [...get().cities, ...result.data] : result.data,
        cursor: result.cursor,
        hasMore: result.hasMore,
        loading: false,
      });
    } catch (err: any) {
      set({ error: err.message || '加载城市数据失败', loading: false });
    }
  },

  loadCity: async (id: string) => {
    set({ loading: true, error: null });
    try {
      const city = await fetchCityById(id);
      set({ currentCity: city, loading: false });
    } catch (err: any) {
      set({ error: err.message || '加载城市详情失败', loading: false });
    }
  },

  setCurrentCity: (city) => set({ currentCity: city }),
  clearError: () => set({ error: null }),
}));
