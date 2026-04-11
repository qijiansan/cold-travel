import React, { useState } from 'react';
import { heatLevelLabels, heatLevelColors } from '../data/cityData';

interface FilterPanelProps {
  selectedHeatLevels: number[];
  onHeatLevelChange: (levels: number[]) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
}

const FilterPanel: React.FC<FilterPanelProps> = ({
  selectedHeatLevels,
  onHeatLevelChange,
  sortBy,
  onSortChange,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleToggleHeatLevel = (level: number) => {
    if (selectedHeatLevels.includes(level)) {
      if (selectedHeatLevels.length > 1) {
        onHeatLevelChange(selectedHeatLevels.filter(l => l !== level));
      }
    } else {
      onHeatLevelChange([...selectedHeatLevels, level].sort());
    }
  };

  const sortOptions = [
    { value: 'heat-desc', label: '🔥 热度从高到低' },
    { value: 'heat-asc', label: '🌿 热度从低到高' },
    { value: 'name-asc', label: 'A-Z 名称排序' },
    { value: 'name-desc', label: 'Z-A 名称排序' },
  ];

  const filterContent = (
    <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6">
      <h3 className="text-base sm:text-lg font-bold text-stone-800 mb-4 flex items-center gap-2">
        <span>🔍</span>
        筛选与排序
      </h3>

      {/* 热度等级筛选 */}
      <div className="mb-5 sm:mb-6">
        <label className="block text-sm font-semibold text-stone-700 mb-3">
          热度等级
        </label>
        <div className="flex flex-wrap gap-2">
          {Object.entries(heatLevelLabels).map(([level, label]) => {
            const isSelected = selectedHeatLevels.includes(parseInt(level));
            const numLevel = parseInt(level) as 1 | 2 | 3 | 4 | 5;
            return (
              <button
                key={level}
                onClick={() => handleToggleHeatLevel(parseInt(level))}
                className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 touch-target ${
                  isSelected
                    ? 'text-white shadow-md scale-105'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
                style={isSelected ? {
                  background: `linear-gradient(135deg, ${heatLevelColors[numLevel]} 0%, ${heatLevelColors[numLevel]}dd 100%)`,
                } : {}}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 排序方式 */}
      <div>
        <label className="block text-sm font-semibold text-stone-700 mb-3">
          排序方式
        </label>
        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          className="w-full px-4 py-3 rounded-lg border border-stone-200 bg-white text-stone-700 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200 cursor-pointer text-sm sm:text-base"
        >
          {sortOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* 快捷操作 */}
      <div className="mt-5 sm:mt-6 pt-5 sm:pt-6 border-t border-stone-100">
        <div className="flex gap-2">
          <button
            onClick={() => onHeatLevelChange([1, 2, 3, 4, 5])}
            className="flex-1 px-3 py-2.5 bg-stone-100 text-stone-600 rounded-lg text-sm font-medium hover:bg-stone-200 transition-colors touch-target"
          >
            全选
          </button>
          <button
            onClick={() => onHeatLevelChange([1, 2])}
            className="flex-1 px-3 py-2.5 bg-emerald-50 text-emerald-600 rounded-lg text-sm font-medium hover:bg-emerald-100 transition-colors touch-target"
          >
            只看冷门
          </button>
        </div>
      </div>
    </div>
  );

  // 移动端：显示为折叠面板
  if (typeof window !== 'undefined' && window.innerWidth < 768) {
    return (
      <>
        {/* 移动端：折叠触发按钮 */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="w-full bg-white rounded-2xl shadow-lg p-4 flex items-center justify-between touch-target"
        >
          <span className="text-base font-bold text-stone-800 flex items-center gap-2">
            🔍 筛选与排序
          </span>
          <svg
            className={`w-5 h-5 text-stone-500 transition-transform duration-200 ${mobileOpen ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {/* 展开内容 */}
        {mobileOpen && (
          <div className="anim-slide-up">
            {filterContent}
          </div>
        )}
      </>
    );
  }

  // 桌面端：直接显示
  return filterContent;
};

export default FilterPanel;
