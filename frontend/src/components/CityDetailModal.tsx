import React from 'react';
import { CityData, heatLevelColors, heatLevelLabels } from '../data/cityData';
import Modal from './Modal';

interface CityDetailModalProps {
  city: CityData | null;
  onClose: () => void;
}

const CityDetailModal: React.FC<CityDetailModalProps> = ({ city, onClose }) => {
  if (!city) return null;

  const heatColor = heatLevelColors[city.heatLevel as 1 | 2 | 3 | 4 | 5];
  const heatLabel = heatLevelLabels[city.heatLevel as 1 | 2 | 3 | 4 | 5];

  return (
    <Modal isOpen={!!city} onClose={onClose} size="md">
      {/* 头部 */}
      <div 
        className="p-5 sm:p-6 rounded-t-2xl"
        style={{ 
          background: `linear-gradient(135deg, ${heatColor} 0%, ${heatColor}dd 100%)` 
        }}
      >
        <div className="flex items-start justify-between">
          <div className="min-w-0 flex-1">
            <h2 className="text-xl sm:text-2xl font-bold text-white truncate">{city.name}</h2>
            <p className="text-white/80 text-sm">{city.province}</p>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-white/20 rounded-full p-2 transition-colors flex-shrink-0 ml-3 touch-target"
            aria-label="关闭"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="mt-3 sm:mt-4">
          <span 
            className="px-3 py-1 rounded-full text-sm font-medium text-white bg-white/20"
          >
            {heatLabel}
          </span>
        </div>
      </div>

      {/* 内容 */}
      <div className="p-5 sm:p-6">
        {/* 描述 */}
        <div className="mb-5 sm:mb-6">
          <h3 className="text-base sm:text-lg font-semibold text-stone-800 mb-2">目的地简介</h3>
          <p className="text-stone-600 text-sm sm:text-base leading-relaxed">{city.description}</p>
        </div>

        {/* 详细信息 */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-5 sm:mb-6">
          {city.bestSeason && (
            <div className="bg-emerald-50 rounded-lg p-3 sm:p-4">
              <div className="text-emerald-600 font-semibold mb-1 text-sm">最佳季节</div>
              <div className="text-stone-800 text-sm sm:text-base">{city.bestSeason}</div>
            </div>
          )}
          {city.avgCost && (
            <div className="bg-amber-50 rounded-lg p-3 sm:p-4">
              <div className="text-amber-600 font-semibold mb-1 text-sm">预估花费</div>
              <div className="text-stone-800 text-sm sm:text-base">¥{city.avgCost}/人</div>
            </div>
          )}
        </div>

        {/* 标签 */}
        {city.tags && city.tags.length > 0 && (
          <div className="mb-5 sm:mb-6">
            <h3 className="text-base sm:text-lg font-semibold text-stone-800 mb-2">特色标签</h3>
            <div className="flex flex-wrap gap-2">
              {city.tags.map((tag, i) => (
                <span key={i} className="px-3 py-1.5 bg-stone-100 text-stone-700 rounded-full text-sm">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* 评判依据 */}
        {city.reason && (
          <div className="mb-5 sm:mb-6">
            <h3 className="text-base sm:text-lg font-semibold text-stone-800 mb-2">评判依据</h3>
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
        <div className="flex gap-3 safe-bottom pb-2">
          <button 
            className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-medium hover:shadow-lg transition-all btn-ripple touch-target"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const ripple = document.createElement('span');
              ripple.className = 'ripple-circle';
              ripple.style.left = `${e.clientX - rect.left}px`;
              ripple.style.top = `${e.clientY - rect.top}px`;
              e.currentTarget.style.position = 'relative';
              e.currentTarget.style.overflow = 'hidden';
              e.currentTarget.appendChild(ripple);
              setTimeout(() => ripple.remove(), 600);
            }}
          >
            ❤️ 收藏
          </button>
          <button 
            className="flex-1 py-3 border-2 border-emerald-500 text-emerald-600 rounded-xl font-medium hover:bg-emerald-50 transition-all touch-target"
          >
            🗓️ 规划行程
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default CityDetailModal;
