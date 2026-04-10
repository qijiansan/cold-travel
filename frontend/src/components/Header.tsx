import React from 'react';

interface HeaderProps {
  onNavigate?: (page: string) => void;
}

const Header: React.FC<HeaderProps> = ({ onNavigate }) => {
  return (
    <header className="sticky top-0 z-50 glass shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => onNavigate?.('home')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-xl font-bold shadow-lg">
              🗺️
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                ColdTravel
              </h1>
              <p className="text-xs text-stone-500">发现冷门秘境</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            <button
              onClick={() => onNavigate?.('home')}
              className="px-4 py-2 rounded-lg text-stone-600 hover:text-emerald-600 hover:bg-emerald-50 transition-all duration-200 font-medium"
            >
              首页
            </button>
            <button
              onClick={() => onNavigate?.('map')}
              className="px-4 py-2 rounded-lg text-stone-600 hover:text-emerald-600 hover:bg-emerald-50 transition-all duration-200 font-medium"
            >
              地图探索
            </button>
            <button
              onClick={() => onNavigate?.('search')}
              className="px-4 py-2 rounded-lg text-stone-600 hover:text-emerald-600 hover:bg-emerald-50 transition-all duration-200 font-medium"
            >
              搜索目的地
            </button>
            <button
              onClick={() => onNavigate?.('favorites')}
              className="px-4 py-2 rounded-lg text-stone-600 hover:text-emerald-600 hover:bg-emerald-50 transition-all duration-200 font-medium"
            >
              我的收藏
            </button>
          </nav>

          {/* User Actions */}
          <div className="flex items-center gap-3">
            <button className="p-2 rounded-lg text-stone-600 hover:text-emerald-600 hover:bg-emerald-50 transition-all duration-200">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
            <button className="px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium hover:shadow-lg hover:scale-105 transition-all duration-300">
              登录
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
