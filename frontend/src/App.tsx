import { useState, useMemo } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import DepartureSelector from './components/DepartureSelector';
import HolidaySelector from './components/HolidaySelector';
import ChinaMap from './components/ChinaMap';
import CityRanking from './components/CityRanking';
import FilterPanel from './components/FilterPanel';
import Footer from './components/Footer';
import CityDetailModal from './components/CityDetailModal';
import { CityData, cityData } from './data/cityData';

// App component - Cold Travel Platform v2.0
function App() {
  // 状态管理
  const [selectedDeparture, setSelectedDeparture] = useState<string>('');
  const [selectedHoliday, setSelectedHoliday] = useState<string>('');
  const [selectedHeatLevels, setSelectedHeatLevels] = useState<number[]>([1, 2, 3, 4, 5]);
  const [sortBy, setSortBy] = useState<string>('heat-desc');
  const [searchKeyword, setSearchKeyword] = useState<string>('');
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [selectedCity, setSelectedCity] = useState<CityData | null>(null);
  const [showAllHot, setShowAllHot] = useState<boolean>(false);
  const [showAllCold, setShowAllCold] = useState<boolean>(false);

  // 解析出行时间对应的月份
  const getHolidayMonths = (holiday: string): number[] => {
    switch (holiday) {
      case '🧧 春节 (1-2 月)': return [1, 2];
      case '🌸 清明 (4 月)': return [4];
      case '💼 五一 (5 月)': return [5];
      case '🐲 端午 (6 月)': return [6];
      case '☀️ 暑假 (7-8 月)': return [7, 8];
      case '🥮 中秋 (9 月)': return [9];
      case '🇨🇳 国庆 (10 月)': return [10];
      case '❄️ 寒假 (1-2 月)': return [1, 2];
      default: return [];
    }
  };

  // 解析最佳季节对应的月份
  const getBestSeasonMonths = (season: string): number[] => {
    if (!season) return [];
    const months: number[] = [];
    // 匹配 "5-9 月" 或 "3-4 月" 格式
    const match = season.match(/(\d+)-(\d+)\s*月/);
    if (match) {
      const start = parseInt(match[1]);
      const end = parseInt(match[2]);
      for (let i = start; i <= end; i++) {
        months.push(i);
      }
    } else {
      // 匹配单个月份
      season.split(/[,\s月]/).forEach(s => {
        const num = parseInt(s);
        if (num >= 1 && num <= 12) months.push(num);
      });
    }
    return months;
  };

  // 标签关键词映射
  const tagKeywords: Record<string, string[]> = {
    '西藏秘境': ['西藏', '阿里', '那曲', '林芝', '拉萨'],
    '云南小众': ['云南', '腾冲', '香格里拉', '大理', '丽江'],
    '新疆古城': ['新疆', '喀什', '伊犁', '阿勒泰'],
    '贵州山水': ['贵州', '肇兴', '镇远', '荔波', '西江'],
    '古镇古村': ['古镇', '古村', '平遥', '凤凰', '宏村', '婺源'],
  };

  // 筛选后的城市数据
  const filteredCities = useMemo(() => {
    let result = [...cityData];

    // 1. 关键词搜索
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.trim().toLowerCase();
      result = result.filter(city => 
        city.name.toLowerCase().includes(keyword) ||
        city.province.toLowerCase().includes(keyword) ||
        city.description.toLowerCase().includes(keyword) ||
        city.tags?.some(tag => tag.toLowerCase().includes(keyword))
      );
    }

    // 2. 标签筛选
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

    // 3. 热度等级筛选
    if (selectedHeatLevels.length > 0) {
      result = result.filter(city => selectedHeatLevels.includes(city.heatLevel));
    }

    // 4. 出行时间筛选（匹配最佳季节）
    if (selectedHoliday) {
      const holidayMonths = getHolidayMonths(selectedHoliday);
      if (holidayMonths.length > 0) {
        result = result.filter(city => {
          const bestMonths = getBestSeasonMonths(city.bestSeason || '');
          return bestMonths.some(m => holidayMonths.includes(m));
        });
      }
    }

    // 5. 排序
    switch (sortBy) {
      case 'heat-desc':
        result.sort((a, b) => b.heatLevel - a.heatLevel);
        break;
      case 'heat-asc':
        result.sort((a, b) => a.heatLevel - b.heatLevel);
        break;
      case 'name-asc':
        result.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
        break;
      case 'name-desc':
        result.sort((a, b) => b.name.localeCompare(a.name, 'zh-CN'));
        break;
    }

    return result;
  }, [searchKeyword, selectedTag, selectedHeatLevels, selectedHoliday, sortBy]);

  // 热门城市（热度4-5）
  const hotCities = useMemo(() => 
    filteredCities.filter(c => c.heatLevel >= 4), 
    [filteredCities]
  );

  // 冷门城市（热度1-2）
  const coldCities = useMemo(() => 
    filteredCities.filter(c => c.heatLevel <= 2), 
    [filteredCities]
  );

  // 处理城市点击
  const handleCityClick = (city: CityData) => {
    setSelectedCity(city);
  };

  // 处理搜索
  const handleSearch = (keyword: string) => {
    setSearchKeyword(keyword);
    setSelectedTag(''); // 清除标签筛选
  };

  // 处理标签点击
  const handleTagClick = (tag: string) => {
    setSelectedTag(tag);
    setSearchKeyword(''); // 清除关键词搜索
  };

  // 处理导航（滚动到对应区域）
  const handleNavigate = (page: string) => {
    switch (page) {
      case 'home':
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;
      case 'map':
        document.getElementById('map-section')?.scrollIntoView({ behavior: 'smooth' });
        break;
      case 'search':
        const searchInput = document.querySelector('input[type="text"]') as HTMLInputElement;
        searchInput?.focus();
        break;
      case 'favorites':
        // TODO: 实现收藏功能
        alert('收藏功能即将上线！');
        break;
      default:
        console.log('Navigate to:', page);
    }
  };

  // 关闭详情弹窗
  const handleCloseModal = () => {
    setSelectedCity(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <Header onNavigate={handleNavigate} />

      {/* Hero Section */}
      <Hero 
        onSearch={handleSearch} 
        onTagClick={handleTagClick}
        selectedTag={selectedTag}
      />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 搜索结果提示 */}
        {(searchKeyword || selectedTag) && (
          <div className="mb-6 p-4 bg-emerald-50 rounded-lg border border-emerald-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-emerald-600 font-medium">
                  🔍 找到{filteredCities.length} 个相关目的地
                </span>
                {selectedTag && (
                  <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded text-sm">
                    {selectedTag}
                  </span>
                )}
                {searchKeyword && (
                  <span className="text-stone-500 text-sm">
                    关键词: "{searchKeyword}"
                  </span>
                )}
              </div>
              <button
                onClick={() => {
                  setSearchKeyword('');
                  setSelectedTag('');
                }}
                className="text-stone-500 hover:text-stone-700 text-sm"
              >
                清除筛选 ✕
              </button>
            </div>
          </div>
        )}

        {/* Filters Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <DepartureSelector
            selectedDeparture={selectedDeparture}
            onSelectDeparture={setSelectedDeparture}
          />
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
          <div className="bg-gradient-to-br from-green-500 to-green-700 rounded-lg shadow-md p-6 text-white">
            <h3 className="text-lg font-semibold mb-4">💡 旅行小贴士</h3>
            <ul className="space-y-3 text-sm">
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
        </div>

        {/* Map Section */}
        <div id="map-section" className="mb-8">
          <ChinaMap
            onCityClick={handleCityClick}
            cities={filteredCities}
          />
        </div>

        {/* Rankings Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CityRanking
            cities={showAllHot ? hotCities : hotCities.slice(0, 10)}
            onCitySelect={(cityId) => {
              const city = cityData.find(c => c.id === cityId);
              if (city) handleCityClick(city);
            }}
            type="hot"
            showAll={showAllHot}
            onToggleShowAll={() => setShowAllHot(!showAllHot)}
          />
          <CityRanking
            cities={showAllCold ? coldCities : coldCities.slice(0, 10)}
            onCitySelect={(cityId) => {
              const city = cityData.find(c => c.id === cityId);
              if (city) handleCityClick(city);
            }}
            type="cold"
            showAll={showAllCold}
            onToggleShowAll={() => setShowAllCold(!showAllCold)}
          />
        </div>
      </main>

      {/* Footer */}
      <Footer onNavigate={handleNavigate} />

      {/* City Detail Modal */}
      {selectedCity && (
        <CityDetailModal city={selectedCity} onClose={handleCloseModal} />
      )}
    </div>
  );
}

export default App;