import React from 'react';

interface HolidaySelectorProps {
  selectedHoliday: string;
  onSelectHoliday: (holiday: string) => void;
}

const holidays = [
  { value: '🧧 春节 (1-2 月)', label: '🧧 春节', period: '1-2 月' },
  { value: '🌸 清明 (4 月)', label: '🌸 清明', period: '4 月' },
  { value: '💼 五一 (5 月)', label: '💼 五一', period: '5 月' },
  { value: '🐲 端午 (6 月)', label: '🐲 端午', period: '6 月' },
  { value: '☀️ 暑假 (7-8 月)', label: '☀️ 暑假', period: '7-8 月' },
  { value: '🥮 中秋 (9 月)', label: '🥮 中秋', period: '9 月' },
  { value: '🇨🇳 国庆 (10 月)', label: '🇨🇳 国庆', period: '10 月' },
  { value: '❄️ 寒假 (1-2 月)', label: '❄️ 寒假', period: '1-2 月' },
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

      {/* 快捷节假日选择 - 移动端显示 */}
      <div className="mt-3 flex flex-wrap gap-2 sm:hidden">
        {holidays.map(holiday => (
          <button
            key={holiday.value}
            onClick={() => onSelectHoliday(holiday.value)}
            className={`px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 touch-target ${
              selectedHoliday === holiday.value
                ? 'bg-amber-500 text-white shadow-md'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            {holiday.label}
          </button>
        ))}
      </div>

      {selectedHoliday && (
        <div className="mt-4 p-3 bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg">
          <p className="text-sm text-stone-600">
            推荐适合 <span className="font-bold text-amber-600">{holidays.find(h => h.value === selectedHoliday)?.label}</span> 的目的地
          </p>
          <p className="text-xs text-stone-500 mt-1">
            避开人流高峰，享受优质体验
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
