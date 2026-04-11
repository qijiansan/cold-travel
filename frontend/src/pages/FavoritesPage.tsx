import { useEffect, useState } from 'react';
import { useFavoriteStore } from '../store/favoriteStore';
import { useCityStore } from '../store/cityStore';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { heatLevelColors, heatLevelLabels } from '../data/cityData';

interface FavoritesPageProps {
  onNavigate: (page: string) => void;
}

export default function FavoritesPage({ onNavigate }: FavoritesPageProps) {
  const { favorites, loading, error, loadFavorites, removeFavorite } = useFavoriteStore();
  const { cities: apiCities, loadCity } = useCityStore();
  const [isRemoving, setIsRemoving] = useState<string | null>(null);

  useEffect(() => {
    loadFavorites();
  }, []);

  // 获取收藏的城市详情
  const favoriteCities = favorites.map((fav) => {
    const city = apiCities.find((c) => c.id === fav.cityId);
    return city ? { ...city, favoriteId: fav.id } : null;
  }).filter(Boolean);

  const handleRemoveFavorite = async (favoriteId: string, cityId: string) => {
    if (isRemoving) return;
    
    if (!confirm('确定要取消收藏这个城市吗？')) return;
    
    setIsRemoving(favoriteId);
    try {
      await removeFavorite(favoriteId);
      // 重新加载城市详情以更新收藏状态
      loadCity(cityId).catch(() => {});
    } catch (err) {
      console.error('取消收藏失败:', err);
    } finally {
      setIsRemoving(null);
    }
  };

  const handleCityClick = (cityId: string) => {
    // 可以在这里打开城市详情弹窗
    console.log('点击城市:', cityId);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onNavigate={onNavigate} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 页面标题 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-stone-800 mb-2">我的收藏</h1>
          <p className="text-stone-500">
            {favoriteCities.length > 0 
              ? `已收藏 ${favoriteCities.length} 个目的地`
              : '还没有收藏任何城市，去发现一些冷门宝藏地吧！'}
          </p>
        </div>

        {/* 加载状态 */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
          </div>
        )}

        {/* 错误提示 */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {/* 收藏列表 */}
        {!loading && favoriteCities.length === 0 && (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">📍</div>
            <h3 className="text-xl font-semibold text-stone-700 mb-2">暂无收藏</h3>
            <p className="text-stone-500 mb-6">
              浏览城市列表，点击收藏按钮添加你感兴趣的目的地
            </p>
            <button
              onClick={() => onNavigate('home')}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl transition-colors"
            >
              去探索城市
            </button>
          </div>
        )}

        {/* 收藏城市网格 */}
        {!loading && favoriteCities.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favoriteCities.map((city) => {
              if (!city) return null;
              const heatColor = heatLevelColors[city.heatLevel as 1 | 2 | 3 | 4 | 5];
              const heatLabel = heatLevelLabels[city.heatLevel as 1 | 2 | 3 | 4 | 5];

              return (
                <div
                  key={city.id}
                  className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-lg transition-shadow"
                >
                  {/* 卡片头部 */}
                  <div
                    className="h-32 relative"
                    style={{
                      background: `linear-gradient(135deg, ${heatColor} 0%, ${heatColor}dd 100%)`
                    }}
                  >
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center text-white">
                        <h3 className="text-2xl font-bold">{city.name}</h3>
                        <p className="text-white/80 text-sm">{city.province}</p>
                      </div>
                    </div>
                    <span className="absolute top-3 right-3 px-2 py-1 bg-white/20 backdrop-blur-sm rounded-full text-xs font-medium text-white">
                      {heatLabel}
                    </span>
                  </div>

                  {/* 卡片内容 */}
                  <div className="p-4">
                    <p className="text-stone-600 text-sm mb-3 line-clamp-2">
                      {city.description}
                    </p>

                    {/* 标签 */}
                    {city.tags && city.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-4">
                        {city.tags.slice(0, 3).map((tag, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 bg-stone-100 text-stone-600 rounded text-xs"
                          >
                            {tag}
                          </span>
                        ))}
                        {city.tags.length > 3 && (
                          <span className="px-2 py-0.5 text-stone-400 text-xs">
                            +{city.tags.length - 3}
                          </span>
                        )}
                      </div>
                    )}

                    {/* 最佳季节和花费 */}
                    <div className="flex items-center justify-between text-xs text-stone-500 mb-4">
                      {city.bestSeason && (
                        <span>📅 {city.bestSeason}</span>
                      )}
                      {city.avgCost && (
                        <span>💰 ¥{city.avgCost}/人</span>
                      )}
                    </div>

                    {/* 操作按钮 */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleCityClick(city.id)}
                        className="flex-1 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-lg text-sm font-medium transition-colors"
                      >
                        查看详情
                      </button>
                      <button
                        onClick={() => handleRemoveFavorite(city.favoriteId!, city.id)}
                        disabled={isRemoving === city.favoriteId}
                        className="px-4 py-2 border border-red-200 hover:bg-red-50 text-red-600 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                      >
                        {isRemoving === city.favoriteId ? (
                          <span className="animate-spin">⏳</span>
                        ) : (
                          '取消'
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer onNavigate={onNavigate} />
    </div>
  );
}
