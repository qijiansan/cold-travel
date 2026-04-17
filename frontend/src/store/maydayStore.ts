// ============================================================
// 五一推荐 Store
// ============================================================

import { create } from 'zustand';
import { fetchMayDayRecommendations, type MayDayCity } from '../api/mayday';

interface MayDayState {
  // 数据
  cities: MayDayCity[];
  
  // 状态
  loading: boolean;
  error: string | null;
  
  // Actions
  loadRecommendations: () => Promise<void>;
  clearError: () => void;
}

export const useMayDayStore = create<MayDayState>((set) => ({
  cities: [],
  loading: false,
  error: null,
  
  loadRecommendations: async () => {
    set({ loading: true, error: null });
    try {
      const cities = await fetchMayDayRecommendations();
      set({ cities, loading: false });
    } catch (err: any) {
      set({ error: err.message || '加载五一数据失败', loading: false });
    }
  },
  
  clearError: () => set({ error: null }),
}));
