import React, { useState, useEffect, useMemo } from 'react';
import { CityData, cityData, heatLevelColors, heatLevelLabels } from '../data/cityData';
import { useFavoriteStore } from '../store/favoriteStore';
import { useCityStore } from '../store/cityStore';
import { checkFavorite } from '../api/favorite';

const DetailPage: React.FC<{ cityId?: string; onNavigate?: (page: string) => void }> = ({ cityId: propCityId, onNavigate }) => {
  const { addFavorite, removeFavorite, isFavorited, loadFavorites, favorites } = useFavoriteStore();
  const { loadCity, currentCity } = useCityStore();
  const [city, setCity] = useState<CityData | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [checkingFavorite, setCheckingFavorite] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [loading, setLoading] = useState(true);

  // 支持两种来源：App.tsx 传入的 prop，或从 hash 解析
  const hashCityId = useMemo(() => {
    const hash = window.location.hash;
    const match = hash.match(/#detail\/([^/?]+)/);
    return match ? match[1] : null;
  }, []);

  const resolvedCityId = propCityId || hashCityId;

  useEffect(() => {
    if (!resolvedCityId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setCity(null);

    // 先从本地数据查找
    const localCity = cityData.find(c => c.id === resolvedCityId);
    if (localCity) {
      setCity(localCity);
      setLoading(false);
    }

    // 同时尝试从 API 加载最新数据
    loadCity(resolvedCityId).catch(() => {});
  }, [resolvedCityId]);

  // 监听 API 加载的城市数据
  useEffect(() => {
    if (currentCity && currentCity.id === resolvedCityId) {
      setCity(prev => {
        if (!prev) return currentCity as unknown as CityData;
        // 合并 API 数据到本地数据
        return {
          ...prev,
          ...currentCity,
        } as CityData;
      });
    }
  }, [currentCity, resolvedCityId]);

  // 检查收藏状态
  useEffect(() => {
    if (city) {
      const checkStatus = async () => {
        setCheckingFavorite(true);
        try {
          const stored = isFavorited(city.id);
          if (stored) {
            setIsFavorite(true);
          } else {
            try {
              const favorited = await checkFavorite(city.id);
              setIsFavorite(favorited);
              if (favorited) {
                loadFavorites().catch(() => {});
              }
            } catch {
              setIsFavorite(false);
            }
          }
        } finally {
          setCheckingFavorite(false);
        }
      };
      checkStatus();
    }
  }, [city?.id]);

  const navigateTo = (page: string) => {
    if (onNavigate) {
      onNavigate(page);
    } else {
      window.location.hash = page;
    }
  };

  const handleGoBack = () => {
    // 尝试返回上一页，如果没有历史记录则回到首页
    const referrer = document.referrer;
    if (referrer && referrer.includes(window.location.origin)) {
      window.history.back();
    } else {
      navigateTo('search');
    }
  };

  const handleToggleFavorite = async () => {
    if (actionLoading || !city) return;

    setActionLoading(true);
    try {
      if (isFavorite) {
        const fav = favorites.find(f => f.cityId === city.id);
        if (fav) {
          await removeFavorite(fav.id);
        }
        setIsFavorite(false);
      } else {
        await addFavorite(city.id);
        setIsFavorite(true);
      }
      loadCity(city.id).catch(() => {});
    } catch (err) {
      console.error('收藏操作失败:', err);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-stone-500">加载中...</p>
        </div>
      </div>
    );
  }

  if (!city) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center max-w-md px-4">
          <div className="text-6xl mb-4">😕</div>
          <h1 className="text-2xl font-bold text-stone-700 mb-2">城市未找到</h1>
          <p className="text-stone-500 mb-6">抱歉，您访问的城市不存在或已被移除</p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={handleGoBack}
              className="px-6 py-2.5 bg-stone-200 text-stone-700 rounded-xl font-medium hover:bg-stone-300 transition-colors"
            >
              返回
            </button>
            <button
              onClick={() => navigateTo('search')}
              className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-medium hover:shadow-lg transition-all"
            >
              浏览更多
            </button>
          </div>
        </div>
      </div>
    );
  }

  const heatColor = heatLevelColors[city.heatLevel as 1 | 2 | 3 | 4 | 5];
  const heatLabel = heatLevelLabels[city.heatLevel as 1 | 2 | 3 | 4 | 5];

  return (
    <div className="min-h-screen bg-stone-50">
      {/* 顶部导航栏 */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-stone-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16">
            <button
              onClick={handleGoBack}
              className="flex items-center gap-2 text-stone-600 hover:text-emerald-600 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="text-sm font-medium hidden sm:inline">返回</span>
            </button>
            <h1 className="text-lg font-bold text-stone-800">{city.name}</h1>
            <div className="w-16" /> {/* 占位保持居中 */}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* 头部卡片 */}
        <div
          className="rounded-2xl overflow-hidden mb-6 shadow-lg"
          style={{
            background: `linear-gradient(135deg, ${heatColor} 0%, ${heatColor}dd 100%)`,
          }}
        >
          <div className="p-6 sm:p-8 text-white">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold mb-1">{city.name}</h2>
                <p className="text-white/80 text-sm sm:text-base">{city.province}</p>
              </div>
              <span className="px-3 py-1.5 rounded-full text-sm font-medium bg-white/20 backdrop-blur-sm">
                {heatLabel}
              </span>
            </div>

            {/* 评分概览 */}
            {city.reason && (
              <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-white/20">
                <div className="text-center">
                  <div className="text-2xl font-bold">{city.reason.sceneryScore}</div>
                  <div className="text-xs text-white/70">🏔️ 风景</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{city.reason.cultureScore}</div>
                  <div className="text-xs text-white/70">🏛️ 文化</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{city.reason.foodScore}</div>
                  <div className="text-xs text-white/70">🍜 美食</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 主要内容 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 左侧主内容 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 目的地简介 */}
            <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-5 sm:p-6">
              <h3 className="text-lg font-semibold text-stone-800 mb-3 flex items-center gap-2">
                <span>📖</span> 目的地简介
              </h3>
              <p className="text-stone-600 leading-relaxed">{city.description}</p>
            </div>

            {/* 特色标签 */}
            {city.tags && city.tags.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-5 sm:p-6">
                <h3 className="text-lg font-semibold text-stone-800 mb-3 flex items-center gap-2">
                  <span>🏷️</span> 特色标签
                </h3>
                <div className="flex flex-wrap gap-2">
                  {city.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="px-3 py-1.5 bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-700 rounded-full text-sm font-medium border border-emerald-100"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* 评判依据 */}
            {city.reason && (
              <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-5 sm:p-6">
                <h3 className="text-lg font-semibold text-stone-800 mb-4 flex items-center gap-2">
                  <span>📊</span> 评判依据
                </h3>

                {/* 数据网格 */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
                  <div className="bg-stone-50 rounded-lg p-3">
                    <div className="text-xs text-stone-400 mb-1">酒店价格</div>
                    <div className={`font-semibold ${
                      city.reason.hotelPrice === 'low' ? 'text-emerald-600' :
                      city.reason.hotelPrice === 'medium' ? 'text-amber-600' : 'text-red-600'
                    }`}>
                      {city.reason.hotelPrice === 'low' ? '💰 低' :
                       city.reason.hotelPrice === 'medium' ? '💵 中' : '💸 高'}
                    </div>
                  </div>
                  <div className="bg-stone-50 rounded-lg p-3">
                    <div className="text-xs text-stone-400 mb-1">拥挤程度</div>
                    <div className={`font-semibold ${
                      city.reason.crowdLevel === 'low' ? 'text-emerald-600' :
                      city.reason.crowdLevel === 'medium' ? 'text-amber-600' : 'text-red-600'
                    }`}>
                      {city.reason.crowdLevel === 'low' ? '👥 低' :
                       city.reason.crowdLevel === 'medium' ? '👥 中' : '👥 高'}
                    </div>
                  </div>
                  <div className="bg-stone-50 rounded-lg p-3">
                    <div className="text-xs text-stone-400 mb-1">交通便利</div>
                    <div className={`font-semibold ${
                      city.reason.accessibility === 'easy' ? 'text-emerald-600' :
                      city.reason.accessibility === 'medium' ? 'text-amber-600' : 'text-red-600'
                    }`}>
                      {city.reason.accessibility === 'easy' ? '✅ 便利' :
                       city.reason.accessibility === 'medium' ? '⚠️ 一般' : '❌ 困难'}
                    </div>
                  </div>
                </div>

                {/* 详细评分 */}
                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-stone-500">🏔️ 风景评分</span>
                      <span className="text-sm font-semibold text-emerald-600">{city.reason.sceneryScore}/10</span>
                    </div>
                    <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full transition-all duration-500"
                        style={{ width: `${city.reason.sceneryScore * 10}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-stone-500">🏛️ 文化评分</span>
                      <span className="text-sm font-semibold text-purple-600">{city.reason.cultureScore}/10</span>
                    </div>
                    <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-purple-400 to-purple-600 rounded-full transition-all duration-500"
                        style={{ width: `${city.reason.cultureScore * 10}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-stone-500">🍜 美食评分</span>
                      <span className="text-sm font-semibold text-amber-600">{city.reason.foodScore}/10</span>
                    </div>
                    <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-400 to-amber-600 rounded-full transition-all duration-500"
                        style={{ width: `${city.reason.foodScore * 10}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 右侧边栏 */}
          <div className="space-y-6">
            {/* 实用信息 */}
            <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-5">
              <h3 className="text-lg font-semibold text-stone-800 mb-4">📌 实用信息</h3>
              <div className="space-y-3">
                {city.bestSeason && (
                  <div className="flex items-start gap-3">
                    <span className="text-xl">📅</span>
                    <div>
                      <div className="text-xs text-stone-400">最佳季节</div>
                      <div className="text-sm font-medium text-stone-700">{city.bestSeason}</div>
                    </div>
                  </div>
                )}
                {city.avgCost && (
                  <div className="flex items-start gap-3">
                    <span className="text-xl">💰</span>
                    <div>
                      <div className="text-xs text-stone-400">预估花费</div>
                      <div className="text-sm font-medium text-amber-600">¥{city.avgCost}/人</div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 数据说明 */}
            <div className="bg-amber-50 rounded-xl border border-amber-200 p-4">
              <p className="text-xs text-amber-700 font-medium mb-1">
                💡 数据说明
              </p>
              <p className="text-xs text-amber-600">
                当前价格数据基于 2026 年五一假期，更多节假日数据持续积累中...
              </p>
            </div>

            {/* 操作按钮 */}
            <div className="space-y-3">
              <button
                onClick={handleToggleFavorite}
                disabled={checkingFavorite || actionLoading}
                className={`w-full py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 ${
                  isFavorite
                    ? 'bg-red-500 hover:bg-red-600 text-white'
                    : 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:shadow-lg'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {checkingFavorite || actionLoading ? (
                  <>
                    <span className="animate-spin">⏳</span> 处理中...
                  </>
                ) : isFavorite ? (
                  <>❤️ 已收藏</>
                ) : (
                  <>❤️ 收藏目的地</>
                )}
              </button>

              <button
                onClick={() => {
                  if (city && onNavigate) {
                    onNavigate(`itinerary-create?city=${city.id}`);
                  } else {
                    alert('行程规划功能开发中...');
                  }
                }}
                className="w-full py-3 border-2 border-emerald-500 text-emerald-600 rounded-xl font-medium hover:bg-emerald-50 transition-all"
              >
                🗓️ 规划行程
              </button>

              <button
                onClick={() => {
                  const shareUrl = window.location.href;
                  if (navigator.share) {
                    navigator.share({
                      title: `${city.name} - Cold Travel`,
                      text: city.description,
                      url: shareUrl,
                    }).catch(() => {});
                  } else {
                    navigator.clipboard.writeText(shareUrl);
                    alert('链接已复制到剪贴板！');
                  }
                }}
                className="w-full py-3 bg-stone-100 text-stone-600 rounded-xl font-medium hover:bg-stone-200 transition-all"
              >
                🔗 分享目的地
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DetailPage;
