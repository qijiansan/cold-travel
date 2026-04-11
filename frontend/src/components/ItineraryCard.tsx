// ============================================================
// 行程卡片组件 - 显示行程摘要和快速操作
// ============================================================

import React from 'react';
import type { Itinerary } from '../types';
import AnimatedCard from './AnimatedCard';

interface ItineraryCardProps {
  itinerary: Itinerary;
  onView: (id: string) => void;
  onDelete: (id: string) => void;
}

const ItineraryCard: React.FC<ItineraryCardProps> = ({ itinerary, onView, onDelete }) => {
  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const activityCount = itinerary.activities?.length ?? 0;
  const cityCount = itinerary.cities?.length ?? 0;
  const title = itinerary.title || `行程 ${formatDate(itinerary.createdAt)}`;

  return (
    <AnimatedCard className="group" onClick={() => onView(itinerary.id)}>
      <div className="p-5">
        {/* 标题行 */}
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-lg font-semibold text-stone-800 line-clamp-1 flex-1 mr-2">
            {title}
          </h3>
          <span className="text-xs text-stone-400 whitespace-nowrap">
            {formatDate(itinerary.createdAt)}
          </span>
        </div>

        {/* 行程信息 */}
        <div className="flex items-center gap-3 sm:gap-4 text-sm text-stone-500 mb-4 flex-wrap">
          <span className="flex items-center gap-1">
            📅 {itinerary.totalDays}天
          </span>
          <span className="flex items-center gap-1">
            📍 {cityCount}个城市
          </span>
          <span className="flex items-center gap-1">
            🎯 {activityCount}个活动
          </span>
        </div>

        {/* 城市标签 */}
        {itinerary.cities && itinerary.cities.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {itinerary.cities.slice(0, 4).map((city) => (
              <span
                key={city.id}
                className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-medium"
              >
                {city.name}
              </span>
            ))}
            {itinerary.cities.length > 4 && (
              <span className="px-2 py-0.5 bg-stone-100 text-stone-500 rounded-full text-xs">
                +{itinerary.cities.length - 4}
              </span>
            )}
          </div>
        )}

        {/* 日期范围 */}
        {itinerary.startDate && itinerary.endDate && (
          <div className="text-xs text-stone-400 mb-4">
            {formatDate(itinerary.startDate)} → {formatDate(itinerary.endDate)}
          </div>
        )}

        {/* 操作按钮 */}
        <div className="flex items-center gap-2 pt-3 border-t border-stone-100">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onView(itinerary.id);
            }}
            className="flex-1 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-sm font-medium rounded-lg hover:shadow-md transition-all duration-200 touch-target btn-ripple"
          >
            查看详情
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(itinerary.id);
            }}
            className="px-3 py-2.5 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-200 touch-target"
            title="删除行程"
            aria-label="删除行程"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </AnimatedCard>
  );
};

export default ItineraryCard;
