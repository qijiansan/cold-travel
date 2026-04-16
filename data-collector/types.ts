// ============================================================
// Cold Travel 数据采集 - 类型定义
// ============================================================

export interface SeedCity {
  name: string;              // 中文名
  name_en: string;           // 英文名
  country: string;           // 国家
  province?: string;         // 省份/州（可选）
  search_keyword: string;    // 搜索关键词（用于 API 查询）
}

export interface CollectedCity {
  id: string;
  name: string;
  name_en: string;
  country: string;
  province: string | null;
  latitude: number | null;
  longitude: number | null;
  description: string | null;
  tags: string[];
  reason: {
    summary: string;
    highlights: string[];
  };
  best_time: {
    months: number[];
    reason: string;
  };
  budget_level: 'low' | 'medium' | 'high' | null;
  safety_level: 'safe' | 'moderate' | 'caution' | null;
  visa_info: {
    type: string;
    difficulty: string;
    notes: string;
  } | null;
  cover_image: string | null;
  gallery: string[];
  view_count: number;
  favorite_count: number;
  is_featured: number;
  created_at: number;
  updated_at: number;
}
