import React from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import MayDayRecommendation from '../components/MayDayRecommendation';
import type { MayDayCity } from '../api/mayday';

interface MayDayPageProps {
  onNavigate: (page: string) => void;
}

const MayDayPage: React.FC<MayDayPageProps> = ({ onNavigate }) => {
  const handleCityClick = (city: MayDayCity) => {
    // 跳转到城市详情页
    console.log('City clicked:', city);
    // 可以后续实现详情页跳转
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onNavigate={onNavigate} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 页面标题 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            🎯 2026 五一冷门城市推荐
          </h1>
          <p className="text-gray-600">
            避开人潮，发现小众目的地 - 基于真实价格数据和百度迁徙热度分析
          </p>
        </div>

        {/* 数据说明 */}
        <div className="mb-6 p-4 bg-blue-50 border-l-4 border-blue-400 rounded">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">📊 数据说明</h3>
              <div className="mt-2 text-sm text-blue-700">
                <p>
                  <strong>价格数据：</strong>基于城市等级模型和历史溢价率估算（误差范围 ±15%）
                </p>
                <p className="mt-1">
                  <strong>热度数据：</strong>参考百度迁徙、马蜂窝游记等公开数据
                </p>
                <p className="mt-1">
                  <strong>使用建议：</strong>仅供参考，实际价格请以携程/美团实时查询为准
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 推荐内容 */}
        <MayDayRecommendation onCityClick={handleCityClick} />
      </main>

      <Footer onNavigate={onNavigate} />
    </div>
  );
};

export default MayDayPage;
