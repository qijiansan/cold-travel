import { useState } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import DepartureSelector from './components/DepartureSelector';
import HolidaySelector from './components/HolidaySelector';
import ChinaMap from './components/ChinaMap';
import CityRanking from './components/CityRanking';
import FilterPanel from './components/FilterPanel';
import Footer from './components/Footer';
import { CityData } from './data/cityData';

// App component - Cold Travel Platform v1.0
function App() {
  const [selectedDeparture, setSelectedDeparture] = useState<string>('');
  const [selectedHoliday, setSelectedHoliday] = useState<string>('');
  const [selectedHeatLevels, setSelectedHeatLevels] = useState<number[]>([1, 2, 3, 4, 5]);
  const [sortBy, setSortBy] = useState<string>('heat-desc');

  const handleCityClick = (city: CityData) => {
    console.log('City clicked:', city);
  };

  const handleSearch = (keyword: string) => {
    console.log('Search:', keyword);
  };

  const handleNavigate = (page: string) => {
    console.log('Navigate to:', page);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <Header onNavigate={handleNavigate} />

      {/* Hero Section */}
      <Hero onSearch={handleSearch} />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <DepartureSelector
            selectedDeparture={selectedDeparture}
            onSelectDeparture={setSelectedDeparture}
          />
          <HolidaySelector
            selectedHoliday={selectedHoliday}
            onSelectHoliday={setSelectedHoliday}
          />
          <FilterPanel
            selectedHeatLevels={selectedHeatLevels}
            onHeatLevelChange={setSelectedHeatLevels}
            sortBy={sortBy}
            onSortChange={setSortBy}
          />
          <div className="bg-gradient-to-br from-green-500 to-green-700 rounded-lg shadow-md p-6 text-white">
            <h3 className="text-lg font-semibold mb-4">💡 旅行小贴士</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <span>✓</span>
                <span>避开节假日高峰，选择冷门目的地</span>
              </li>
              <li className="flex items-start gap-2">
                <span>✓</span>
                <span>提前规划行程，预订住宿和交通</span>
              </li>
              <li className="flex items-start gap-2">
                <span>✓</span>
                <span>关注当地天气，准备合适的衣物</span>
              </li>
              <li className="flex items-start gap-2">
                <span>✓</span>
                <span>尊重当地文化和习俗</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Map Section */}
        <div className="mb-8">
          <ChinaMap
            onCityClick={handleCityClick}
            heatLevelFilter={selectedHeatLevels}
          />
        </div>

        {/* Rankings Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CityRanking
            onCitySelect={(cityId) => console.log('Selected city:', cityId)}
            type="hot"
          />
          <CityRanking
            onCitySelect={(cityId) => console.log('Selected city:', cityId)}
            type="cold"
          />
        </div>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default App;
