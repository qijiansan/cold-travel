// ============================================================
// 行程规划页面 - 创建、查看和管理旅行行程
// ============================================================

import React, { useState, useEffect, useMemo } from 'react';
import { useItineraryStore } from '../store/itineraryStore';
import { useCityStore } from '../store/cityStore';
import ItineraryCard from '../components/ItineraryCard';
import ItineraryTimeline from '../components/ItineraryTimeline';
import { cityData } from '../data/cityData';
import type { Activity } from '../types';

type PageView = 'list' | 'create' | 'detail';

const ItineraryPage: React.FC = () => {
  // --- Store ---
  const {
    itineraries,
    currentItinerary,
    loading,
    error,
    loadItineraries,
    loadItinerary,
    createItinerary,
    deleteItinerary,
    setCurrentItinerary,
  } = useItineraryStore();

  const { cities: apiCities, loadCities } = useCityStore();

  // --- 视图状态 ---
  const [view, setView] = useState<PageView>('list');

  // --- 表单状态 ---
  const [formTitle, setFormTitle] = useState('');
  const [formDays, setFormDays] = useState(3);
  const [formStartDate, setFormStartDate] = useState('');
  const [formEndDate, setFormEndDate] = useState('');
  const [formSelectedCityIds, setFormSelectedCityIds] = useState<string[]>([]);
  const [formActivities, setFormActivities] = useState<Activity[]>([]);

  // --- 筛选状态 ---
  const [citySearch, setCitySearch] = useState('');

  // --- 确认删除 ---
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // --- 表单错误 ---
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // --- 初始化 ---
  useEffect(() => {
    loadItineraries().catch(() => {});
    loadCities({ limit: 500 }).catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // --- 可用城市列表（API + 本地数据合并） ---
  const availableCities = useMemo(() => {
    const result = apiCities.map((c) => ({
      id: c.id,
      name: c.name,
      province: c.province,
    }));
    // 补上本地数据中缺失的
    const localIds = new Set(result.map((c) => c.id));
    cityData.forEach((c) => {
      if (!localIds.has(c.id)) {
        result.push({ id: c.id, name: c.name, province: c.province });
      }
    });
    return result;
  }, [apiCities]);

  // 过滤城市
  const filteredCities = useMemo(() => {
    if (!citySearch.trim()) return availableCities;
    const kw = citySearch.trim().toLowerCase();
    return availableCities.filter(
      (c) =>
        c.name.toLowerCase().includes(kw) ||
        c.province.toLowerCase().includes(kw)
    );
  }, [availableCities, citySearch]);

  // --- 视图切换 ---
  const showList = () => {
    setView('list');
    setCurrentItinerary(null);
    resetForm();
  };

  const showCreate = () => {
    setView('create');
    setCurrentItinerary(null);
    resetForm();
  };

  const showDetail = (id: string) => {
    loadItinerary(id).then(() => setView('detail'));
  };

  const resetForm = () => {
    setFormTitle('');
    setFormDays(3);
    setFormStartDate('');
    setFormEndDate('');
    setFormSelectedCityIds([]);
    setFormActivities([]);
    setFormErrors({});
    setCitySearch('');
  };

  // --- 城市选择 ---
  const toggleCity = (cityId: string) => {
    setFormSelectedCityIds((prev) =>
      prev.includes(cityId) ? prev.filter((id) => id !== cityId) : [...prev, cityId]
    );
  };

  // --- 表单验证 ---
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formTitle.trim()) errors.title = '请输入行程标题';
    if (formDays < 1) errors.days = '旅行天数至少 1 天';
    if (formDays > 30) errors.days = '旅行天数不能超过 30 天';
    if (formSelectedCityIds.length === 0) errors.cities = '请至少选择一个目的地';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // --- 提交表单 ---
  const handleSubmit = async () => {
    if (!validateForm()) return;

    // 如果选了开始日期，自动计算结束日期
    let endDate = formEndDate;
    if (formStartDate && !formEndDate) {
      const d = new Date(formStartDate);
      d.setDate(d.getDate() + formDays - 1);
      endDate = d.toISOString().split('T')[0];
    }

    await createItinerary({
      title: formTitle.trim(),
      cities: formSelectedCityIds,
      activities: formActivities,
      totalDays: formDays,
      startDate: formStartDate || undefined,
      endDate: endDate || undefined,
    });

    showList();
  };

  // --- 删除行程 ---
  const handleDelete = async (id: string) => {
    if (confirmDeleteId === id) {
      await deleteItinerary(id);
      setConfirmDeleteId(null);
      if (view === 'detail') showList();
    } else {
      setConfirmDeleteId(id);
      // 3 秒后自动取消确认
      setTimeout(() => setConfirmDeleteId(null), 3000);
    }
  };

  // --- 活动列表更新 ---
  const handleActivitiesChange = (newActivities: Activity[]) => {
    setFormActivities(newActivities);
  };

  // 详情页中更新活动（需要更新 currentItinerary）
  const handleDetailActivitiesChange = (newActivities: Activity[]) => {
    if (currentItinerary) {
      setCurrentItinerary({ ...currentItinerary, activities: newActivities });
    }
  };

  // --- 格式化日期 ---
  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  // ============================================================
  // 渲染：列表视图
  // ============================================================
  const renderList = () => (
    <div>
      {/* 页头 */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-stone-800">我的行程</h2>
          <p className="text-sm text-stone-500 mt-1">
            {itineraries.length > 0
              ? `共 ${itineraries.length} 个行程`
              : '还没有行程，创建你的第一个行程吧'}
          </p>
        </div>
        <button
          onClick={showCreate}
          className="flex items-center gap-2 px-4 sm:px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium rounded-xl shadow-md hover:shadow-lg transition-all duration-300 touch-target"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span className="hidden sm:inline">新建行程</span>
        </button>
      </div>

      {/* 加载中 */}
      {loading && itineraries.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-stone-400">
          <div className="animate-spin w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full mb-3" />
          <span className="text-sm">加载行程中...</span>
        </div>
      )}

      {/* 错误提示 */}
      {error && itineraries.length === 0 && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm mb-6">
          ⚠️ {error}
        </div>
      )}

      {/* 行程列表 */}
      {itineraries.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {itineraries.map((itinerary) => (
            <ItineraryCard
              key={itinerary.id}
              itinerary={itinerary}
              onView={showDetail}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* 空状态 */}
      {!loading && itineraries.length === 0 && !error && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="text-6xl mb-4">🗺️</div>
          <h3 className="text-lg font-semibold text-stone-600 mb-2">还没有行程</h3>
          <p className="text-stone-400 text-sm mb-6 max-w-xs">
            创建你的第一个旅行行程，规划行程、添加活动、记录美好回忆
          </p>
          <button
            onClick={showCreate}
            className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium rounded-xl shadow-md hover:shadow-lg transition-all duration-300"
          >
            开始创建行程
          </button>
        </div>
      )}

      {/* 删除确认 Toast */}
      {confirmDeleteId && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 bg-stone-800 text-white rounded-xl shadow-xl flex items-center gap-3 text-sm animate-slide-up">
          <span>确认删除此行程？</span>
          <button
            onClick={() => handleDelete(confirmDeleteId)}
            className="px-3 py-1 bg-red-500 rounded-lg text-xs font-medium hover:bg-red-600 transition-colors"
          >
            确认删除
          </button>
          <button
            onClick={() => setConfirmDeleteId(null)}
            className="px-3 py-1 bg-stone-600 rounded-lg text-xs font-medium hover:bg-stone-500 transition-colors"
          >
            取消
          </button>
        </div>
      )}
    </div>
  );

  // ============================================================
  // 渲染：创建表单视图
  // ============================================================
  const renderCreate = () => (
    <div>
      {/* 页头 */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={showList}
          className="p-2 rounded-lg text-stone-500 hover:bg-stone-100 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h2 className="text-2xl font-bold text-stone-800">新建行程</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 左侧：表单 */}
        <div className="lg:col-span-1 space-y-5">
          {/* 基本信息 */}
          <div className="card-adventure p-5">
            <h3 className="text-base font-semibold text-stone-700 mb-4">📝 基本信息</h3>

            <div className="space-y-4">
              {/* 标题 */}
              <div>
                <label className="block text-sm font-medium text-stone-600 mb-1">
                  行程标题 *
                </label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => {
                    setFormTitle(e.target.value);
                    if (formErrors.title) setFormErrors({ ...formErrors, title: '' });
                  }}
                  placeholder="例如：云南秘境 7 日游"
                  maxLength={50}
                  className={`w-full px-3 py-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 ${
                    formErrors.title ? 'border-red-300 bg-red-50' : 'border-stone-200'
                  }`}
                />
                {formErrors.title && (
                  <p className="mt-1 text-xs text-red-500">{formErrors.title}</p>
                )}
                <p className="mt-1 text-xs text-stone-400">{formTitle.length}/50</p>
              </div>

              {/* 旅行天数 */}
              <div>
                <label className="block text-sm font-medium text-stone-600 mb-1">
                  旅行天数 *
                </label>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setFormDays((d) => Math.max(1, d - 1))}
                    className="w-10 h-10 rounded-lg bg-stone-100 text-stone-600 font-bold hover:bg-stone-200 transition-colors"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    value={formDays}
                    onChange={(e) => {
                      const v = Math.max(1, Math.min(30, parseInt(e.target.value) || 1));
                      setFormDays(v);
                      if (formErrors.days) setFormErrors({ ...formErrors, days: '' });
                    }}
                    min={1}
                    max={30}
                    className="w-16 text-center px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                  <button
                    onClick={() => setFormDays((d) => Math.min(30, d + 1))}
                    className="w-10 h-10 rounded-lg bg-stone-100 text-stone-600 font-bold hover:bg-stone-200 transition-colors"
                  >
                    +
                  </button>
                  <span className="text-sm text-stone-500">天</span>
                </div>
                {formErrors.days && (
                  <p className="mt-1 text-xs text-red-500">{formErrors.days}</p>
                )}
              </div>

              {/* 日期范围 */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-stone-600 mb-1">
                    开始日期
                  </label>
                  <input
                    type="date"
                    value={formStartDate}
                    onChange={(e) => setFormStartDate(e.target.value)}
                    className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-600 mb-1">
                    结束日期
                  </label>
                  <input
                    type="date"
                    value={formEndDate}
                    onChange={(e) => setFormEndDate(e.target.value)}
                    className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 选择目的地 */}
          <div className="card-adventure p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-semibold text-stone-700">
                📍 目的地
                <span className="ml-2 text-xs font-normal text-stone-400">
                  已选 {formSelectedCityIds.length} 个
                </span>
              </h3>
            </div>

            {formErrors.cities && (
              <p className="mb-3 text-xs text-red-500">{formErrors.cities}</p>
            )}

            {/* 城市搜索 */}
            <div className="relative mb-3">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                value={citySearch}
                onChange={(e) => setCitySearch(e.target.value)}
                placeholder="搜索城市..."
                className="w-full pl-9 pr-3 py-2 border border-stone-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>

            {/* 已选城市标签 */}
            {formSelectedCityIds.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-3">
                {formSelectedCityIds.map((id) => {
                  const city = availableCities.find((c) => c.id === id);
                  return (
                    <span
                      key={id}
                      className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-medium"
                    >
                      {city?.name ?? id}
                      <button
                        onClick={() => toggleCity(id)}
                        className="ml-0.5 hover:text-red-500 transition-colors"
                      >
                        ×
                      </button>
                    </span>
                  );
                })}
              </div>
            )}

            {/* 城市列表 */}
            <div className="max-h-60 overflow-y-auto hide-scrollbar space-y-1 pr-1">
              {filteredCities.length === 0 && (
                <p className="text-xs text-stone-400 py-2 text-center">没有找到匹配的城市</p>
              )}
              {filteredCities.map((city) => {
                const isSelected = formSelectedCityIds.includes(city.id);
                return (
                  <button
                    key={city.id}
                    onClick={() => toggleCity(city.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all duration-150 ${
                      isSelected
                        ? 'bg-emerald-50 text-emerald-700 font-medium border border-emerald-200'
                        : 'text-stone-600 hover:bg-stone-50 border border-transparent'
                    }`}
                  >
                    <span>
                      {city.name}
                      <span className="ml-1 text-xs text-stone-400">{city.province}</span>
                    </span>
                    {isSelected && (
                      <svg className="w-4 h-4 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 提交按钮 */}
          <div className="flex gap-3">
            <button
              onClick={showList}
              className="flex-1 px-4 py-3 border border-stone-200 text-stone-600 font-medium rounded-xl hover:bg-stone-50 transition-colors"
            >
              取消
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex-1 px-4 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium rounded-xl shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? '保存中...' : '保存行程'}
            </button>
          </div>
        </div>

        {/* 右侧：活动编辑 */}
        <div className="lg:col-span-2">
          <div className="card-adventure p-5">
            <h3 className="text-base font-semibold text-stone-700 mb-5">
              📋 每日活动安排
              <span className="ml-2 text-xs font-normal text-stone-400">
                拖拽排序 · 点击编辑
              </span>
            </h3>
            <ItineraryTimeline
              activities={formActivities}
              totalDays={formDays}
              onActivitiesChange={handleActivitiesChange}
            />
          </div>
        </div>
      </div>
    </div>
  );

  // ============================================================
  // 渲染：详情视图
  // ============================================================
  const renderDetail = () => {
    if (!currentItinerary) {
      return (
        <div className="flex flex-col items-center justify-center py-20 text-stone-400">
          <div className="animate-spin w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full mb-3" />
          <span className="text-sm">加载行程详情...</span>
        </div>
      );
    }

    return (
      <div>
        {/* 页头 */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={showList}
              className="p-2 rounded-lg text-stone-500 hover:bg-stone-100 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div>
              <h2 className="text-2xl font-bold text-stone-800">
                {currentItinerary.title || '未命名行程'}
              </h2>
              <p className="text-sm text-stone-500 mt-0.5">
                {currentItinerary.totalDays}天 · {currentItinerary.cities?.length ?? 0}个城市 ·{' '}
                {(currentItinerary.activities?.length ?? 0)}个活动
              </p>
            </div>
          </div>
          <button
            onClick={() => handleDelete(currentItinerary.id)}
            className="px-4 py-2 text-red-500 hover:bg-red-50 rounded-lg text-sm font-medium transition-colors"
          >
            {confirmDeleteId === currentItinerary.id ? '确认删除？' : '删除行程'}
          </button>
        </div>

        {/* 行程概览 */}
        <div className="card-adventure p-5 mb-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-emerald-600">{currentItinerary.totalDays}</div>
              <div className="text-xs text-stone-500 mt-1">旅行天数</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-emerald-600">
                {currentItinerary.cities?.length ?? 0}
              </div>
              <div className="text-xs text-stone-500 mt-1">目的地</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-emerald-600">
                {currentItinerary.activities?.length ?? 0}
              </div>
              <div className="text-xs text-stone-500 mt-1">活动数</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-emerald-600">
                {currentItinerary.activities?.reduce((s, a) => s + (a.duration ?? 0), 0) ?? 0}
              </div>
              <div className="text-xs text-stone-500 mt-1">总时长(分)</div>
            </div>
          </div>

          {/* 城市标签 */}
          {currentItinerary.cities && currentItinerary.cities.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-stone-100">
              {currentItinerary.cities.map((city) => (
                <span
                  key={city.id}
                  className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-sm font-medium"
                >
                  {city.name}
                </span>
              ))}
            </div>
          )}

          {/* 日期范围 */}
          {currentItinerary.startDate && (
            <div className="mt-3 text-xs text-stone-400">
              📅 {formatDate(currentItinerary.startDate)}
              {currentItinerary.endDate && ` → ${formatDate(currentItinerary.endDate)}`}
            </div>
          )}
        </div>

        {/* 活动编辑区 */}
        <div className="card-adventure p-5">
          <h3 className="text-base font-semibold text-stone-700 mb-5">
            📋 活动安排
            <span className="ml-2 text-xs font-normal text-stone-400">
              拖拽排序 · 点击编辑
            </span>
          </h3>
          <ItineraryTimeline
            activities={currentItinerary.activities ?? []}
            totalDays={currentItinerary.totalDays}
            onActivitiesChange={handleDetailActivitiesChange}
          />
        </div>
      </div>
    );
  };

  // ============================================================
  // 主渲染
  // ============================================================
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
        {view === 'list' && renderList()}
        {view === 'create' && renderCreate()}
        {view === 'detail' && renderDetail()}
      </div>
    </div>
  );
};

export default ItineraryPage;
