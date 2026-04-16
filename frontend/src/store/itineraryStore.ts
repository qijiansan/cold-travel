// ============================================================
// 行程 Store
// ============================================================

import { create } from 'zustand';
import {
  createItinerary,
  fetchItinerary,
  fetchItineraries,
  deleteItinerary,
  updateItinerary,
} from '../api/itinerary';
import type { Itinerary, CreateItineraryRequest } from '../types';

interface ItineraryState {
  // 数据
  itineraries: Itinerary[];
  currentItinerary: Itinerary | null;

  // 状态
  loading: boolean;
  error: string | null;

  // Actions
  loadItineraries: () => Promise<void>;
  loadItinerary: (id: string) => Promise<void>;
  createItinerary: (data: CreateItineraryRequest) => Promise<void>;
  updateItinerary: (id: string, data: Partial<CreateItineraryRequest>) => Promise<void>;
  deleteItinerary: (id: string) => Promise<void>;
  setCurrentItinerary: (itinerary: Itinerary | null) => void;
  clearError: () => void;
}

export const useItineraryStore = create<ItineraryState>((set, get) => ({
  itineraries: [],
  currentItinerary: null,
  loading: false,
  error: null,

  loadItineraries: async () => {
    set({ loading: true, error: null });
    try {
      const itineraries = await fetchItineraries();
      set({ itineraries, loading: false });
    } catch (err: any) {
      set({ error: err.message || '加载行程列表失败', loading: false });
    }
  },

  loadItinerary: async (id: string) => {
    set({ loading: true, error: null });
    try {
      const itinerary = await fetchItinerary(id);
      set({ currentItinerary: itinerary, loading: false });
    } catch (err: any) {
      set({ error: err.message || '加载行程详情失败', loading: false });
    }
  },

  createItinerary: async (data: CreateItineraryRequest) => {
    set({ loading: true, error: null });
    try {
      const newItinerary = await createItinerary(data);
      set((state) => ({
        itineraries: [newItinerary, ...state.itineraries],
        currentItinerary: newItinerary,
        loading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || '创建行程失败', loading: false });
    }
  },

  updateItinerary: async (id: string, data: Partial<CreateItineraryRequest>) => {
    set({ loading: true, error: null });
    try {
      const updated = await updateItinerary(id, data);
      set((state) => ({
        itineraries: state.itineraries.map((i) => (i.id === id ? updated : i)),
        currentItinerary: updated,
        loading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || '更新行程失败', loading: false });
    }
  },

  deleteItinerary: async (id: string) => {
    // 乐观更新
    const prev = get().itineraries;
    set({
      itineraries: prev.filter((i: Itinerary) => i.id !== id),
      currentItinerary: get().currentItinerary?.id === id ? null : get().currentItinerary,
    });
    try {
      await deleteItinerary(id);
    } catch (err: any) {
      // 回滚
      set({ itineraries: prev });
      set({ error: err.message || '删除行程失败' });
    }
  },

  setCurrentItinerary: (itinerary) => set({ currentItinerary: itinerary }),
  clearError: () => set({ error: null }),
}));
