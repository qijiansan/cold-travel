import React, { useState } from 'react';

interface HolidaySelectorProps {
  selectedHoliday?: string;
  onSelectHoliday?: (holiday: string) => void;
}

const HolidaySelector: React.FC<HolidaySelectorProps> = ({
  selectedHoliday,
  onSelectHoliday,
}) => {
  const [selectedType, setSelectedType] = useState<'all' | 'holiday' | 'weekend' | 'custom'>('all');

  const holidays = [
    { id: 'spring', name: '春节', date: '农历正月初一', type: 'holiday' },
    { id: 'qingming', name: '清明节', date: '4 月 4-6 日', type: 'holiday' },
    { id: 'labor', name: '劳动节', date: '5 月 1-5 日', type: 'holiday' },
    { id: 'dragon', name: '端午节', date: '农历五月初五', type: 'holiday' },
    { id: 'midautumn', name: '中秋节', date: '农历八月十五', type: 'holiday' },
    { id: 'national', name: '国庆节', date: '10 月 1-7 日', type: 'holiday' },
    { id: 'newyear', name: '元旦', date: '1 月 1 日', type: 'holiday' },
  ];

  const filteredHolidays = selectedType === 'all' 
    ? holidays 
    : holidays.filter(h => h.type === selectedType);

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        📅 节假日选择
      </h3>

      {/* Type Filter */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setSelectedType('all')}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            selectedType === 'all'
              ? 'bg-green-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          全部
        </button>
        <button
          onClick={() => setSelectedType('holiday')}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            selectedType === 'holiday'
              ? 'bg-green-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          法定节假日
        </button>
        <button
          onClick={() => setSelectedType('weekend')}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            selectedType === 'weekend'
              ? 'bg-green-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          周末
        </button>
      </div>

      {/* Holiday List */}
      <div className="space-y-2">
        {filteredHolidays.map(holiday => (
          <button
            key={holiday.id}
            onClick={() => onSelectHoliday?.(holiday.id)}
            className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${
              selectedHoliday === holiday.id
                ? 'bg-green-50 border-2 border-green-500'
                : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
            }`}
          >
            <div className="text-left">
              <div className="font-medium text-gray-900">{holiday.name}</div>
              <div className="text-sm text-gray-500">{holiday.date}</div>
            </div>
            {selectedHoliday === holiday.id && (
              <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            )}
          </button>
        ))}
      </div>

      {/* Travel Tips */}
      <div className="mt-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
        <p className="text-sm text-yellow-800">
          💡 提示：节假日期间热门城市人流量大，建议选择冷门目的地获得更好体验
        </p>
      </div>
    </div>
  );
};

export default HolidaySelector;
