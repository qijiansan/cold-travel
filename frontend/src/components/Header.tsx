import React, { useState } from 'react';

interface HeaderProps {
  onNavigate?: (page: string) => void;
}

const Header: React.FC<HeaderProps> = ({ onNavigate }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'home', label: '首页', icon: '🏠' },
    { id: 'map', label: '地图探索', icon: '🗺️' },
    { id: 'search', label: '搜索目的地', icon: '🔍' },
    { id: 'itinerary', label: '行程规划', icon: '📋' },
    { id: 'favorites', label: '我的收藏', icon: '❤️' },
  ];

  return (
    <header className="sticky top-0 z-50 glass shadow-sm safe-bottom" style={{ paddingBottom: 'env(safe-area-inset-bottom, 0)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Logo */}
          <div className="flex items-center gap-2 sm:gap-3 cursor-pointer" onClick={() => onNavigate?.('home')}>
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-lg sm:text-xl font-bold shadow-lg flex-shrink-0">
              🗺️
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                ColdTravel
              </h1>
              <p className="text-xs text-stone-500 hidden sm:block">发现冷门秘境</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => onNavigate?.(item.id)}
                className="px-3 sm:px-4 py-2 rounded-lg text-stone-600 hover:text-emerald-600 hover:bg-emerald-50 transition-all duration-200 font-medium text-sm sm:text-base touch-target"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* User Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button className="hidden sm:block p-2 rounded-lg text-stone-600 hover:text-emerald-600 hover:bg-emerald-50 transition-all duration-200 touch-target">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
            <button
              onClick={() => onNavigate?.('login')}
              className="hidden sm:block px-3 sm:px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium hover:shadow-lg transition-all duration-300 text-sm sm:text-base touch-target"
            >
              登录
            </button>

            {/* Mobile Menu Toggle */}
            <button
              className="md:hidden p-2 rounded-lg text-stone-600 hover:text-emerald-600 hover:bg-emerald-50 transition-all duration-200 touch-target"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? '关闭菜单' : '打开菜单'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-stone-200 shadow-lg" style={{ animation: 'slide-down 0.2s ease-out' }}>
          <nav className="max-w-7xl mx-auto px-4 py-3 space-y-1 safe-bottom">
            {navItems.map((item, index) => (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate?.(item.id);
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-stone-600 hover:text-emerald-600 hover:bg-emerald-50 transition-all duration-200 font-medium text-base"
                style={{
                  animation: `slideRight 0.2s ease-out both`,
                  animationDelay: `${index * 50}ms`,
                }}
              >
                <span className="text-xl">{item.icon}</span>
                {item.label}
              </button>
            ))}
            <hr className="border-stone-200 my-2" />
            <button
              onClick={() => {
                onNavigate?.('login');
                setMobileMenuOpen(false);
              }}
              className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium hover:shadow-lg transition-all duration-300 text-center text-base touch-target"
            >
              登录
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
