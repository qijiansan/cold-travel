import React, { useEffect, useState } from 'react';
import { CityData, heatLevelColors, heatLevelLabels } from '../data/cityData';
import Modal from './Modal';
import { useFavoriteStore } from '../store/favoriteStore';
import { useCityStore } from '../store/cityStore';
import { checkFavorite } from '../api/favorite';

interface CityDetailModalProps {
  city: CityData | null;
  onClose: () => void;
}

const CityDetailModal: React.FC<CityDetailModalProps> = ({ city, onClose }) => {
  const { addFavorite, removeFavorite, isFavorited, loadFavorites } = useFavoriteStore();
  const { loadCity } = useCityStore();
  const [isFavorite, setIsFavorite] = useState(false);
  const [checkingFavorite, setCheckingFavorite] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (city) {
      // 检查收藏状态
      const checkStatus = async () => {
        setCheckingFavorite(true);
        try {
          // 先从 store 检查
          const stored = isFavorited(city.id);
          if (stored) {
            setIsFavorite(true);
          } else {
            // 如果 store 没有，调用 API 检查
            try {
              const favorited = await checkFavorite(city.id);
              setIsFavorite(favorited);
              // 如果已收藏但 store 没有，刷新收藏列表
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

  if (!city) return null;

  const heatColor = heatLevelColors[city.heatLevel as 1 | 2 | 3 | 4 | 5];
  const heatLabel = heatLevelLabels[city.heatLevel as 1 | 2 | 3 | 4 | 5];

  const handleToggleFavorite = async () => {
    if (actionLoading) return;
    
    setActionLoading(true);
    try {
      if (isFavorite) {
        // 需要先找到收藏 ID
        const favorites = useFavoriteStore.getState().favorites;
        const fav = favorites.find(f => f.cityId === city.id);
        if (fav) {
          await removeFavorite(fav.id);
        }
        setIsFavorite(false);
      } else {
        await addFavorite(city.id);
        setIsFavorite(true);
      }
      // 重新加载城市详情以更新状态
      loadCity(city.id).catch(() => {});
    } catch (err) {
      console.error('收藏操作失败:', err);
    } finally {
      setActionLoading(false);
    }
  };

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
          {(city as any).avg_hotel_price && (
            <div className="bg-emerald-50 rounded-lg p-3 sm:p-4">
              <div className="text-emerald-600 font-semibold mb-1 text-sm">🏨 酒店均价</div>
              <div className="text-stone-800 text-sm sm:text-base">¥{(city as any).avg_hotel_price}/晚</div>
            </div>
          )}
          {(city as any).avg_flight_price && (
            <div className="bg-blue-50 rounded-lg p-3 sm:p-4">
              <div className="text-blue-600 font-semibold mb-1 text-sm">✈️ 机票价格</div>
              <div className="text-stone-800 text-sm sm:text-base">¥{(city as any).avg_flight_price} 起</div>
            </div>
          )}
        </div>

        {/* 数据源提示 */}
        <div className="mb-5 sm:mb-6 p-3 bg-amber-50 rounded-lg border border-amber-200">
          <p className="text-xs text-amber-700 font-medium">
            💡 数据说明
          </p>
          <p className="text-xs text-amber-600 mt-1">
            当前价格数据基于 2026 年五一假期，更多节假日数据持续积累中...
          </p>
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
              {/* TODO: 机票数据接入后恢复显示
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
              */}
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
            className={`flex-1 py-3 rounded-xl font-medium transition-all btn-ripple touch-target ${
              isFavorite
                ? 'bg-red-500 hover:bg-red-600 text-white'
                : 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:shadow-lg'
            }`}
            onClick={(e) => {
              handleToggleFavorite();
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
            disabled={checkingFavorite || actionLoading}
          >
            {checkingFavorite || actionLoading ? (
              <span className="animate-spin">⏳</span>
            ) : isFavorite ? (
              '❤️ 已收藏'
            ) : (
              '❤️ 收藏'
            )}
          </button>
          <button 
            className="flex-1 py-3 border-2 border-emerald-500 text-emerald-600 rounded-xl font-medium hover:bg-emerald-50 transition-all touch-target"
            onClick={() => {
              // 跳转到行程创建页面，预填当前城市
              window.location.hash = `itinerary-create?city=${city.id}`;
            }}
          >
            🗓️ 规划行程
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default CityDetailModal;
