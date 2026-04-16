import React from 'react';

interface HolidaySelectorProps {
  selectedHoliday: string;
  onSelectHoliday: (holiday: string) => void;
}

// 当前仅支持五一数据，其他节假日数据持续积累中
const holidays = [
  { value: '💼 五一 2026 (5 月)', label: '💼 五一 2026', period: '5 月', year: 2026 },
];

const HolidaySelector: React.FC<HolidaySelectorProps> = ({
  selectedHoliday,
  onSelectHoliday,
}) => {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6">
      <h3 className="text-base sm:text-lg font-bold text-stone-800 mb-4 flex items-center gap-2">
        <span>📅</span>
        出行时间
      </h3>
      
      <select
        value={selectedHoliday}
        onChange={(e) => onSelectHoliday(e.target.value)}
        className="w-full px-4 py-3 rounded-lg border border-stone-200 bg-white text-stone-700 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200 cursor-pointer text-sm sm:text-base"
      >
        <option value="">选择节假日/时间</option>
        {holidays.map(holiday => (
          <option key={holiday.value} value={holiday.value}>
            {holiday.label} ({holiday.period})
          </option>
        ))}
      </select>

      {/* 数据提示 */}
      <div className="mt-3 p-3 bg-amber-50 rounded-lg border border-amber-200">
        <p className="text-xs text-amber-700 font-medium">
          💡 当前仅支持五一数据
        </p>
        <p className="text-xs text-amber-600 mt-1">
          更多节假日数据持续积累中...
        </p>
      </div>

      {selectedHoliday && (
        <div className="mt-4 p-3 bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg">
          <p className="text-sm text-stone-600">
            推荐适合 <span className="font-bold text-amber-600">{holidays.find(h => h.value === selectedHoliday)?.label}</span> 的目的地
          </p>
          <p className="text-xs text-stone-500 mt-1">
            价格数据基于 2026 年五一假期
          </p>
        </div>
      )}

      {/* 出行建议 */}
      <div className="mt-4 pt-4 border-t border-stone-100">
        <div className="flex items-start gap-2">
          <span className="text-lg">💡</span>
          <div>
            <p className="text-xs text-stone-600 font-medium">错峰出行建议</p>
            <p className="text-xs text-stone-500 mt-1">
              提前 3-5 天或推迟 2-3 天，避开最高峰
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HolidaySelector;
