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
    <section className="hero-gradient relative overflow-hidden">
      {/* 装饰性背景 */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-10 w-72 h-72 bg-white rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-white rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
        <div className="text-center">
          {/* 主标题 */}
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
            探索中国
            <span className="block mt-2 bg-gradient-to-r from-amber-200 to-yellow-100 bg-clip-text text-transparent">
              冷门旅行秘境
            </span>
          </h1>

          {/* 副标题 */}
          <p className="text-lg md:text-xl text-emerald-100 max-w-2xl mx-auto mb-10">
            避开人潮，发现真正的小众目的地。从西藏秘境到新疆古城，
            <br className="hidden md:block" />
            100+ 冷门城市等你来探索。
          </p>

          {/* 搜索框 */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto mb-12">
            <div className="relative flex items-center">
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="搜索目的地、省份、旅行主题..."
                className="w-full px-6 py-4 pl-14 rounded-2xl text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-4 focus:ring-emerald-300 shadow-2xl text-lg"
              />
              <svg
                className="absolute left-5 w-6 h-6 text-stone-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <button
                type="submit"
                className="absolute right-3 px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-medium hover:shadow-lg hover:scale-105 transition-all duration-300"
              >
                搜索
              </button>
            </div>
          </form>

          {/* 热门标签 */}
          <div className="flex flex-wrap justify-center gap-3">
            <span className="px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-white text-sm font-medium hover:bg-white/20 cursor-pointer transition-all duration-200">
              🏔️ 西藏秘境
            </span>
            <span className="px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-white text-sm font-medium hover:bg-white/20 cursor-pointer transition-all duration-200">
              🌿 云南小众
            </span>
            <span className="px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-white text-sm font-medium hover:bg-white/20 cursor-pointer transition-all duration-200">
              🏜️ 新疆古城
            </span>
            <span className="px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-white text-sm font-medium hover:bg-white/20 cursor-pointer transition-all duration-200">
              🏞️ 贵州山水
            </span>
            <span className="px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-white text-sm font-medium hover:bg-white/20 cursor-pointer transition-all duration-200">
              🏯 古镇古村
            </span>
          </div>
        </div>

        {/* 统计数据 */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
          <div className="text-center">
            <div className="text-3xl md:text-4xl font-bold text-white mb-2">100+</div>
            <div className="text-emerald-200 text-sm">冷门城市</div>
          </div>
          <div className="text-center">
            <div className="text-3xl md:text-4xl font-bold text-white mb-2">31</div>
            <div className="text-emerald-200 text-sm">省级行政区</div>
          </div>
          <div className="text-center">
            <div className="text-3xl md:text-4xl font-bold text-white mb-2">5</div>
            <div className="text-emerald-200 text-sm">热度等级</div>
          </div>
          <div className="text-center">
            <div className="text-3xl md:text-4xl font-bold text-white mb-2">∞</div>
            <div className="text-emerald-200 text-sm">探索可能</div>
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
