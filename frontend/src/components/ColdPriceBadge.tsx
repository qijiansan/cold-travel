// 冷门指数和价格标签组件
import React from 'react';

interface ColdPriceBadgeProps {
  avgHotelPrice?: number;
  coldScore?: number;
  premiumRate?: string;
  showPrice?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const ColdPriceBadge: React.FC<ColdPriceBadgeProps> = ({ 
  avgHotelPrice, 
  coldScore, 
  showPrice = true,
  size = 'sm'
}) => {
  if (!avgHotelPrice && !coldScore) return null;
  
  const getColdInfo = (score?: number) => {
    if (!score) return { text: '未知', bg: 'bg-gray-100', textColor: 'text-gray-600', emoji: '❓' };
    if (score > 60) return { text: '冷门', bg: 'bg-blue-100', textColor: 'text-blue-700', emoji: '❄️' };
    if (score > 30) return { text: '中等', bg: 'bg-yellow-100', textColor: 'text-yellow-700', emoji: '⚡' };
    return { text: '热门', bg: 'bg-red-100', textColor: 'text-red-700', emoji: '🔥' };
  };
  
  const coldInfo = getColdInfo(coldScore);
  const textSize = size === 'sm' ? 'text-xs' : size === 'md' ? 'text-sm' : 'text-base';
  
  return (
    <div className={`flex items-center gap-2 ${textSize}`}>
      {/* 冷门指数标签 */}
      <div className={`flex items-center gap-1 px-2 py-0.5 rounded ${coldInfo.bg} ${coldInfo.textColor}`}>
        <span>{coldInfo.emoji}</span>
        <span className="font-medium">{coldInfo.text}</span>
      </div>
      
      {/* 酒店均价 */}
      {showPrice && avgHotelPrice && (
        <div className="text-gray-600">
          <span className="text-xs">酒店</span>
          <span className="font-semibold text-emerald-600 ml-1">¥{avgHotelPrice}</span>
          <span className="text-gray-400 text-xs">/晚</span>
        </div>
      )}
    </div>
  );
};

export default ColdPriceBadge;
