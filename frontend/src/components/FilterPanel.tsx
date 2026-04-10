import React from 'react';
import { heatLevelLabels } from '../data/cityData';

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

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h3 className="text-lg font-bold text-stone-800 mb-4 flex items-center gap-2">
        <span>🔍</span>
        筛选与排序
      </h3>

      {/* 热度等级筛选 */}
      <div className="mb-6">
        <label className="block text-sm font-semibold text-stone-700 mb-3">
          热度等级
        </label>
        <div className="flex flex-wrap gap-2">
          {Object.entries(heatLevelLabels).map(([level, label]) => {
            const isSelected = selectedHeatLevels.includes(parseInt(level));
            return (
              <button
                key={level}
                onClick={() => handleToggleHeatLevel(parseInt(level))}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
                  isSelected
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md scale-105'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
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
          className="w-full px-4 py-3 rounded-lg border border-stone-200 bg-white text-stone-700 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200 cursor-pointer"
        >
          {sortOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* 快捷操作 */}
      <div className="mt-6 pt-6 border-t border-stone-100">
        <div className="flex gap-2">
          <button
            onClick={() => onHeatLevelChange([1, 2, 3, 4, 5])}
            className="flex-1 px-3 py-2 bg-stone-100 text-stone-600 rounded-lg text-sm font-medium hover:bg-stone-200 transition-colors"
          >
            全选
          </button>
          <button
            onClick={() => onHeatLevelChange([1, 2])}
            className="flex-1 px-3 py-2 bg-emerald-50 text-emerald-600 rounded-lg text-sm font-medium hover:bg-emerald-100 transition-colors"
          >
            只看冷门
          </button>
        </div>
      </div>
    </div>
  );
};

export default FilterPanel;
