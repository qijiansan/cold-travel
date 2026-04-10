import React from 'react';
import { cityData, heatLevelColors, heatLevelLabels } from '../data/cityData';

interface CityRankingProps {
  onCitySelect?: (cityId: string) => void;
  type?: 'hot' | 'cold';
}

const CityRanking: React.FC<CityRankingProps> = ({ onCitySelect, type = 'hot' }) => {
  const sortedCities = [...cityData].sort((a, b) => {
    if (type === 'hot') {
      return b.heatLevel - a.heatLevel;
    } else {
      return a.heatLevel - b.heatLevel;
    }
  }).slice(0, 10);

  const title = type === 'hot' ? '🔥 大众热门对比' : '💎 冷门秘境推荐';
  const subtitle = type === 'hot' 
    ? '避开这些人流密集地' 
    : '真正值得探索的小众目的地';
  const gradient = type === 'hot' 
    ? 'from-orange-500 to-red-500' 
    : 'from-emerald-500 to-teal-500';

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className={`inline-block px-4 py-2 rounded-lg bg-gradient-to-r ${gradient} text-white font-bold mb-4`}>
        {title}
      </div>
      <p className="text-stone-500 text-sm mb-6">{subtitle}</p>

      <div className="space-y-3">
        {sortedCities.map((city, index) => (
          <div
            key={city.id}
            onClick={() => onCitySelect?.(city.id)}
            className="flex items-center gap-4 p-3 rounded-xl hover:bg-stone-50 cursor-pointer transition-all duration-200 group"
          >
            {/* 排名 */}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
              index < 3 
                ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white' 
                : 'bg-stone-200 text-stone-600'
            }`}>
              {index + 1}
            </div>

            {/* 城市信息 */}
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h4 className="font-semibold text-stone-800 group-hover:text-emerald-600 transition-colors">
                  {city.name}
                </h4>
                <span className="text-xs text-stone-400">{city.province}</span>
              </div>
              <p className="text-xs text-stone-500 truncate">{city.description}</p>
            </div>

            {/* 热度标签 */}
            <div
              className="px-3 py-1.5 rounded-full text-xs font-bold text-white"
              style={{ backgroundColor: heatLevelColors[city.heatLevel] }}
            >
              {heatLevelLabels[city.heatLevel].split(' ')[1]}
            </div>
          </div>
        ))}
      </div>

      <button className="w-full mt-4 py-3 text-center text-emerald-600 font-medium hover:bg-emerald-50 rounded-xl transition-colors">
        查看全部 →
      </button>
    </div>
  );
};

export default CityRanking;
