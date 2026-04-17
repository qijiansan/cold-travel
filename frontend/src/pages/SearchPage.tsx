import React, { useState, useMemo, useEffect } from 'react';
import SEO from '../components/SEO';
import { CityData, cityData, heatLevelColors, heatLevelLabels } from '../data/cityData';

// 获取所有省份列表
const allProvinces = Array.from(new Set(cityData.map(c => c.province))).sort((a, b) => a.localeCompare(b, 'zh-CN'));

// 获取所有标签列表
const allTags = Array.from(new Set(cityData.flatMap(c => c.tags || []))).sort((a, b) => a.localeCompare(b, 'zh-CN'));

// 热门标签（快捷选择）
const hotTags = ['西藏秘境', '云南小众', '新疆古城', '贵州山水', '古镇古村'];

const SearchPage: React.FC<{ onNavigate?: (page: string) => void; onCityClick?: (city: CityData) => void }> = ({
  onNavigate,
  onCityClick,
}) => {
  // 搜索关键词
  const [keyword, setKeyword] = useState('');
  // 筛选条件
  const [selectedHeatLevels, setSelectedHeatLevels] = useState<number[]>([]);
  const [selectedProvince, setSelectedProvince] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [bestSeason, setBestSeason] = useState('');
  // 排序
  const [sortBy, setSortBy] = useState<string>('heat-desc');
  // 展开筛选面板（移动端）
  const [showFilters, setShowFilters] = useState(false);
  // 每页显示数量
  const [visibleCount, setVisibleCount] = useState(24);

  // 初始化：如果有 URL 参数则读取
  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.split('?')[1] || '');
    const kw = params.get('q');
    if (kw) setKeyword(kw);
    const tag = params.get('tag');
    if (tag) setSelectedTags([tag]);
    const province = params.get('province');
    if (province) setSelectedProvince(province);
    const heat = params.get('heat');
    if (heat) {
      const levels = heat.split(',').map(Number).filter(n => n >= 1 && n <= 5);
      if (levels.length > 0) setSelectedHeatLevels(levels);
    }
  }, []);

  // 筛选 + 排序
  const filteredCities = useMemo(() => {
    let result = [...cityData];

    // 关键词搜索
    if (keyword.trim()) {
      const kw = keyword.trim().toLowerCase();
      result = result.filter(city =>
        city.name.toLowerCase().includes(kw) ||
        city.province.toLowerCase().includes(kw) ||
        city.description.toLowerCase().includes(kw) ||
        city.tags?.some(tag => tag.toLowerCase().includes(kw))
      );
    }

    // 热度等级筛选
    if (selectedHeatLevels.length > 0) {
      result = result.filter(city => selectedHeatLevels.includes(city.heatLevel));
    }

    // 省份筛选
    if (selectedProvince) {
      result = result.filter(city => city.province === selectedProvince);
    }

    // 标签筛选（多选，AND 关系）
    if (selectedTags.length > 0) {
      result = result.filter(city => {
        const cityTags = city.tags || [];
        return selectedTags.some(t => cityTags.includes(t));
      });
    }

    // 价格区间筛选
    if (priceMin) {
      const min = Number(priceMin);
      result = result.filter(city => (city.avgCost ?? 0) >= min);
    }
    if (priceMax) {
      const max = Number(priceMax);
      result = result.filter(city => (city.avgCost ?? 0) <= max);
    }

    // 最佳季节筛选
    if (bestSeason) {
      const month = Number(bestSeason);
      result = result.filter(city => {
        if (!city.bestSeason) return false;
        const match = city.bestSeason.match(/(\d+)-(\d+)\s*月/);
        if (match) {
          const start = parseInt(match[1]);
          const end = parseInt(match[2]);
          return month >= start && month <= end;
        }
        return city.bestSeason.includes(`${month}月`);
      });
    }

    // 排序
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
      case 'cost-asc':
        result.sort((a, b) => (a.avgCost ?? Infinity) - (b.avgCost ?? Infinity));
        break;
      case 'cost-desc':
        result.sort((a, b) => (b.avgCost ?? 0) - (a.avgCost ?? 0));
        break;
      case 'scenery-desc':
        result.sort((a, b) => (b.reason?.sceneryScore ?? 0) - (a.reason?.sceneryScore ?? 0));
        break;
      case 'culture-desc':
        result.sort((a, b) => (b.reason?.cultureScore ?? 0) - (a.reason?.cultureScore ?? 0));
        break;
      case 'food-desc':
        result.sort((a, b) => (b.reason?.foodScore ?? 0) - (a.reason?.foodScore ?? 0));
        break;
    }

    return result;
  }, [keyword, selectedHeatLevels, selectedProvince, selectedTags, priceMin, priceMax, bestSeason, sortBy]);

  // 显示的 cities
  const displayCities = filteredCities.slice(0, visibleCount);

  const navigateTo = (page: string) => {
    if (onNavigate) {
      onNavigate(page);
    } else {
      window.location.hash = page;
    }
  };

  const openCityDetail = (city: CityData) => {
    if (onCityClick) {
      onCityClick(city);
    } else {
      window.location.hash = `detail/${city.id}`;
    }
  };

  const clearAllFilters = () => {
    setKeyword('');
    setSelectedHeatLevels([]);
    setSelectedProvince('');
    setSelectedTags([]);
    setPriceMin('');
    setPriceMax('');
    setBestSeason('');
    setSortBy('heat-desc');
  };

  const hasActiveFilters = keyword || selectedHeatLevels.length > 0 || selectedProvince || selectedTags.length > 0 || priceMin || priceMax || bestSeason;

  const toggleHeatLevel = (level: number) => {
    setSelectedHeatLevels(prev =>
      prev.includes(level) ? prev.filter(l => l !== level) : [...prev, level]
    );
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const monthOptions = [
    { value: '1', label: '1月' }, { value: '2', label: '2月' }, { value: '3', label: '3月' },
    { value: '4', label: '4月' }, { value: '5', label: '5月' }, { value: '6', label: '6月' },
    { value: '7', label: '7月' }, { value: '8', label: '8月' }, { value: '9', label: '9月' },
    { value: '10', label: '10月' }, { value: '11', label: '11月' }, { value: '12', label: '12月' },
  ];

  return (
    <>
      <SEO
        title="搜索目的地"
        description="搜索中国各地小众旅行目的地，按省份、热度、标签、价格等多维度筛选，找到最适合你的冷门旅行地"
        keywords="旅行搜索，目的地筛选，小众景点，冷门旅行地，旅行攻略"
        canonical="https://travel.3tree.top/#/search"
      />
      
      <div className="min-h-screen bg-stone-50">
      {/* 顶部搜索栏 */}
      <div className="sticky top-14 sm:top-16 z-40 bg-white border-b border-stone-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center gap-3">
            {/* 返回按钮 */}
            <button
              onClick={() => navigateTo('home')}
              className="p-2 rounded-lg text-stone-500 hover:text-emerald-600 hover:bg-emerald-50 transition-all touch-target flex-shrink-0"
              aria-label="返回首页"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            {/* 搜索框 */}
            <div className="flex-1 relative">
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="搜索目的地、省份、标签..."
                className="w-full px-4 py-2.5 pl-10 rounded-xl bg-stone-100 text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all text-sm"
              />
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            {/* 筛选切换按钮（移动端） */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`lg:hidden p-2.5 rounded-xl transition-all touch-target flex-shrink-0 ${
                hasActiveFilters
                  ? 'bg-emerald-500 text-white'
                  : 'bg-stone-100 text-stone-500 hover:bg-emerald-50 hover:text-emerald-600'
              }`}
              aria-label="筛选"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
            </button>
          </div>

          {/* 活跃筛选标签 */}
          {hasActiveFilters && (
            <div className="flex items-center gap-2 mt-3 flex-wrap">
              {keyword && (
                <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded text-xs font-medium">
                  "{keyword}" <button onClick={() => setKeyword('')} className="ml-1 hover:text-emerald-900">✕</button>
                </span>
              )}
              {selectedHeatLevels.map(level => (
                <span key={level} className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded text-xs font-medium">
                  {heatLevelLabels[level as 1|2|3|4|5]} <button onClick={() => toggleHeatLevel(level)} className="ml-1 hover:text-emerald-900">✕</button>
                </span>
              ))}
              {selectedProvince && (
                <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded text-xs font-medium">
                  {selectedProvince} <button onClick={() => setSelectedProvince('')} className="ml-1 hover:text-emerald-900">✕</button>
                </span>
              )}
              {selectedTags.map(tag => (
                <span key={tag} className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded text-xs font-medium">
                  {tag} <button onClick={() => toggleTag(tag)} className="ml-1 hover:text-emerald-900">✕</button>
                </span>
              ))}
              {(priceMin || priceMax) && (
                <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded text-xs font-medium">
                  ¥{priceMin || '0'} - ¥{priceMax || '∞'} <button onClick={() => { setPriceMin(''); setPriceMax(''); }} className="ml-1 hover:text-emerald-900">✕</button>
                </span>
              )}
              <button onClick={clearAllFilters} className="px-2 py-1 text-stone-400 hover:text-red-500 text-xs">
                清除全部
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        <div className="flex gap-4 sm:gap-6">
          {/* 左侧筛选面板（桌面端固定显示，移动端可切换） */}
          <aside className={`w-full lg:w-72 flex-shrink-0 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-4 sm:p-5 space-y-5 sticky top-36">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-stone-800">🔍 高级筛选</h3>
                {hasActiveFilters && (
                  <button onClick={clearAllFilters} className="text-xs text-emerald-600 hover:text-emerald-700">
                    重置
                  </button>
                )}
              </div>

              {/* 热度等级 */}
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">热度等级</label>
                <div className="flex flex-wrap gap-2">
                  {([1, 2, 3, 4, 5] as const).map(level => (
                    <button
                      key={level}
                      onClick={() => toggleHeatLevel(level)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all touch-target ${
                        selectedHeatLevels.includes(level)
                          ? 'text-white shadow-sm'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                      style={selectedHeatLevels.includes(level) ? { backgroundColor: heatLevelColors[level] } : {}}
                    >
                      {level} {heatLevelLabels[level].split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>

              {/* 省份 */}
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">省份</label>
                <select
                  value={selectedProvince}
                  onChange={(e) => setSelectedProvince(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-stone-100 text-sm text-stone-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">全部省份</option>
                  {allProvinces.map(province => (
                    <option key={province} value={province}>{province}</option>
                  ))}
                </select>
              </div>

              {/* 特色标签 */}
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">特色标签</label>
                <div className="flex flex-wrap gap-1.5">
                  {hotTags.map(tag => (
                    <button
                      key={tag}
                      onClick={() => toggleTag(tag)}
                      className={`px-2.5 py-1 rounded-full text-xs transition-all touch-target ${
                        selectedTags.includes(tag)
                          ? 'bg-emerald-500 text-white'
                          : 'bg-stone-100 text-stone-600 hover:bg-emerald-50 hover:text-emerald-600'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
                {/* 更多标签 */}
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {allTags.filter(t => !hotTags.includes(t)).slice(0, 12).map(tag => (
                    <button
                      key={tag}
                      onClick={() => toggleTag(tag)}
                      className={`px-2 py-0.5 rounded text-xs transition-all touch-target ${
                        selectedTags.includes(tag)
                          ? 'bg-emerald-500 text-white'
                          : 'bg-stone-50 text-stone-500 hover:bg-emerald-50 hover:text-emerald-600'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                  {allTags.filter(t => !hotTags.includes(t)).length > 12 && (
                    <span className="px-2 py-0.5 text-xs text-stone-400">+{allTags.filter(t => !hotTags.includes(t)).length - 12}</span>
                  )}
                </div>
              </div>

              {/* 价格区间 */}
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">人均预算 (¥)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={priceMin}
                    onChange={(e) => setPriceMin(e.target.value)}
                    placeholder="最低"
                    className="w-full px-3 py-2 rounded-lg bg-stone-100 text-sm text-stone-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <span className="text-stone-400 text-sm">-</span>
                  <input
                    type="number"
                    value={priceMax}
                    onChange={(e) => setPriceMax(e.target.value)}
                    placeholder="最高"
                    className="w-full px-3 py-2 rounded-lg bg-stone-100 text-sm text-stone-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* 最佳出行月份 */}
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">出行月份</label>
                <select
                  value={bestSeason}
                  onChange={(e) => setBestSeason(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-stone-100 text-sm text-stone-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">不限</option>
                  {monthOptions.map(m => (
                    <option key={m.value} value={m.value}>{m.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </aside>

          {/* 右侧结果区 */}
          <div className="flex-1 min-w-0">
            {/* 排序 + 结果统计 */}
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-stone-500">
                找到 <span className="font-semibold text-emerald-600">{filteredCities.length}</span> 个目的地
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-white border border-stone-200 text-sm text-stone-600 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="heat-desc">🔥 热度降序</option>
                <option value="heat-asc">🧊 冷门优先</option>
                <option value="cost-asc">💰 价格从低到高</option>
                <option value="cost-desc">💸 价格从高到低</option>
                <option value="name-asc">🔤 名称 A-Z</option>
                <option value="scenery-desc">🏔️ 风景评分</option>
                <option value="culture-desc">🏛️ 文化评分</option>
                <option value="food-desc">🍜 美食评分</option>
              </select>
            </div>

            {/* 结果列表 */}
            {filteredCities.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-lg font-semibold text-stone-700 mb-2">没有找到匹配的目的地</h3>
                <p className="text-stone-500 text-sm mb-4">试试调整筛选条件或搜索关键词</p>
                <button
                  onClick={clearAllFilters}
                  className="px-4 py-2 bg-emerald-500 text-white rounded-lg text-sm font-medium hover:bg-emerald-600 transition-colors"
                >
                  清除所有筛选
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
                  {displayCities.map(city => {
                    const heatColor = heatLevelColors[city.heatLevel as 1|2|3|4|5];
                    const heatLabel = heatLevelLabels[city.heatLevel as 1|2|3|4|5];
                    return (
                      <div
                        key={city.id}
                        onClick={() => openCityDetail(city)}
                        className="bg-white rounded-xl border border-stone-200 overflow-hidden hover:shadow-lg hover:border-emerald-200 transition-all duration-200 cursor-pointer group"
                      >
                        {/* 头部彩色条 */}
                        <div className="h-1.5" style={{ backgroundColor: heatColor }} />
                        <div className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div className="min-w-0 flex-1">
                              <h3 className="font-semibold text-stone-800 group-hover:text-emerald-600 transition-colors truncate">
                                {city.name}
                              </h3>
                              <p className="text-xs text-stone-400">{city.province}</p>
                            </div>
                            <span
                              className="px-2 py-0.5 rounded text-xs font-medium text-white flex-shrink-0 ml-2"
                              style={{ backgroundColor: heatColor }}
                            >
                              {heatLabel.split(' ')[0]}
                            </span>
                          </div>

                          <p className="text-sm text-stone-500 line-clamp-2 mb-3">
                            {city.description}
                          </p>

                          {/* 标签 */}
                          {city.tags && city.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mb-3">
                              {city.tags.slice(0, 3).map((tag, i) => (
                                <span key={i} className="px-2 py-0.5 bg-stone-100 text-stone-500 rounded text-xs">
                                  {tag}
                                </span>
                              ))}
                              {city.tags.length > 3 && (
                                <span className="px-2 py-0.5 text-stone-400 text-xs">+{city.tags.length - 3}</span>
                              )}
                            </div>
                          )}

                          {/* 底部信息 */}
                          <div className="flex items-center justify-between text-xs text-stone-400">
                            {city.avgCost && (
                              <span className="text-amber-600 font-medium">¥{city.avgCost}/人</span>
                            )}
                            {city.bestSeason && (
                              <span>📅 {city.bestSeason}</span>
                            )}
                          </div>

                          {/* 评分（如果有） */}
                          {city.reason && (
                            <div className="mt-2 flex items-center gap-3 text-xs">
                              <span className="text-emerald-600">🏔️ {city.reason.sceneryScore}</span>
                              <span className="text-purple-600">🏛️ {city.reason.cultureScore}</span>
                              <span className="text-amber-600">🍜 {city.reason.foodScore}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* 加载更多 */}
                {visibleCount < filteredCities.length && (
                  <div className="text-center mt-6">
                    <button
                      onClick={() => setVisibleCount(prev => prev + 24)}
                      className="px-6 py-2.5 bg-white border border-stone-200 text-stone-600 rounded-xl font-medium hover:bg-emerald-50 hover:border-emerald-200 hover:text-emerald-600 transition-all"
                    >
                      加载更多 ({filteredCities.length - visibleCount} 个)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
    </>
  );
};

export default SearchPage;
