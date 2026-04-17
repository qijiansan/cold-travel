import React, { useState } from 'react';

interface HeroProps {
  onSearch?: (keyword: string) => void;
  onTagClick?: (tag: string) => void;
  selectedTag?: string;
}

const Hero: React.FC<HeroProps> = ({ onSearch, onTagClick, selectedTag }) => {
  const [searchKeyword, setSearchKeyword] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch?.(searchKeyword);
  };

  const tags = [
    { id: '西藏秘境', emoji: '🏔️', label: '西藏秘境' },
    { id: '云南小众', emoji: '🌿', label: '云南小众' },
    { id: '新疆古城', emoji: '🏜️', label: '新疆古城' },
    { id: '贵州山水', emoji: '🏞️', label: '贵州山水' },
    { id: '古镇古村', emoji: '🏯', label: '古镇古村' },
  ];

  return (
    <section className="hero-gradient relative overflow-hidden">
      {/* 装饰性背景 */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-10 w-48 h-48 sm:w-72 sm:h-72 bg-white rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-64 h-64 sm:w-96 sm:h-96 bg-white rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 md:py-28">
        <div className="text-center">
          {/* 主标题 */}
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold text-white mb-4 sm:mb-6 leading-tight">
            探索中国
            <span className="block mt-1 sm:mt-2 bg-gradient-to-r from-amber-200 to-yellow-100 bg-clip-text text-transparent">
              冷门旅行秘境
            </span>
          </h1>

          {/* 副标题 */}
          <p className="text-base sm:text-lg md:text-xl text-emerald-100 max-w-2xl mx-auto mb-8 sm:mb-10 leading-relaxed">
            避开人潮，发现真正的小众目的地。从西藏秘境到新疆古城，
            <br className="hidden md:block" />
            300+ 冷门城市等你来探索。
          </p>

          {/* 搜索框 */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto mb-8 sm:mb-12">
            <div className="relative flex items-center">
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="搜索目的地、省份、旅行主题..."
                className="w-full px-4 sm:px-6 py-3 sm:py-4 pl-12 sm:pl-14 pr-24 sm:pr-32 rounded-2xl text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-4 focus:ring-emerald-300 shadow-2xl text-sm sm:text-lg"
              />
              <svg
                className="absolute left-4 sm:left-5 w-5 h-5 sm:w-6 sm:h-6 text-stone-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <button
                type="submit"
                className="absolute right-2 sm:right-3 px-4 sm:px-6 py-2 sm:py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-300 text-sm sm:text-base touch-target"
              >
                搜索
              </button>
            </div>
          </form>

          {/* 热门标签 */}
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-6">
            {tags.map(tag => (
              <button
                key={tag.id}
                onClick={() => onTagClick?.(tag.id)}
                className={`px-3 sm:px-4 py-2 backdrop-blur-sm rounded-full text-white text-xs sm:text-sm font-medium transition-all duration-200 touch-target ${
                  selectedTag === tag.id
                    ? 'bg-white/30 ring-2 ring-white scale-105'
                    : 'bg-white/10 hover:bg-white/20'
                }`}
              >
                {tag.emoji} {tag.label}
              </button>
            ))}
          </div>

          {/* 五一推荐入口 */}
          <div className="mt-6">
            <a
              href="#mayday"
              className="inline-flex items-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-amber-400 to-orange-500 text-white font-bold rounded-2xl shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 text-sm sm:text-base"
            >
              <span className="text-xl">🎯</span>
              <span>2026 五一冷门城市推荐</span>
              <span className="text-xs sm:text-sm font-normal opacity-90">68 个城市数据分析 →</span>
            </a>
          </div>
        </div>

        {/* 统计数据 */}
        <div className="mt-10 sm:mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 max-w-4xl mx-auto">
          <div className="text-center">
            <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-1 sm:mb-2">348</div>
            <div className="text-emerald-200 text-xs sm:text-sm">冷门城市</div>
          </div>
          <div className="text-center">
            <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-1 sm:mb-2">31</div>
            <div className="text-emerald-200 text-xs sm:text-sm">省级行政区</div>
          </div>
          <div className="text-center">
            <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-1 sm:mb-2">5</div>
            <div className="text-emerald-200 text-xs sm:text-sm">热度等级</div>
          </div>
          <div className="text-center">
            <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-1 sm:mb-2">∞</div>
            <div className="text-emerald-200 text-xs sm:text-sm">探索可能</div>
          </div>
        </div>
      </div>

      {/* 底部波浪装饰 */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M0 0L60 10C120 20 240 40 360 53.3C480 67 600 73 720 66.7C840 60 960 40 1080 26.7C1200 13 1320 6.7 1380 3.3L1440 0V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0V0Z"
            fill="#fafaf9"
          />
        </svg>
      </div>
    </section>
  );
};

export default Hero;
