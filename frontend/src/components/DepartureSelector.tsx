import React from 'react';

interface DepartureSelectorProps {
  selectedDeparture: string;
  onSelectDeparture: (city: string) => void;
}

const majorCities = [
  '北京', '上海', '广州', '深圳', '成都', '重庆',
  '杭州', '南京', '武汉', '西安', '苏州', '青岛',
];

const DepartureSelector: React.FC<DepartureSelectorProps> = ({
  selectedDeparture,
  onSelectDeparture,
}) => {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6">
      <h3 className="text-base sm:text-lg font-bold text-stone-800 mb-4 flex items-center gap-2">
        <span>🛫</span>
        出发地
      </h3>
      
      <select
        value={selectedDeparture}
        onChange={(e) => onSelectDeparture(e.target.value)}
        className="w-full px-4 py-3 rounded-lg border border-stone-200 bg-white text-stone-700 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200 cursor-pointer text-sm sm:text-base"
      >
        <option value="">选择出发城市</option>
        {majorCities.map(city => (
          <option key={city} value={city}>{city}</option>
        ))}
      </select>

      {/* 快捷城市选择 - 移动端显示 */}
      <div className="mt-3 flex flex-wrap gap-2 sm:hidden">
        {majorCities.slice(0, 6).map(city => (
          <button
            key={city}
            onClick={() => onSelectDeparture(city)}
            className={`px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 touch-target ${
              selectedDeparture === city
                ? 'bg-emerald-500 text-white shadow-md'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            {city}
          </button>
        ))}
      </div>

      {selectedDeparture && (
        <div className="mt-4 p-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg">
          <p className="text-sm text-stone-600">
            从 <span className="font-bold text-emerald-600">{selectedDeparture}</span> 出发
          </p>
          <p className="text-xs text-stone-500 mt-1">
            探索适合你的冷门目的地
          </p>
        </div>
      )}
    </div>
  );
};

export default DepartureSelector;
