import { useState, useMemo, useEffect, useCallback } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import HolidaySelector from './components/HolidaySelector';
import ChinaMap from './components/ChinaMap';
import CityRanking from './components/CityRanking';
import FilterPanel from './components/FilterPanel';
import Footer from './components/Footer';
import CityDetailModal from './components/CityDetailModal';
import PWAInstallPrompt from './components/PWAInstallPrompt';
import ItineraryPage from './pages/ItineraryPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import FavoritesPage from './pages/FavoritesPage';
import ItineraryEditorPage from './pages/ItineraryEditorPage';
import ItineraryListPage from './pages/ItineraryListPage';
import MapPage from './pages/MapPage';
import SearchPage from './pages/SearchPage';
import DetailPage from './pages/DetailPage';
import MayDayPage from './pages/MayDayPage';
import { SkeletonFilter, SkeletonMap, SkeletonGrid } from './components/Skeleton';
import { CityData, cityData } from './data/cityData';

// ============================================================
// API 集成：Zustand Stores + 拦截器
// ============================================================
import './api/interceptors'; // 注册全局 axios 拦截器
import { useCityStore } from './store/cityStore';
import { useFavoriteStore } from './store/favoriteStore';
import { useHeatStore } from './store/heatStore';
import { useAuthStore } from './store/authStore';

/** 城市数据类型兼容：API City ↔ 本地 CityData */
type AppCity = CityData & { country?: string };

