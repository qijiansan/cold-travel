import React from 'react';
import { CityData, heatLevelColors, heatLevelLabels } from '../data/cityData';

interface CityDetailModalProps {
  city: CityData;
  onClose: () => void;
}

const CityDetailModal: React.FC<CityDetailModalProps> = ({ city, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[80vh] overflow-y-auto animate-scale-in">
        {/* 头部 */}
        <div 
          className="p-6 rounded-t-2xl"
          style={{ 
            background: `linear-gradient(135deg, ${heatLevelColors[city.heatLevel as 1 | 2 | 3 | 4 | 5]} 0%, ${heatLevelColors[city.heatLevel as 1 | 2 | 3 | 4 | 5]}dd 100%)` 
          }}
        >
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">{city.name}</h2>
              <p className="text-white/80">{city.province}</p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-white/20 rounded-full p-2 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="mt-4">
            <span 
              className="px-3 py-1 rounded-full text-sm font-medium text-white bg-white/20"
            >
              {heatLevelLabels[city.heatLevel as 1 | 2 | 3 | 4 | 5]}
            </span>
          </div>
        </div>

        {/* 内容 */}
        <div className="p-6">
          {/* 描述 */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-stone-800 mb-2">目的地简介</h3>
            <p className="text-stone-600">{city.description}</p>
          </div>

          {/* 详细信息 */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            {city.bestSeason && (
              <div className="bg-emerald-50 rounded-lg p-4">
                <div className="text-emerald-600 font-semibold mb-1">最佳季节</div>
                <div className="text-stone-800">{city.bestSeason}</div>
              </div>
            )}
            {city.avgCost && (
              <div className="bg-amber-50 rounded-lg p-4">
                <div className="text-amber-600 font-semibold mb-1">预估花费</div>
                <div className="text-stone-800">¥{city.avgCost}/人</div>
              </div>
            )}
          </div>

          {/* 标签 */}
          {city.tags && city.tags.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-stone-800 mb-2">特色标签</h3>
              <div className="flex flex-wrap gap-2">
                {city.tags.map((tag, i) => (
                  <span key={i} className="px-3 py-1 bg-stone-100 text-stone-700 rounded-full text-sm">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* 评判依据 */}
          {city.reason && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-stone-800 mb-2">评判依据</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-stone-400">酒店价格:</span>
                  <span className={`${
                    city.reason.hotelPrice === 'low' ? 'text-emerald-600' :
                    city.reason.hotelPrice === 'medium' ? 'text-amber-600' : 'text-red-600'
                  }`}>
                    {city.reason.hotelPrice === 'low' ? '低' : 
                     city.reason.hotelPrice === 'medium' ? '中' : '高'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-stone-400">机票价格:</span>
                  <span className={`${
                    city.reason.flightPrice === 'low' ? 'text-emerald-600' :
                    city.reason.flightPrice === 'medium' ? 'text-amber-600' : 'text-red-600'
                  }`}>
                    {city.reason.flightPrice === 'low' ? '低' : 
                     city.reason.flightPrice === 'medium' ? '中' : '高'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-stone-400">拥挤程度:</span>
                  <span className={`${
                    city.reason.crowdLevel === 'low' ? 'text-emerald-600' :
                    city.reason.crowdLevel === 'medium' ? 'text-amber-600' : 'text-red-600'
                  }`}>
                    {city.reason.crowdLevel === 'low' ? '低' : 
                     city.reason.crowdLevel === 'medium' ? '中' : '高'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-stone-400">交通便利:</span>
                  <span className={`${
                    city.reason.accessibility === 'easy' ? 'text-emerald-600' :
                    city.reason.accessibility === 'medium' ? 'text-amber-600' : 'text-red-600'
                  }`}>
                    {city.reason.accessibility === 'easy' ? '便利' : 
                     city.reason.accessibility === 'medium' ? '一般' : '困难'}
                  </span>
                </div>
              </div>
              
              {/* 评分 */}
              <div className="mt-3 grid grid-cols-3 gap-2">
                <div className="text-center">
                  <div className="text-stone-400 text-xs">风景</div>
                  <div className="text-lg font-bold text-emerald-600">{city.reason.sceneryScore}/10</div>
                </div>
                <div className="text-center">
                  <div className="text-stone-400 text-xs">文化</div>
                  <div className="text-lg font-bold text-purple-600">{city.reason.cultureScore}/10</div>
                </div>
                <div className="text-center">
                  <div className="text-stone-400 text-xs">美食</div>
                  <div className="text-lg font-bold text-amber-600">{city.reason.foodScore}/10</div>
                </div>
              </div>
            </div>
          )}

          {/* 操作按钮 */}
          <div className="flex gap-3">
            <button 
              className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-medium hover:shadow-lg transition-all"
              onClick={() => alert('收藏功能即将上线！')}
            >
              ❤️ 收藏
            </button>
            <button 
              className="flex-1 py-3 border-2 border-emerald-500 text-emerald-600 rounded-xl font-medium hover:bg-emerald-50 transition-all"
              onClick={() => alert('行程规划功能即将上线！')}
            >
              🗓️ 规划行程
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CityDetailModal;