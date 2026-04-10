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
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h3 className="text-lg font-bold text-stone-800 mb-4 flex items-center gap-2">
        <span>🛫</span>
        出发地
      </h3>
      
      <select
        value={selectedDeparture}
        onChange={(e) => onSelectDeparture(e.target.value)}
        className="w-full px-4 py-3 rounded-lg border border-stone-200 bg-white text-stone-700 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200 cursor-pointer"
      >
        <option value="">选择出发城市</option>
        {majorCities.map(city => (
          <option key={city} value={city}>{city}</option>
        ))}
      </select>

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
