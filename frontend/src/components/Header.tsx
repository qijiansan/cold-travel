import React from 'react';

interface HeaderProps {
  onNavigate?: (page: string) => void;
}

const Header: React.FC<HeaderProps> = ({ onNavigate }) => {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onNavigate?.('home')}>
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-700 rounded-lg flex items-center justify-center">
              <span className="text-white text-xl">🗺️</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">冷门旅行</h1>
              <p className="text-xs text-gray-500">发现不一样的中国</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex space-x-8">
            <button 
              onClick={() => onNavigate?.('home')}
              className="text-gray-700 hover:text-green-600 font-medium transition-colors"
            >
              首页
            </button>
            <button 
              onClick={() => onNavigate?.('destinations')}
              className="text-gray-700 hover:text-green-600 font-medium transition-colors"
            >
              目的地
            </button>
            <button 
              onClick={() => onNavigate?.('guide')}
              className="text-gray-700 hover:text-green-600 font-medium transition-colors"
            >
              旅行攻略
            </button>
            <button 
              onClick={() => onNavigate?.('about')}
              className="text-gray-700 hover:text-green-600 font-medium transition-colors"
            >
              关于我们
            </button>
          </nav>

          {/* Mobile menu button */}
          <button className="md:hidden p-2 rounded-md text-gray-700 hover:bg-gray-100">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