// App component - Cold Travel Platform v2.2 (Mobile UX + Animations)
function App() {
  // --- 简易 Hash 路由 ---
  const getHashPage = (): string => {
    const hash = window.location.hash.replace('#', '');
    return hash || 'home';
  };
  const [currentPage, setCurrentPage] = useState<string>(getHashPage());
  const [pageTransition, setPageTransition] = useState(false);
  
  // --- PWA 安装提示 ---
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);

  useEffect(() => {
    const onHashChange = () => {
      setPageTransition(true);
      setTimeout(() => {
        setCurrentPage(getHashPage());
        setPageTransition(false);
      }, 150);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = useCallback((page: string) => {
    setPageTransition(true);
    setTimeout(() => {
      window.location.hash = page;
      setCurrentPage(page);
      setPageTransition(false);
    }, 150);
  }, []);

  // 如果是登录或注册页面，单独渲染
  if (currentPage === 'login') {
    return (
      <div className={`${pageTransition ? 'opacity-0' : 'opacity-100'} transition-opacity duration-150`}>
        <LoginPage
          onNavigate={(page) => navigateTo(page)}
          onLoginSuccess={() => navigateTo('home')}
        />
      </div>
    );
  }

  if (currentPage === 'register') {
    return (
      <div className={`${pageTransition ? 'opacity-0' : 'opacity-100'} transition-opacity duration-150`}>
        <RegisterPage
          onNavigate={(page) => navigateTo(page)}
          onRegisterSuccess={() => navigateTo('home')}
        />
      </div>
    );
  }

  // 如果是收藏页面，单独渲染
  if (currentPage === 'favorites') {
    return (
      <div className={`${pageTransition ? 'opacity-0' : 'opacity-100'} transition-opacity duration-150`}>
        <FavoritesPage
          onNavigate={(page) => navigateTo(page)}
        />
      </div>
    );
  }

  // 如果是行程列表页面，单独渲染
  if (currentPage === 'itinerary-list') {
    return (
      <div className={`${pageTransition ? 'opacity-0' : 'opacity-100'} transition-opacity duration-150`}>
        <ItineraryListPage
          onNavigate={(page) => navigateTo(page)}
        />
      </div>
    );
  }

  // 如果是地图探索页面，单独渲染
  if (currentPage === 'map') {
    return (
      <div className={`min-h-screen bg-gray-50 ${pageTransition ? 'opacity-0' : 'opacity-100'} transition-opacity duration-150`}>
        <MapPage
          onNavigate={(page) => navigateTo(page)}
        />
      </div>
    );
  }

  // 如果是搜索页面，单独渲染
  if (currentPage === 'search') {
    return (
      <div className={`${pageTransition ? 'opacity-0' : 'opacity-100'} transition-opacity duration-150`}>
        <SearchPage
          onNavigate={(page) => navigateTo(page)}
          onCityClick={(city) => {
            window.location.hash = `detail/${city.id}`;
          }}
        />
      </div>
    );
  }

  // 如果是城市详情页面（格式：detail/cityId），单独渲染
  if (currentPage.startsWith('detail/')) {
    return (
      <div className={`${pageTransition ? 'opacity-0' : 'opacity-100'} transition-opacity duration-150`}>
        <DetailPage
          onNavigate={(page) => navigateTo(page)}
        />
      </div>
    );
  }

  // 如果是行程创建页面，单独渲染
  if (currentPage === 'itinerary-create') {
    return (
      <div className={`${pageTransition ? 'opacity-0' : 'opacity-100'} transition-opacity duration-150`}>
        <ItineraryEditorPage
          onNavigate={(page) => navigateTo(page)}
        />
      </div>
    );
  }

  // 如果是行程页面，单独渲染
  if (currentPage === 'itinerary') {
    return (
      <div className={`min-h-screen bg-gray-50 ${pageTransition ? 'opacity-0' : 'opacity-100'} transition-opacity duration-150`}>
        <Header
          onNavigate={(page) => navigateTo(page)}
        />
        <ItineraryPage />
        <Footer onNavigate={(page) => navigateTo(page)} />
      </div>
    );
  }

  // 如果是五一推荐页面，单独渲染
  if (currentPage === 'mayday') {
    return (
      <div className={`min-h-screen bg-gray-50 ${pageTransition ? 'opacity-0' : 'opacity-100'} transition-opacity duration-150`}>
        <MayDayPage
          onNavigate={(page) => navigateTo(page)}
        />
      </div>
    );
  }

  // --- Zustand Store 引用 ---
  const {
    cities: apiCities,
    loading: citiesLoading,
    error: citiesError,
    loadCities,
    loadCity,
  } = useCityStore();

  const { loadFavorites } = useFavoriteStore();
  const { loadHeatmap, loadRankings } = useHeatStore();
  const { user, loading: authLoading } = useAuthStore();

  // --- UI 状态 ---
  const [selectedHoliday, setSelectedHoliday] = useState<string>('');
  const [selectedHeatLevels, setSelectedHeatLevels] = useState<number[]>([1, 2, 3, 4, 5]);
  const [sortBy, setSortBy] = useState<string>('heat-desc');
  const [searchKeyword, setSearchKeyword] = useState<string>('');
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [selectedCity, setSelectedCity] = useState<AppCity | null>(null);
  const [showAllHot, setShowAllHot] = useState<boolean>(false);
  const [showAllCold, setShowAllCold] = useState<boolean>(false);

  // --- 数据源：优先使用 API 数据，回退到本地数据 ---
  // 将 API City 类型映射为本地 CityData 类型
  const effectiveCities: AppCity[] = useMemo(() => {
    if (apiCities.length > 0) {
      return apiCities.map((c: any) => {
        // best_season 可能是 JSON { months: [3,4], reason: '...' } 或字符串
        let bestSeason = '';
        if (typeof c.best_season === 'string') {
          bestSeason = c.best_season;
        } else if (c.best_season?.months) {
          const m = c.best_season.months;
          bestSeason = m.length === 12 ? '全年' : `${Math.min(...m)}-${Math.max(...m)} 月`;
        }

        // heat_score (0-100) → heatLevel (1-5)
        const rawScore = c.heat_score ?? 0;
        const heatLevel = rawScore === 0 ? 3 : Math.min(5, Math.max(1, Math.round(rawScore / 20))) as 1 | 2 | 3 | 4 | 5;

        return {
          id: c.id,
          name: c.name_cn || c.name || '',
          province: c.province || '',
          country: c.country || '中国',
          heatLevel,
          description: c.description || '',
          coordinates: [c.longitude ?? 0, c.latitude ?? 0] as [number, number],
          tags: c.tags || [],
          bestSeason,
          avgCost: c.avgCost,
          imageUrl: c.image_url || c.imageUrl,
          reason: c.reason,
          // 真实价格数据
          avg_hotel_price: c.avg_hotel_price ?? null,
          avg_flight_price: c.avg_flight_price ?? null,
          cold_score: c.cold_score ?? null,
        };
      });
    }
    return cityData.map(c => ({ ...c, country: '中国' })); // 回退到本地数据
  }, [apiCities]);

  const [loadTimeout, setLoadTimeout] = useState(false);
  
  useEffect(() => {
    const t = setTimeout(() => setLoadTimeout(true), 5000);
    return () => clearTimeout(t);
  }, []);

  const isLoading = !loadTimeout && citiesLoading && apiCities.length === 0;

  // --- 初始化：组件挂载时加载 API 数据 ---
  useEffect(() => {
    // 超时保护：3秒后如果还在 loading，强制停止（API 不可用时回退本地数据）
    const timeout = setTimeout(() => {
      if (citiesLoading) {
        useCityStore.getState().loadCities({ sortBy: 'heat-asc', limit: 100 }).catch(() => {});
      }
    }, 3000);

    // 加载城市列表（初始请求：冷门优先）
    loadCities({ sortBy: 'heat-asc', limit: 100 }).catch(() => {
      // API 不可用时静默回退到本地数据
    });
    // 预加载收藏和热度数据
    loadFavorites().catch(() => {});
    loadHeatmap().catch(() => {});
    loadRankings('desc', 20).catch(() => {});

    return () => clearTimeout(timeout);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // --- 辅助函数 ---
  // 当前仅支持五一数据，其他节假日数据持续积累中
  const getHolidayMonths = (holiday: string): number[] => {
    switch (holiday) {
      case '💼 五一 2026 (5 月)': return [5];
      default: return [];
    }
  };

  const getBestSeasonMonths = (season: string): number[] => {
    if (!season) return [];
    const months: number[] = [];
    const match = season.match(/(\d+)-(\d+)\s*月/);
    if (match) {
      const start = parseInt(match[1]);
      const end = parseInt(match[2]);
      for (let i = start; i <= end; i++) {
        months.push(i);
      }
    } else {
      season.split(/[,\s月]/).forEach(s => {
        const num = parseInt(s);
        if (num >= 1 && num <= 12) months.push(num);
      });
    }
    return months;
  };

  const tagKeywords: Record<string, string[]> = {
    '西藏秘境': ['西藏', '阿里', '那曲', '林芝', '拉萨'],
    '云南小众': ['云南', '腾冲', '香格里拉', '大理', '丽江'],
    '新疆古城': ['新疆', '喀什', '伊犁', '阿勒泰'],
    '贵州山水': ['贵州', '肇兴', '镇远', '荔波', '西江'],
    '古镇古村': ['古镇', '古村', '平遥', '凤凰', '宏村', '婺源'],
  };

  // --- 筛选逻辑 ---
  const filteredCities = useMemo(() => {
    let result = [...effectiveCities];

    if (searchKeyword.trim()) {
      const keyword = searchKeyword.trim().toLowerCase();
      result = result.filter(city =>
        city.name.toLowerCase().includes(keyword) ||
        city.province.toLowerCase().includes(keyword) ||
        city.description.toLowerCase().includes(keyword) ||
        city.tags?.some(tag => tag.toLowerCase().includes(keyword))
      );
    }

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

    if (selectedHeatLevels.length > 0) {
      result = result.filter(city => selectedHeatLevels.includes(city.heatLevel));
    }

    if (selectedHoliday) {
      const holidayMonths = getHolidayMonths(selectedHoliday);
      if (holidayMonths.length > 0) {
        result = result.filter(city => {
          const bestMonths = getBestSeasonMonths(city.bestSeason || '');
          return bestMonths.some(m => holidayMonths.includes(m));
        });
      }
    }

    // 🇨🇳 中国城市永远排在最前面
    result.sort((a, b) => {
      const aChina = a.country === '中国' ? 0 : 1;
      const bChina = b.country === '中国' ? 0 : 1;
      return aChina - bChina;
    });

    switch (sortBy) {
      case 'heat-desc':
        result.sort((a, b) => {
          const aChina = a.country === '中国' ? 0 : 1;
          const bChina = b.country === '中国' ? 0 : 1;
          if (aChina !== bChina) return aChina - bChina;
          return b.heatLevel - a.heatLevel;
        });
        break;
      case 'heat-asc':
        result.sort((a, b) => {
          const aChina = a.country === '中国' ? 0 : 1;
          const bChina = b.country === '中国' ? 0 : 1;
          if (aChina !== bChina) return aChina - bChina;
          return a.heatLevel - b.heatLevel;
        });
        break;
      case 'name-asc':
        result.sort((a, b) => {
          const aChina = a.country === '中国' ? 0 : 1;
          const bChina = b.country === '中国' ? 0 : 1;
          if (aChina !== bChina) return aChina - bChina;
          return a.name.localeCompare(b.name, 'zh-CN');
        });
        break;
      case 'name-desc':
        result.sort((a, b) => {
          const aChina = a.country === '中国' ? 0 : 1;
          const bChina = b.country === '中国' ? 0 : 1;
          if (aChina !== bChina) return aChina - bChina;
          return b.name.localeCompare(a.name, 'zh-CN');
        });
        break;
    }

    return result;
  }, [searchKeyword, selectedTag, selectedHeatLevels, selectedHoliday, sortBy, effectiveCities]);

  const hotCities = useMemo(() =>
    filteredCities.filter(c => c.heatLevel >= 4),
    [filteredCities]
  );

  const coldCities = useMemo(() =>
    filteredCities.filter(c => c.heatLevel <= 2),
    [filteredCities]
  );

  // --- 事件处理 ---
  const handleCityClick = (city: AppCity) => {
    setSelectedCity(city);
    // 同时加载 API 最新城市详情
    loadCity(city.id).catch(() => {});
  };

  const handleSearch = (keyword: string) => {
    setSearchKeyword(keyword);
    setSelectedTag('');
  };

  const handleTagClick = (tag: string) => {
    setSelectedTag(tag);
    setSearchKeyword('');
  };

  const handleNavigate = (page: string) => {
    switch (page) {
      case 'home':
        navigateTo('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;
      case 'map':
        navigateTo('map');
        break;
      case 'search':
        navigateTo('home');
        setTimeout(() => {
          const searchInput = document.querySelector('input[type="text"]') as HTMLInputElement;
          searchInput?.focus();
        }, 100);
        break;
      case 'favorites':
        navigateTo('home');
        if (user) {
          loadFavorites().catch(() => {});
        } else {
          alert('请先登录后再使用收藏功能！');
        }
        break;
      case 'itinerary':
        navigateTo('itinerary');
        break;
      default:
        navigateTo(page);
    }
  };

  const handleCloseModal = () => {
    setSelectedCity(null);
  };

  // --- 渲染 ---
  return (
    <div className="min-h-screen bg-gray-50">
      {/* 全局加载指示器 */}
      {isLoading && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-emerald-500 text-white text-center py-2 text-sm anim-slide-down">
          🔄 正在加载城市数据...
        </div>
      )}

      {/* 错误提示 */}
      {citiesError && apiCities.length === 0 && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-red-500 text-white text-center py-2 text-sm anim-slide-down">
          ⚠️ API 服务暂不可用，使用本地数据
        </div>
      )}

      {/* 登录用户提示 */}
      {user && !authLoading && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-blue-500 text-white text-center py-2 text-sm anim-slide-down">
          👋 欢迎，{user.name}！
        </div>
      )}

      {/* Header */}
      <Header onNavigate={handleNavigate} />

      {/* Hero Section */}
      <Hero
        onSearch={handleSearch}
        onTagClick={handleTagClick}
        selectedTag={selectedTag}
      />

      {/* Main Content */}
      <main className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 transition-opacity duration-150 ${pageTransition ? 'opacity-0' : 'opacity-100'}`}>
        {/* 搜索结果提示 */}
        {(searchKeyword || selectedTag) && (
          <div className="mb-6 p-4 bg-emerald-50 rounded-lg border border-emerald-200 anim-slide-right">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-emerald-600 font-medium text-sm sm:text-base">
                  🔍 找到 {filteredCities.length} 个相关目的地
                </span>
                {selectedTag && (
                  <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded text-xs sm:text-sm">
                    {selectedTag}
                  </span>
                )}
                {searchKeyword && (
                  <span className="text-stone-500 text-xs sm:text-sm">
                    关键词: "{searchKeyword}"
                  </span>
                )}
              </div>
              <button
                onClick={() => {
                  setSearchKeyword('');
                  setSelectedTag('');
                }}
                className="text-stone-500 hover:text-stone-700 text-sm flex-shrink-0 touch-target"
              >
                清除筛选 ✕
              </button>
            </div>
          </div>
        )}

        {/* Filters Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
          {isLoading ? (
            <>
              <SkeletonFilter />
              <SkeletonFilter />
              <SkeletonFilter />
            </>
          ) : (
            <>
              <HolidaySelector
                selectedHoliday={selectedHoliday}
                onSelectHoliday={setSelectedHoliday}
              />
              <FilterPanel
                selectedHeatLevels={selectedHeatLevels}
                onHeatLevelChange={setSelectedHeatLevels}
                sortBy={sortBy}
                onSortChange={setSortBy}
              />
              <div className="bg-gradient-to-br from-green-500 to-green-700 rounded-lg shadow-md p-5 sm:p-6 text-white">
                <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">💡 旅行小贴士</h3>
                <ul className="space-y-2 sm:space-y-3 text-xs sm:text-sm">
                  <li className="flex items-start gap-2">
                    <span>✓</span>
                    <span>避开节假日高峰，选择冷门目的地</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>✓</span>
                    <span>提前规划行程，预订住宿和交通</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>✓</span>
                    <span>关注当地天气，准备合适的衣物</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>✓</span>
                    <span>尊重当地文化和习俗</span>
                  </li>
                </ul>
              </div>
            </>
          )}
        </div>

        {/* Map Section */}
        <div id="map-section" className="mb-6 sm:mb-8">
          {isLoading ? (
            <SkeletonMap />
          ) : (
            <ChinaMap
              onCityClick={handleCityClick}
              cities={filteredCities}
            />
          )}
        </div>

        {/* Rankings Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {isLoading ? (
            <>
              <SkeletonGrid count={5} />
              <SkeletonGrid count={5} />
            </>
          ) : (
            <>
              <CityRanking
                cities={showAllHot ? hotCities : hotCities.slice(0, 10)}
                onCitySelect={(cityId) => {
                  const city = effectiveCities.find(c => c.id === cityId);
                  if (city) handleCityClick(city);
                }}
                type="hot"
                showAll={showAllHot}
                onToggleShowAll={() => setShowAllHot(!showAllHot)}
              />
              <CityRanking
                cities={showAllCold ? coldCities : coldCities.slice(0, 10)}
                onCitySelect={(cityId) => {
                  const city = effectiveCities.find(c => c.id === cityId);
                  if (city) handleCityClick(city);
                }}
                type="cold"
                showAll={showAllCold}
                onToggleShowAll={() => setShowAllCold(!showAllCold)}
              />
            </>
          )}
        </div>
      </main>

      {/* Footer */}
      <Footer onNavigate={handleNavigate} />

      {/* City Detail Modal */}
      <CityDetailModal city={selectedCity} onClose={handleCloseModal} />
      
      {/* PWA Install Prompt */}
      {showInstallPrompt && (
        <PWAInstallPrompt onDismiss={() => setShowInstallPrompt(false)} />
      )}
    </div>
  );
}

export default App;
