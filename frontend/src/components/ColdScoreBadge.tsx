// 冷门指数标签组件
import React from 'react';

interface ColdScoreBadgeProps {
  score: number;
  flightPrice?: number;
  hotelPrice?: number;
  showPrice?: boolean;
}

const ColdScoreBadge: React.FC<ColdScoreBadgeProps> = ({ score, flightPrice, hotelPrice, showPrice = false }) => {
  const getLabel = (score: number) => {
    if (score > 70) return { text: '冷门', bg: 'bg-blue-100', textColor: 'text-blue-700', icon: '❄️' };
    if (score > 40) return { text: '中等', bg: 'bg-yellow-100', textColor: 'text-yellow-700', icon: '⚡' };
    return { text: '热门', bg: 'bg-red-100', textColor: 'text-red-700', icon: '🔥' };
  };

  const label = getLabel(score);

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2">
        <span className="text-sm">{label.icon}</span>
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${label.bg} ${label.textColor}`}>
          冷门指数 {score}
        </span>
      </div>
      {/* TODO: 机票数据接入后恢复显示
      {showPrice && flightPrice && hotelPrice && (
        <div className="text-xs text-gray-500 space-y-0.5">
          <div>✈️ 机票均价：¥{flightPrice}</div>
          <div>🏨 酒店均价：¥{hotelPrice}/晚</div>
        </div>
      )}
      */}
    </div>
  );
};

export default ColdScoreBadge;
