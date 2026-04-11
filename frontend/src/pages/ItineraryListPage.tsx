import { useEffect, useState } from 'react';
import { useItineraryStore } from '../store/itineraryStore';
import Header from '../components/Header';
import Footer from '../components/Footer';

interface ItineraryListPageProps {
  onNavigate: (page: string) => void;
}

export default function ItineraryListPage({ onNavigate }: ItineraryListPageProps) {
  const { itineraries, loading, error, loadItineraries, deleteItinerary } = useItineraryStore();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    loadItineraries();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这个行程吗？此操作不可恢复。')) return;
    
    setDeletingId(id);
    try {
      await deleteItinerary(id);
    } catch (err) {
      console.error('删除行程失败:', err);
      alert('删除失败，请稍后重试');
    } finally {
      setDeletingId(null);
    }
  };

  const handleViewDetail = () => {
    // TODO: 打开行程详情页
    alert('行程详情功能开发中...');
  };

  const handleEdit = (id: string) => {
    // 导航到编辑页面
    window.location.hash = `itinerary-edit?id=${id}`;
  };

  // 格式化日期
  const formatDate = (dateStr: string | undefined) => {
    if (!dateStr) return '未设定';
    return new Date(dateStr).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onNavigate={onNavigate} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 页面标题 */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-stone-800 mb-2">我的行程</h1>
            <p className="text-stone-500">
              {itineraries.length > 0 
                ? `共 ${itineraries.length} 个行程`
                : '还没有创建任何行程'}
            </p>
          </div>
          <button
            onClick={() => onNavigate('itinerary-create')}
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl transition-colors flex items-center gap-2"
          >
            <span>+</span>
            <span>创建行程</span>
          </button>
        </div>

        {/* 加载状态 */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
          </div>
        )}

        {/* 错误提示 */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {/* 空状态 */}
        {!loading && itineraries.length === 0 && (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🗺️</div>
            <h3 className="text-xl font-semibold text-stone-700 mb-2">暂无行程</h3>
            <p className="text-stone-500 mb-6">
              创建你的第一个行程，规划完美旅行路线
            </p>
            <button
              onClick={() => onNavigate('itinerary-create')}
              className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl transition-colors"
            >
              创建第一个行程
            </button>
          </div>
        )}

        {/* 行程列表 */}
        {!loading && itineraries.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {itineraries.map((itinerary) => (
              <div
                key={itinerary.id}
                className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-lg transition-shadow"
              >
                {/* 卡片头部 */}
                <div className="bg-gradient-to-r from-emerald-500 to-teal-600 h-24 flex items-center justify-center">
                  <div className="text-center text-white">
                    <div className="text-3xl mb-1">🗺️</div>
                    <div className="text-sm opacity-80">行程规划</div>
                  </div>
                </div>

                {/* 卡片内容 */}
                <div className="p-5">
                  {/* 标题 */}
                  <h3 className="text-lg font-bold text-stone-800 mb-3 truncate">
                    {itinerary.title || '未命名行程'}
                  </h3>

                  {/* 行程信息 */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-stone-600">
                      <span>📅</span>
                      <span>
                        {formatDate(itinerary.startDate)} - {formatDate(itinerary.endDate)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-stone-600">
                      <span>⏱️</span>
                      <span>{itinerary.totalDays} 天</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-stone-600">
                      <span>📍</span>
                      <span>
                        {itinerary.cities.length} 个城市
                        {itinerary.cities.slice(0, 3).map(c => c.name).join(' → ')}
                        {itinerary.cities.length > 3 && '...'}
                      </span>
                    </div>
                  </div>

                  {/* 城市标签 */}
                  <div className="flex flex-wrap gap-1 mb-4">
                    {itinerary.cities.slice(0, 5).map((city, i) => (
                      <span
                        key={i}
                        className="px-2 py-1 bg-emerald-50 text-emerald-600 rounded text-xs"
                      >
                        {city.name}
                      </span>
                    ))}
                    {itinerary.cities.length > 5 && (
                      <span className="px-2 py-1 bg-stone-100 text-stone-500 rounded text-xs">
                        +{itinerary.cities.length - 5}
                      </span>
                    )}
                  </div>

                  {/* 创建时间 */}
                  <div className="text-xs text-stone-400 mb-4">
                    创建于 {formatDate(itinerary.createdAt)}
                  </div>

                  {/* 操作按钮 */}
                  <div className="flex gap-2">
                    <button
                      onClick={handleViewDetail}
                      className="flex-1 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-lg text-sm font-medium transition-colors"
                    >
                      查看
                    </button>
                    <button
                      onClick={() => handleEdit(itinerary.id)}
                      className="flex-1 py-2 bg-amber-50 hover:bg-amber-100 text-amber-600 rounded-lg text-sm font-medium transition-colors"
                    >
                      编辑
                    </button>
                    <button
                      onClick={() => handleDelete(itinerary.id)}
                      disabled={deletingId === itinerary.id}
                      className="px-4 py-2 border border-red-200 hover:bg-red-50 text-red-600 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                    >
                      {deletingId === itinerary.id ? (
                        <span className="animate-spin">⏳</span>
                      ) : (
                        '删除'
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer onNavigate={onNavigate} />
    </div>
  );
}
