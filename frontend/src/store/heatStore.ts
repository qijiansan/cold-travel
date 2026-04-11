// ============================================================
// 热度 Store
// ============================================================

import { create } from 'zustand';
import { fetchHeatmap, fetchHeatRankings } from '../api/heat';
import type { HeatmapData, CityHeatRanking } from '../types';

interface HeatState {
  // 数据
  heatmap: HeatmapData | null;
  rankings: CityHeatRanking[];

  // 状态
  loading: boolean;
  error: string | null;

  // Actions
  loadHeatmap: () => Promise<void>;
  loadRankings: (order?: 'asc' | 'desc', limit?: number) => Promise<void>;
  clearError: () => void;
}

export const useHeatStore = create<HeatState>((set) => ({
  heatmap: null,
  rankings: [],
  loading: false,
  error: null,

  loadHeatmap: async () => {
    set({ loading: true, error: null });
    try {
      const data = await fetchHeatmap();
      set({ heatmap: data, loading: false });
    } catch (err: any) {
      set({ error: err.message || '加载热度地图失败', loading: false });
    }
  },

  loadRankings: async (order = 'desc', limit = 20) => {
    set({ loading: true, error: null });
    try {
      const rankings = await fetchHeatRankings(order, limit);
      set({ rankings, loading: false });
    } catch (err: any) {
      set({ error: err.message || '加载热度排行失败', loading: false });
    }
  },

  clearError: () => set({ error: null }),
}));
