import React from 'react';

interface FooterProps {
  onNavigate?: (page: string) => void;
}

const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const handleNavClick = (page: string) => {
    if (page === 'map' || page === 'home') {
      onNavigate?.(page);
    } else {
      alert('功能即将上线！');
    }
  };

  return (
    <footer className="bg-gradient-to-r from-stone-900 to-stone-800 text-white mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* 品牌信息 */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-xl font-bold">
                🗺️
              </div>
              <div>
                <h3 className="text-xl font-bold">ColdTravel</h3>
                <p className="text-stone-400 text-sm">发现冷门旅行秘境</p>
              </div>
            </div>
            <p className="text-stone-400 text-sm leading-relaxed max-w-md">
              专注于中国冷门旅行目的地推荐，帮助你避开人潮，发现真正的小众秘境。
              从西藏的神山圣湖到新疆的古城大漠，100+ 冷门城市等你来探索。
            </p>
          </div>

          {/* 快速链接 */}
          <div>
            <h4 className="font-bold mb-4 text-emerald-400">探索</h4>
            <ul className="space-y-2 text-sm text-stone-300">
              <li 
                className="hover:text-emerald-400 cursor-pointer transition-colors"
                onClick={() => handleNavClick('map')}
              >
                中国地图
              </li>
              <li 
                className="hover:text-emerald-400 cursor-pointer transition-colors"
                onClick={() => handleNavClick('cold')}
              >
                冷门秘境
              </li>
              <li 
                className="hover:text-emerald-400 cursor-pointer transition-colors"
                onClick={() => handleNavClick('hot')}
              >
                热门目的地
              </li>
              <li 
                className="hover:text-emerald-400 cursor-pointer transition-colors"
                onClick={() => handleNavClick('theme')}
              >
                旅行主题
              </li>
            </ul>
          </div>

          {/* 关于 */}
          <div>
            <h4 className="font-bold mb-4 text-emerald-400">关于</h4>
            <ul className="space-y-2 text-sm text-stone-300">
              <li 
                className="hover:text-emerald-400 cursor-pointer transition-colors"
                onClick={() => alert('关于我们页面即将上线！')}
              >
                关于我们
              </li>
              <li 
                className="hover:text-emerald-400 cursor-pointer transition-colors"
                onClick={() => alert('联系方式页面即将上线！')}
              >
                联系方式
              </li>
              <li 
                className="hover:text-emerald-400 cursor-pointer transition-colors"
                onClick={() => alert('使用条款页面即将上线！')}
              >
                使用条款
              </li>
              <li 
                className="hover:text-emerald-400 cursor-pointer transition-colors"
                onClick={() => alert('隐私政策页面即将上线！')}
              >
                隐私政策
              </li>
            </ul>
          </div>
        </div>

        {/* 底部信息 */}
        <div className="mt-12 pt-8 border-t border-stone-700">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-stone-500 text-sm">
              © 2026 ColdTravel. All rights reserved.
            </p>
            <div className="flex items-center gap-6">
              <span className="text-stone-500 text-sm">Made with ❤️ for travelers</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;