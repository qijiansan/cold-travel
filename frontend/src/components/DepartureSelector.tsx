import React from 'react';
import { cityData } from '../data/cityData';

interface DepartureSelectorProps {
  selectedDeparture?: string;
  onSelectDeparture?: (cityId: string) => void;
}

const DepartureSelector: React.FC<DepartureSelectorProps> = ({
  selectedDeparture,
  onSelectDeparture,
}) => {
  const provinces = Array.from(new Set(cityData.map(city => city.province))).sort();

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        🛫 出发地选择
      </h3>
      
      <div className="space-y-4">
        {/* Province Selector */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            选择省份
          </label>
          <select
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            defaultValue=""
          >
            <option value="" disabled>请选择省份</option>
            {provinces.map(province => (
              <option key={province} value={province}>{province}</option>
            ))}
          </select>
        </div>

        {/* City Selector */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            选择城市
          </label>
          <select
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            value={selectedDeparture || ''}
            onChange={(e) => onSelectDeparture?.(e.target.value)}
          >
            <option value="" disabled>请选择城市</option>
            {cityData.map(city => (
              <option key={city.id} value={city.id}>
                {city.name} - {city.province}
              </option>
            ))}
          </select>
        </div>

        {/* Quick Select */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            热门出发地
          </label>
          <div className="flex flex-wrap gap-2">
            {cityData.filter(city => city.heatLevel >= 4).slice(0, 8).map(city => (
              <button
                key={city.id}
                onClick={() => onSelectDeparture?.(city.id)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  selectedDeparture === city.id
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {city.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DepartureSelector;
