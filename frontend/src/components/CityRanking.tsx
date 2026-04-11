import React from 'react';
import { CityData, heatLevelColors, heatLevelLabels } from '../data/cityData';
import AnimatedCard from './AnimatedCard';

interface CityRankingProps {
  cities: CityData[];
  onCitySelect?: (cityId: string) => void;
  type?: 'hot' | 'cold';
  showAll?: boolean;
  onToggleShowAll?: () => void;
}

const CityRanking: React.FC<CityRankingProps> = ({ 
  cities, 
  onCitySelect, 
  type = 'hot',
  showAll = false,
  onToggleShowAll
}) => {
  const title = type === 'hot' ? '🔥 大众热门对比' : '💎 冷门秘境推荐';
  const subtitle = type === 'hot' 
    ? '避开这些人流密集地' 
    : '真正值得探索的小众目的地';
  const gradient = type === 'hot' 
    ? 'from-orange-500 to-red-500' 
    : 'from-emerald-500 to-teal-500';

  if (cities.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className={`inline-block px-4 py-2 rounded-lg bg-gradient-to-r ${gradient} text-white font-bold mb-4`}>
          {title}
        </div>
        <p className="text-stone-500 text-sm mb-6">{subtitle}</p>
        <div className="text-center py-8 text-stone-400">
          <p>暂无符合条件的城市</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6">
      <div className={`inline-block px-4 py-2 rounded-lg bg-gradient-to-r ${gradient} text-white font-bold mb-4`}>
        {title}
      </div>
      <p className="text-stone-500 text-sm mb-4 sm:mb-6">{subtitle}</p>

      <div className="space-y-2 sm:space-y-3">
        {cities.map((city, index) => (
          <AnimatedCard
            key={city.id}
            onClick={() => onCitySelect?.(city.id)}
            className="!rounded-xl"
            staggerDelay={Math.min(index, 10) * 50}
            interactive={true}
          >
            <div className="flex items-center gap-3 sm:gap-4 p-2.5 sm:p-3 cursor-pointer">
              {/* 排名 */}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${
                index < 3 
                  ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white' 
                  : 'bg-stone-200 text-stone-600'
              }`}>
                {index + 1}
              </div>

              {/* 城市信息 */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="font-semibold text-stone-800 group-hover:text-emerald-600 transition-colors truncate">
                    {city.name}
                  </h4>
                  <span className="text-xs text-stone-400 flex-shrink-0">{city.province}</span>
                </div>
                <p className="text-xs sm:text-sm text-stone-500 truncate">{city.description}</p>
                {/* 最佳季节和预估花费 */}
                <div className="flex gap-2 mt-1 text-xs text-stone-400">
                  {city.bestSeason && (
                    <span>最佳: {city.bestSeason}</span>
                  )}
                  {city.avgCost && (
                    <span>¥{city.avgCost}/人</span>
                  )}
                </div>
              </div>

              {/* 热度标签 */}
              <div
                className="px-2.5 py-1.5 rounded-full text-xs font-bold text-white flex-shrink-0"
                style={{ backgroundColor: heatLevelColors[city.heatLevel] }}
              >
                {heatLevelLabels[city.heatLevel].split(' ')[1]}
              </div>
            </div>
          </AnimatedCard>
        ))}
      </div>

      <button 
        onClick={onToggleShowAll}
        className="w-full mt-4 py-3 text-center text-emerald-600 font-medium hover:bg-emerald-50 rounded-xl transition-colors touch-target"
      >
        {showAll ? '收起列表' : `查看全部 (${cities.length})`}
      </button>
    </div>
  );
};

export default CityRanking;
