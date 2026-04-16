import { useState, useEffect, useMemo } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ChinaMap from '../components/ChinaMap';
import CityDetailModal from '../components/CityDetailModal';
import { cityData, CityData, heatLevelColors, heatLevelLabels } from '../data/cityData';
import { useCityStore } from '../store/cityStore';
import { useAuthStore } from '../store/authStore';
import { useItineraryStore } from '../store/itineraryStore';

/** AppCity 兼容类型：API City ↔ 本地 CityData */
type AppCity = CityData;

// 旅行主题标签映射
const tagKeywords: Record<string, string[]> = {
  '🏔️ 西藏秘境': ['西藏', '阿里', '那曲', '林芝', '拉萨'],
  '🌿 云南小众': ['云南', '腾冲', '香格里拉', '大理', '丽江'],
  '🏜️ 新疆古城': ['新疆', '喀什', '伊犁', '阿勒泰'],
  '🏞️ 贵州山水': ['贵州', '肇兴', '镇远', '荔波', '西江'],
  '🏯 古镇古村': ['古镇', '古村', '平遥', '凤凰', '宏村', '婺源'],
};

function MapPage({ onNavigate }: { onNavigate?: (page: string) => void }) {
  // --- Zustand Stores ---
  const {
    cities: apiCities,
    loading: citiesLoading,
    loadCities,
    loadCity,
  } = useCityStore();
  const { user } = useAuthStore();
  const { createItinerary } = useItineraryStore();

  // --- UI 状态 ---
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedHeatLevels, setSelectedHeatLevels] = useState<number[]>([1, 2, 3, 4, 5]);
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [selectedCity, setSelectedCity] = useState<AppCity | null>(null);
  const [selectedProvince, setSelectedProvince] = useState<string | null>(null);
  const [showItineraryToast, setShowItineraryToast] = useState(false);
  const [apiLoadTimedOut, setApiLoadTimedOut] = useState(false);

  // --- 数据源：优先 API，回退本地 ---
  const effectiveCities: AppCity[] = useMemo(() => {
    if (apiCities.length > 0) {
      return apiCities.map((c: any) => {
        // heat_score (0-100) → heatLevel (1-5)
        const rawScore = c.heat_score ?? c.heatLevel ?? 0;
        const heatLevel = rawScore === 0 ? 3 : Math.min(5, Math.max(1, Math.round(rawScore / 20))) as 1 | 2 | 3 | 4 | 5;
        
        return {
          id: c.id,
          name: c.name_cn || c.name || '',
          province: c.province || '',
          heatLevel,
          description: c.description || '',
          coordinates: [c.longitude ?? c.lng ?? 0, c.latitude ?? c.lat ?? 0] as [number, number],
          tags: c.tags || [],
          bestSeason: c.best_season || c.bestSeason || '',
          avgCost: c.avgCost,
          imageUrl: c.image_url || c.imageUrl,
          reason: c.reason,
          avg_hotel_price: c.avg_hotel_price ?? null,
          avg_flight_price: c.avg_flight_price ?? null,
          cold_score: c.cold_score ?? null,
        };
      });
    }
    return cityData;
  }, [apiCities]);

  // --- 初始化 ---
  useEffect(() => {
    const timeout = setTimeout(() => setApiLoadTimedOut(true), 3000);
    loadCities({ sortBy: 'heat-desc', limit: 200 }).catch(() => {});
    return () => clearTimeout(timeout);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const isLoading = !apiLoadTimedOut && citiesLoading && apiCities.length === 0;

  // --- 筛选逻辑 ---
  const filteredCities = useMemo(() => {
    let result = [...effectiveCities];

    // 关键词搜索
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.trim().toLowerCase();
      result = result.filter(city =>
        city.name.toLowerCase().includes(keyword) ||
        city.province.toLowerCase().includes(keyword) ||
        city.description.toLowerCase().includes(keyword) ||
        city.tags?.some(tag => tag.toLowerCase().includes(keyword))
      );
    }

    // 主题标签
    if (selectedTag && tagKeywords[selectedTag]) {
      const keywords = tagKeywords[selectedTag];
      result = result.filter(city =>
        keywords.some(k =>
          city.province.includes(k) ||
          city.name.includes(k) ||
          city.tags?.some(tag => tag.includes(k))
        )
      );
    }

    // 热度等级过滤
    if (selectedHeatLevels.length > 0 && selectedHeatLevels.length < 5) {
      result = result.filter(city => selectedHeatLevels.includes(city.heatLevel));
    }

    return result;
  }, [searchKeyword, selectedTag, selectedHeatLevels, effectiveCities]);

  // --- 事件处理 ---
  const handleCityClick = (city: AppCity) => {
    setSelectedCity(city);
    loadCity(city.id).catch(() => {});
  };

  const handleHeatToggle = (level: number) => {
    setSelectedHeatLevels(prev => {
      if (prev.includes(level)) {
        // 至少保留一个等级
        if (prev.length === 1) return prev;
        return prev.filter(l => l !== level);
      }
      return [...prev, level].sort((a, b) => a - b);
    });
  };

  const handleSelectAllHeat = () => {
    if (selectedHeatLevels.length === 5) {
      // 如果全选，取消全选改为只保留冷门 (1,2)
      setSelectedHeatLevels([1, 2]);
    } else {
      setSelectedHeatLevels([1, 2, 3, 4, 5]);
    }
  };

  const handleQuickAddToItinerary = async (city: AppCity) => {
    if (!user) {
      alert('请先登录后再使用行程功能！');
      return;
    }
    try {
      await createItinerary({
        title: `${city.name} 探索之旅`,
        cities: [city.id],
        totalDays: 3,
      });
      setShowItineraryToast(true);
      setTimeout(() => setShowItineraryToast(false), 3000);
    } catch (err) {
      console.error('创建行程失败:', err);
      alert('创建行程失败，请重试');
    }
  };

  const handleNavigate = (page: string) => {
    if (onNavigate) {
      onNavigate(page);
    } else {
      window.location.hash = page;
    }
  };

  const clearFilters = () => {
    setSearchKeyword('');
    setSelectedTag('');
    setSelectedHeatLevels([1, 2, 3, 4, 5]);
    setSelectedProvince(null);
  };

  const hasActiveFilters = searchKeyword || selectedTag || selectedHeatLevels.length < 5;

  // 统计
  const coldCount = filteredCities.filter(c => c.heatLevel <= 2).length;
  const hotCount = filteredCities.filter(c => c.heatLevel >= 4).length;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <Header onNavigate={handleNavigate} />

      {/* 行程创建成功提示 */}
      {showItineraryToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-emerald-500 text-white px-6 py-3 rounded-xl shadow-lg anim-slide-down flex items-center gap-2">
          <span className="text-lg">✅</span>
          <span className="font-medium">已添加到行程！</span>
          <button
            onClick={() => setShowItineraryToast(false)}
            className="ml-2 text-white/80 hover:text-white"
          >
            ✕
          </button>
        </div>
      )}

      {/* Page Header */}
      <div className="bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-3">
                <span className="text-3xl sm:text-4xl">🗺️</span>
                地图探索
              </h1>
              <p className="text-emerald-100 text-sm sm:text-base mt-2">
                在中国地图上发现冷门旅行秘境，点击城市查看详情
              </p>
            </div>
            <div className="hidden sm:flex items-center gap-4 text-sm">
              <div className="text-center">
                <div className="text-2xl font-bold">{filteredCities.length}</div>
                <div className="text-emerald-200 text-xs">目的地</div>
              </div>
              <div className="w-px h-8 bg-emerald-400/50" />
              <div className="text-center">
                <div className="text-2xl font-bold">{coldCount}</div>
                <div className="text-emerald-200 text-xs">冷门秘境</div>
              </div>
              <div className="w-px h-8 bg-emerald-400/50" />
              <div className="text-center">
                <div className="text-2xl font-bold">{hotCount}</div>
                <div className="text-emerald-200 text-xs">热门目的地</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-4 sm:py-6">

        {/* 搜索栏 */}
        <div className="mb-4 sm:mb-6">
          <div className="relative">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={searchKeyword}
              onChange={(e) => { setSearchKeyword(e.target.value); setSelectedTag(''); }}
              placeholder="搜索城市名称、省份、描述或标签..."
              className="w-full pl-12 pr-4 py-3 sm:py-3.5 rounded-xl border border-stone-200 bg-white text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm sm:text-base shadow-sm"
            />
            {searchKeyword && (
              <button
                onClick={() => setSearchKeyword('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* 热度等级筛选 */}
        <div className="mb-4 sm:mb-6">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-medium text-stone-600 whitespace-nowrap">热度筛选：</span>
            {([1, 2, 3, 4, 5] as const).map(level => (
              <button
                key={level}
                onClick={() => handleHeatToggle(level)}
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 ${
                  selectedHeatLevels.includes(level)
                    ? 'text-white shadow-md'
                    : 'bg-stone-100 text-stone-400 hover:bg-stone-200'
                }`}
                style={
                  selectedHeatLevels.includes(level)
                    ? { backgroundColor: heatLevelColors[level] }
                    : undefined
                }
              >
                {heatLevelLabels[level]}
              </button>
            ))}
            <button
              onClick={handleSelectAllHeat}
              className={`ml-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedHeatLevels.length === 5
                  ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                  : 'bg-stone-100 text-stone-500 hover:bg-stone-200'
              }`}
            >
              {selectedHeatLevels.length === 5 ? '全部选中' : '全选'}
            </button>
          </div>
        </div>

        {/* 主题标签筛选 */}
        <div className="mb-4 sm:mb-6">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-medium text-stone-600 whitespace-nowrap">热门主题：</span>
            {Object.keys(tagKeywords).map(tag => (
              <button
                key={tag}
                onClick={() => setSelectedTag(selectedTag === tag ? '' : tag)}
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 ${
                  selectedTag === tag
                    ? 'bg-emerald-500 text-white shadow-md'
                    : 'bg-white text-stone-600 border border-stone-200 hover:border-emerald-300 hover:text-emerald-600'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* 筛选状态提示 */}
        {hasActiveFilters && (
          <div className="mb-4 p-3 bg-emerald-50 rounded-lg border border-emerald-200 anim-slide-right">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-emerald-600 font-medium text-sm">
                  🔍 筛选到 {filteredCities.length} 个目的地
                </span>
                {selectedTag && (
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded text-xs">
                    {selectedTag}
                  </span>
                )}
                {searchKeyword && (
                  <span className="text-stone-500 text-xs">关键词: "{searchKeyword}"</span>
                )}
              </div>
              <button
                onClick={clearFilters}
                className="text-stone-500 hover:text-stone-700 text-sm font-medium flex-shrink-0"
              >
                清除全部 ✕
              </button>
            </div>
          </div>
        )}

        {/* 加载状态 */}
        {isLoading ? (
          <div className="bg-white rounded-2xl shadow-lg p-8 flex items-center justify-center" style={{ minHeight: '400px' }}>
            <div className="text-center space-y-4">
              <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-stone-500">正在加载地图数据...</p>
            </div>
          </div>
        ) : (
          /* 地图组件 */
          <ChinaMap
            onCityClick={handleCityClick}
            cities={filteredCities}
            selectedProvince={selectedProvince}
            onProvinceChange={setSelectedProvince}
          />
        )}

        {/* 快捷操作卡片 - 移动端友好 */}
        <div className="mt-4 sm:mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          {/* 冷门推荐 */}
          <button
            onClick={() => {
              setSelectedHeatLevels([1, 2]);
              setSelectedTag('');
              setSearchKeyword('');
            }}
            className="group p-4 sm:p-5 bg-white rounded-xl border border-stone-200 hover:border-emerald-300 hover:shadow-md transition-all duration-200 text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center text-lg group-hover:scale-110 transition-transform">
                🏔️
              </div>
              <div>
                <h3 className="font-semibold text-stone-800 text-sm sm:text-base">冷门秘境</h3>
                <p className="text-stone-500 text-xs">人少景美，真正的探险者之选</p>
              </div>
            </div>
          </button>

          {/* 快速添加到行程 */}
          <button
            onClick={() => {
              // 选择当前筛选结果中的第一个冷门城市
              const coldCity = filteredCities.find(c => c.heatLevel <= 2);
              if (coldCity) {
                handleQuickAddToItinerary(coldCity);
              } else if (filteredCities.length > 0) {
                handleQuickAddToItinerary(filteredCities[0]);
              }
            }}
            disabled={filteredCities.length === 0}
            className="group p-4 sm:p-5 bg-white rounded-xl border border-stone-200 hover:border-teal-300 hover:shadow-md transition-all duration-200 text-left disabled:opacity-50"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-teal-100 flex items-center justify-center text-lg group-hover:scale-110 transition-transform">
                📋
              </div>
              <div>
                <h3 className="font-semibold text-stone-800 text-sm sm:text-base">快速加入行程</h3>
                <p className="text-stone-500 text-xs">将筛选的城市添加到旅行计划</p>
              </div>
            </div>
          </button>

          {/* 热度排行 */}
          <button
            onClick={() => handleNavigate('search')}
            className="group p-4 sm:p-5 bg-white rounded-xl border border-stone-200 hover:border-cyan-300 hover:shadow-md transition-all duration-200 text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-cyan-100 flex items-center justify-center text-lg group-hover:scale-110 transition-transform">
                📊
              </div>
              <div>
                <h3 className="font-semibold text-stone-800 text-sm sm:text-base">搜索更多</h3>
                <p className="text-stone-500 text-xs">使用高级搜索发现更多目的地</p>
              </div>
            </div>
          </button>
        </div>

        {/* 选中城市快速操作 - 悬浮底部 */}
        {selectedCity && (
          <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-8 sm:bottom-8 sm:w-96 z-40 anim-slide-up">
            <div className="bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden">
              {/* 城市信息条 */}
              <div
                className="p-4 text-white"
                style={{
                  background: `linear-gradient(135deg, ${heatLevelColors[selectedCity.heatLevel as 1 | 2 | 3 | 4 | 5]} 0%, ${heatLevelColors[selectedCity.heatLevel as 1 | 2 | 3 | 4 | 5]}cc 100%)`
                }}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-lg">{selectedCity.name}</h3>
                    <p className="text-white/80 text-sm">{selectedCity.province}</p>
                  </div>
                  <span className="px-2 py-0.5 bg-white/20 rounded-full text-xs font-medium">
                    {heatLevelLabels[selectedCity.heatLevel as 1 | 2 | 3 | 4 | 5]}
                  </span>
                </div>
                <p className="text-white/90 text-sm mt-1 line-clamp-1">{selectedCity.description}</p>
              </div>
              {/* 操作按钮 */}
              <div className="p-3 flex gap-2">
                <button
                  onClick={() => handleQuickAddToItinerary(selectedCity)}
                  className="flex-1 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-medium text-sm hover:shadow-md transition-all"
                >
                  📋 添加到行程
                </button>
                <button
                  onClick={() => setSelectedCity(null)}
                  className="px-4 py-2.5 bg-stone-100 text-stone-600 rounded-xl font-medium text-sm hover:bg-stone-200 transition-all"
                >
                  关闭
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <Footer onNavigate={handleNavigate} />

      {/* 城市详情弹窗 */}
      <CityDetailModal city={selectedCity} onClose={() => setSelectedCity(null)} />
    </div>
  );
}

export default MapPage;
