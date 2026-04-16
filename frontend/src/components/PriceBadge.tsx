import React from 'react';

interface PriceBadgeProps {
  flightPrice?: number | null;
  hotelPrice?: number | null;
  coldScore?: number;
  showDetail?: boolean;
  cacheTime?: string;  // 缓存时间描述
  isCache?: boolean;   // 是否来自缓存
  needsRefresh?: boolean;
}

const PriceBadge: React.FC<PriceBadgeProps> = ({
  flightPrice,
  hotelPrice,
  coldScore,
  showDetail = false,
  cacheTime,
  isCache = true,
  needsRefresh = false,
}) => {
  if (!flightPrice && !hotelPrice && !coldScore && !needsRefresh) return null;

  const getColdLevel = (score?: number) => {
    if (!score) return { text: '未知', color: 'bg-gray-100 text-gray-600', emoji: '❓' };
    if (score > 70) return { text: '冷门', color: 'bg-blue-100 text-blue-700', emoji: '❄️' };
    if (score > 40) return { text: '中等', color: 'bg-yellow-100 text-yellow-700', emoji: '⚡' };
    return { text: '热门', color: 'bg-red-100 text-red-700', emoji: '🔥' };
  };

  const level = getColdLevel(coldScore);

  return (
    <div className="space-y-1">
      {/* 冷门指数标签 */}
      <div className="flex items-center gap-1.5">
        <span className="text-sm">{level.emoji}</span>
        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${level.color}`}>
          {level.text}
        </span>
        {coldScore && (
          <span className="text-xs text-gray-400">{coldScore}分</span>
        )}
      </div>

      {/* 价格详情 */}
      {showDetail && (
        <div className="text-xs text-gray-500 space-y-0.5 pl-6">
          {/* TODO: 机票数据接入后恢复显示
          {flightPrice ? (
            <div className="flex items-center gap-1">
              <span>✈️</span>
              <span>机票 <span className="font-medium text-gray-700">¥{flightPrice}</span> 起</span>
            </div>
          ) : needsRefresh ? (
            <div className="flex items-center gap-1">
              <span>✈️</span>
              <span className="text-amber-500">价格待更新</span>
            </div>
          ) : null}
          */}
          {hotelPrice ? (
            <div className="flex items-center gap-1">
              <span>🏨</span>
              <span>酒店 <span className="font-medium text-gray-700">¥{hotelPrice}</span>/晚 起</span>
            </div>
          ) : needsRefresh ? (
            <div className="flex items-center gap-1">
              <span>🏨</span>
              <span className="text-amber-500">价格待更新</span>
            </div>
          ) : null}
          {/* 缓存状态提示 */}
          {isCache && cacheTime && (
            <div className="text-[10px] text-gray-400 mt-1">
              {cacheTime} · 成都出发
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PriceBadge;
