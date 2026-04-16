import { useState, useEffect, useRef } from 'react';
import { useItineraryStore } from '../store/itineraryStore';
import { useCityStore } from '../store/cityStore';
import Header from '../components/Header';
import Footer from '../components/Footer';
import type { CreateItineraryRequest } from '../types';

interface ItineraryEditorPageProps {
  onNavigate: (page: string) => void;
  itineraryId?: string; // 如果提供，则是编辑模式
}

export default function ItineraryEditorPage({ onNavigate, itineraryId }: ItineraryEditorPageProps) {
  const { createItinerary, updateItinerary, loadItinerary, currentItinerary, loading } = useItineraryStore();
  const { cities: apiCities } = useCityStore();
  
  const isEditMode = !!itineraryId;
  const initializedRef = useRef(false);
  
  // 表单状态
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedCityIds, setSelectedCityIds] = useState<string[]>([]);
  const [totalDays, setTotalDays] = useState(1);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // 解析 URL 中的 city 参数，预填城市
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    const hash = window.location.hash;
    const queryIndex = hash.indexOf('?');
    if (queryIndex === -1) return;

    const params = new URLSearchParams(hash.slice(queryIndex + 1));
    const cityParam = params.get('city');
    if (!cityParam) return;

    const cityIds = cityParam.split(',').filter(Boolean);
    if (cityIds.length === 0) return;

    setSelectedCityIds(cityIds);

    // 尝试从已有城市数据中获取城市名
    const cityNames = cityIds
      .map(id => apiCities.find(c => c.id === id)?.name)
      .filter(Boolean) as string[];

    if (cityNames.length > 0) {
      setTitle(`${cityNames.join('、')} 旅行计划`);
    } else {
      setTitle('旅行计划');
    }
  }, []);

  // 当城市数据加载完成后，如果已通过 URL 预填但还没有标题，更新标题
  useEffect(() => {
    if (!initializedRef.current || isEditMode) return;
    if (selectedCityIds.length === 0) return;
    if (title && title !== '旅行计划') return;

    const cityNames = selectedCityIds
      .map(id => apiCities.find(c => c.id === id)?.name)
      .filter(Boolean) as string[];

    if (cityNames.length > 0) {
      setTitle(`${cityNames.join('、')} 旅行计划`);
    }
  }, [apiCities]);

  // 编辑模式：加载行程数据
  useEffect(() => {
    if (itineraryId) {
      loadItinerary(itineraryId);
    }
  }, [itineraryId]);

  // 填充编辑数据（编辑模式优先级高于 URL 参数）
  useEffect(() => {
    if (currentItinerary && isEditMode) {
      initializedRef.current = true;
      setTitle(currentItinerary.title || '');
      setStartDate(currentItinerary.startDate || '');
      setEndDate(currentItinerary.endDate || '');
      setSelectedCityIds(currentItinerary.cities.map(c => c.id));
      setTotalDays(currentItinerary.totalDays);
    }
  }, [currentItinerary, isEditMode]);

  // 计算总天数
  useEffect(() => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      if (days > 0) {
        setTotalDays(days);
      }
    }
  }, [startDate, endDate]);

  // 城市选择处理
  const handleCityToggle = (cityId: string) => {
    setSelectedCityIds(prev =>
      prev.includes(cityId)
        ? prev.filter(id => id !== cityId)
        : [...prev, cityId]
    );
  };

  // 提交表单
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // 验证
    if (!title.trim()) {
      setError('请输入行程名称');
      return;
    }
    if (!startDate) {
      setError('请选择开始日期');
      return;
    }
    if (!endDate) {
      setError('请选择结束日期');
      return;
    }
    if (selectedCityIds.length === 0) {
      setError('请至少选择一个城市');
      return;
    }
    if (new Date(endDate) < new Date(startDate)) {
      setError('结束日期不能早于开始日期');
      return;
    }

    setSubmitting(true);
    try {
      const data: CreateItineraryRequest = {
        title,
        cities: selectedCityIds,
        totalDays,
        startDate,
        endDate,
      };

      if (isEditMode) {
        await updateItinerary(itineraryId!, data);
        alert('行程更新成功！');
        onNavigate('itinerary-list');
      } else {
        await createItinerary(data);
        alert('行程创建成功！');
        onNavigate('itinerary-list');
      }
    } catch (err: any) {
      setError(err.message || (isEditMode ? '更新行程失败' : '创建行程失败') + '，请稍后重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onNavigate={onNavigate} />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 页面标题 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-stone-800 mb-2">
            {isEditMode ? '编辑行程' : '创建新行程'}
          </h1>
          <p className="text-stone-500">
            {isEditMode ? '修改你的行程计划' : '规划你的下一次旅行'}
          </p>
        </div>

        {/* 错误提示 */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {/* 表单 */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-md p-6 sm:p-8">
          {/* 行程名称 */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-stone-700 mb-2">
              行程名称 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例如：云南七日深度游"
              className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
              maxLength={50}
            />
            <p className="text-xs text-stone-400 mt-1">{title.length}/50</p>
          </div>

          {/* 日期范围 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-2">
                开始日期 <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-2">
                结束日期 <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={startDate}
                className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
              />
            </div>
          </div>

          {/* 总天数显示 */}
          {totalDays > 0 && (
            <div className="mb-6 p-4 bg-emerald-50 rounded-xl">
              <div className="flex items-center gap-2">
                <span className="text-emerald-600 font-semibold">📅 行程总天数</span>
                <span className="text-2xl font-bold text-emerald-700">{totalDays} 天</span>
              </div>
            </div>
          )}

          {/* 城市选择 */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-stone-700 mb-2">
              选择城市 <span className="text-red-500">*</span>
            </label>
            <p className="text-xs text-stone-400 mb-3">
              已选择 {selectedCityIds.length} 个城市
            </p>
            <div className="max-h-64 overflow-y-auto border border-stone-200 rounded-xl p-3">
              {apiCities.length === 0 ? (
                <p className="text-stone-400 text-sm text-center py-4">
                  城市数据加载中...
                </p>
              ) : (
                <div className="space-y-2">
                  {apiCities.map((city) => (
                    <label
                      key={city.id}
                      className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                        selectedCityIds.includes(city.id)
                          ? 'bg-emerald-50 border border-emerald-200'
                          : 'hover:bg-stone-50 border border-transparent'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedCityIds.includes(city.id)}
                        onChange={() => handleCityToggle(city.id)}
                        className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                      />
                      <div className="flex-1">
                        <div className="font-medium text-stone-800">{city.name}</div>
                        <div className="text-sm text-stone-500">{city.province}</div>
                      </div>
                      <span className="text-xs text-stone-400">
                        热度 {city.heatLevel}
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 提交按钮 */}
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => onNavigate('itinerary-list')}
              className="flex-1 py-3 border-2 border-stone-200 text-stone-600 rounded-xl font-medium hover:bg-stone-50 transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={submitting || loading}
              className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              {submitting || loading ? (
                <>
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  保存中...
                </>
              ) : (
                isEditMode ? '保存修改' : '创建行程'
              )}
            </button>
          </div>
        </form>
      </main>

      <Footer onNavigate={onNavigate} />
    </div>
  );
}
