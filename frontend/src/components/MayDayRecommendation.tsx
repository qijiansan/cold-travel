import React, { useEffect, useMemo } from 'react';
import { useMayDayStore } from '../store/maydayStore';
import type { MayDayCity } from '../api/mayday';

interface MayDayRecommendationProps {
  onCityClick?: (city: MayDayCity) => void;
}

const MayDayRecommendation: React.FC<MayDayRecommendationProps> = ({
  onCityClick,
}) => {
  const { cities, loading, error, loadRecommendations } = useMayDayStore();

  useEffect(() => {
    if (cities.length === 0) {
      loadRecommendations();
    }
  }, []);

  // 按推荐等级分组
  const groupedCities = useMemo(() => {
    const groups: Record<number, MayDayCity[]> = { 5: [], 4: [], 3: [], 2: [], 1: [] };
    cities.forEach(city => {
      const level = Math.min(5, Math.max(1, city.recommend_level));
      groups[level].push(city);
    });
    // 每组按冷门分数排序
    Object.keys(groups).forEach(level => {
      groups[Number(level)].sort((a, b) => b.cold_score - a.cold_score);
    });
    return groups;
  }, [cities]);

  const levelNames: Record<number, string> = {
    5: '🌟 超值推荐',
    4: '✅ 值得考虑',
    3: '⚠️ 谨慎选择',
    2: '🔥 较热门',
    1: '🚫 避开高峰',
  };

  const levelColors: Record<number, string> = {
    5: 'from-emerald-500 to-teal-500',
    4: 'from-blue-500 to-cyan-500',
    3: 'from-amber-500 to-orange-500',
    2: 'from-orange-500 to-red-500',
    1: 'from-red-500 to-rose-500',
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-32 bg-gray-100 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="text-center text-red-500">
          <p className="text-lg font-bold">⚠️ 加载失败</p>
          <p className="text-sm mt-2">{error}</p>
          <button
            onClick={() => loadRecommendations()}
            className="mt-4 px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
          >
            重新加载
          </button>
        </div>
      </div>
    );
  }

  if (cities.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
        <p className="text-gray-500">暂无数据</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* 数据说明 */}
      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-6 border border-emerald-200">
        <h3 className="text-lg font-bold text-emerald-800 mb-2">
          📊 2026 五一冷门城市推荐
        </h3>
        <p className="text-sm text-emerald-700 mb-3">
          基于 <span className="font-bold">68 个城市</span> 的真实价格数据分析，
          结合 <span className="font-bold">百度迁徙</span> 热度验证
        </p>
        <div className="flex flex-wrap gap-2 text-xs text-emerald-600">
          <span className="px-2 py-1 bg-white rounded">💰 价格对比</span>
          <span className="px-2 py-1 bg-white rounded">🔥 热度验证</span>
          <span className="px-2 py-1 bg-white rounded">✅ 百度迁徙</span>
        </div>
      </div>

      {/* 推荐等级展示 */}
      {[5, 4, 3].map(level => {
        const levelCities = groupedCities[level];
        if (levelCities.length === 0) return null;

        return (
          <div key={level} className="bg-white rounded-2xl shadow-lg overflow-hidden">
            {/* 等级标题 */}
            <div className={`bg-gradient-to-r ${levelColors[level]} px-6 py-4`}>
              <h4 className="text-white font-bold text-lg">
                {levelNames[level]}
              </h4>
              <p className="text-white/80 text-sm">
                {levelCities.length} 个城市
              </p>
            </div>

            {/* 城市列表 */}
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {levelCities.map(city => (
                  <div
                    key={city.id}
                    onClick={() => onCityClick?.(city)}
                    className="border border-gray-200 rounded-xl p-4 hover:shadow-lg hover:border-emerald-300 transition-all duration-200 cursor-pointer"
                  >
                    {/* 城市名称 */}
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-bold text-gray-800 text-lg">
                        {city.name_cn}
                      </h5>
                      <span className="text-xs text-gray-500">
                        {city.province}
                      </span>
                    </div>

                    {/* 冷门分数 */}
                    <div className="mb-3">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-gray-500">冷门指数</span>
                        <span className="font-bold text-emerald-600">
                          {city.cold_score}
                        </span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-400 to-teal-400 transition-all duration-300"
                          style={{ width: `${Math.min(100, city.cold_score)}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* 价格信息 */}
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-500">平时价格</span>
                        <span className="font-medium">¥{city.normal_price}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">五一价格</span>
                        <span className="font-medium">¥{city.holiday_price}</span>
                      </div>
                      <div className="flex justify-between items-center pt-2 border-t">
                        <span className="text-gray-500">价格涨幅</span>
                        <span
                          className={`font-bold ${
                            city.premium_rate < 0
                              ? 'text-emerald-500'
                              : city.premium_rate < 20
                              ? 'text-blue-500'
                              : 'text-red-500'
                          }`}
                        >
                          {city.premium_rate > 0 ? '+' : ''}
                          {city.premium_rate.toFixed(1)}%
                        </span>
                      </div>
                    </div>

                    {/* 推荐理由 */}
                    {city.recommend_reason && (
                      <div className="mt-3 pt-3 border-t border-gray-100">
                        <p className="text-xs text-gray-600">
                          💡 {city.recommend_reason}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })}

      {/* 数据统计 */}
      <div className="bg-gray-50 rounded-2xl p-6 text-center">
        <p className="text-sm text-gray-600">
          共分析 <span className="font-bold text-gray-800">{cities.length}</span> 个城市，
          其中 <span className="font-bold text-emerald-600">
            {groupedCities[5].length + groupedCities[4].length}
          </span> 个值得推荐
        </p>
        <p className="text-xs text-gray-500 mt-2">
          数据来源：百度迁徙验证 + 城市等级模型 | 更新时间：{new Date().toLocaleDateString('zh-CN')}
        </p>
      </div>
    </div>
  );
};

export default MayDayRecommendation;
