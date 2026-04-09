import React, { useState } from 'react';

interface HeroProps {
  onSearch?: (keyword: string) => void;
}

const Hero: React.FC<HeroProps> = ({ onSearch }) => {
  const [searchKeyword, setSearchKeyword] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch?.(searchKeyword);
  };

  return (
    <section className="bg-gradient-to-r from-green-600 to-green-800 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
          探索冷门旅行目的地
        </h2>
        <p className="text-xl text-green-100 mb-8 max-w-2xl mx-auto">
          避开人潮，发现那些被遗忘的美丽角落。让旅行回归纯粹，感受真正的中国。
        </p>

        {/* Search Box */}
        <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder="搜索城市、省份或景点..."
              className="flex-1 px-6 py-4 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-300"
            />
            <button
              type="submit"
              className="px-8 py-4 bg-white text-green-700 font-semibold rounded-lg hover:bg-green-50 transition-colors focus:outline-none focus:ring-2 focus:ring-green-300"
            >
              搜索
            </button>
          </div>
        </form>

        {/* Quick Stats */}
        <div className="mt-12 grid grid-cols-3 gap-8 max-w-3xl mx-auto">
          <div className="text-center">
            <div className="text-3xl font-bold text-white">25+</div>
            <div className="text-green-200 text-sm mt-1">热门城市</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-white">100+</div>
            <div className="text-green-200 text-sm mt-1">冷门景点</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-white">34</div>
            <div className="text-green-200 text-sm mt-1">省级行政区</div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
