// ============================================================
// 行程时间线组件 - 展示每日活动，支持拖拽排序和编辑
// ============================================================

import React, { useState } from 'react';
import type { Activity } from '../types';

interface ItineraryTimelineProps {
  activities: Activity[];
  totalDays: number;
  onActivitiesChange: (activities: Activity[]) => void;
}

const ACTIVITY_TYPES = [
  { value: 'transport', label: '交通', icon: '🚗' },
  { value: 'accommodation', label: '住宿', icon: '🏨' },
  { value: 'attraction', label: '景点', icon: '🏞️' },
  { value: 'dining', label: '餐饮', icon: '🍜' },
  { value: 'shopping', label: '购物', icon: '🛍️' },
  { value: 'other', label: '其他', icon: '📌' },
] as const;

const ItineraryTimeline: React.FC<ItineraryTimelineProps> = ({
  activities,
  totalDays,
  onActivitiesChange,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Activity>>({});
  const [dragId, setDragId] = useState<string | null>(null);

  // 按 dayIndex 分组
  const activitiesByDay = Array.from({ length: totalDays }, (_, i) => {
    const dayActivities = activities.filter((a) => a.dayIndex === i + 1);
    dayActivities.sort((a, b) => {
      const idxA = activities.indexOf(a);
      const idxB = activities.indexOf(b);
      return idxA - idxB;
    });
    return { day: i + 1, activities: dayActivities };
  });

  // 添加活动
  const handleAddActivity = (dayIndex: number) => {
    const newActivity: Activity = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      type: 'attraction',
      name: '',
      duration: 60,
      description: '',
      dayIndex,
    };
    onActivitiesChange([...activities, newActivity]);
    setEditingId(newActivity.id);
    setEditForm(newActivity);
  };

  // 删除活动
  const handleDeleteActivity = (id: string) => {
    onActivitiesChange(activities.filter((a) => a.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setEditForm({});
    }
  };

  // 开始编辑
  const handleStartEdit = (activity: Activity) => {
    setEditingId(activity.id);
    setEditForm({ ...activity });
  };

  // 保存编辑
  const handleSaveEdit = () => {
    if (!editingId) return;
    const updated = activities.map((a) =>
      a.id === editingId ? { ...a, ...editForm } : a
    );
    onActivitiesChange(updated);
    setEditingId(null);
    setEditForm({});
  };

  // 取消编辑
  const handleCancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  // 拖拽排序
  const handleDragStart = (id: string) => {
    setDragId(id);
  };

  const handleDragOver = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!dragId || dragId === targetId) return;

    const dragIdx = activities.findIndex((a) => a.id === dragId);
    const targetIdx = activities.findIndex((a) => a.id === targetId);
    if (dragIdx === -1 || targetIdx === -1) return;

    const newActivities = [...activities];
    const [dragged] = newActivities.splice(dragIdx, 1);
    newActivities.splice(targetIdx, 0, dragged);
    onActivitiesChange(newActivities);
  };

  const handleDragEnd = () => {
    setDragId(null);
  };

  // 获取活动类型的图标
  const getActivityIcon = (type: string) => {
    return ACTIVITY_TYPES.find((t) => t.value === type)?.icon ?? '📌';
  };

  const getActivityLabel = (type: string) => {
    return ACTIVITY_TYPES.find((t) => t.value === type)?.label ?? '其他';
  };

  // 编辑表单
  const EditForm: React.FC<{ activity: Partial<Activity> }> = ({ activity }) => (
    <div className="p-4 bg-stone-50 rounded-lg border border-stone-200 space-y-3">
      <div>
        <label className="block text-sm font-medium text-stone-600 mb-1">活动名称 *</label>
        <input
          type="text"
          value={activity.name ?? ''}
          onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
          placeholder="输入活动名称"
          className="w-full px-3 py-2 border border-stone-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-stone-600 mb-1">活动类型</label>
          <select
            value={activity.type ?? 'attraction'}
            onChange={(e) => setEditForm({ ...editForm, type: e.target.value as Activity['type'] })}
            className="w-full px-3 py-2 border border-stone-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm"
          >
            {ACTIVITY_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.icon} {t.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-600 mb-1">时长（分钟）</label>
          <input
            type="number"
            value={activity.duration ?? 60}
            onChange={(e) => setEditForm({ ...editForm, duration: Math.max(0, parseInt(e.target.value) || 0) })}
            min={0}
            className="w-full px-3 py-2 border border-stone-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-stone-600 mb-1">描述</label>
        <textarea
          value={activity.description ?? ''}
          onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
          placeholder="可选的活动描述"
          rows={2}
          className="w-full px-3 py-2 border border-stone-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm resize-none"
        />
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={handleSaveEdit}
          disabled={!activity.name?.trim()}
          className="px-4 py-2 bg-emerald-500 text-white text-sm font-medium rounded-lg hover:bg-emerald-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          保存
        </button>
        <button
          onClick={handleCancelEdit}
          className="px-4 py-2 text-stone-500 text-sm font-medium hover:text-stone-700 transition-colors"
        >
          取消
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {activitiesByDay.map(({ day, activities: dayActs }) => (
        <div key={day} className="animate-fade-in">
          {/* 日标题 */}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold text-sm shadow-md">
              D{day}
            </div>
            <div className="flex-1">
              <h3 className="text-base font-semibold text-stone-800">第 {day} 天</h3>
              <p className="text-xs text-stone-400">
                {dayActs.length} 个活动
                {dayActs.length > 0 &&
                  ` · ${dayActs.reduce((sum, a) => sum + (a.duration ?? 0), 0)} 分钟`}
              </p>
            </div>
            <button
              onClick={() => handleAddActivity(day)}
              className="p-2 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors"
              title="添加活动"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>

          {/* 活动列表 */}
          {dayActs.length === 0 ? (
            <div className="ml-5 p-4 border-2 border-dashed border-stone-200 rounded-lg text-center text-stone-400 text-sm">
              暂无活动，点击上方 + 添加
            </div>
          ) : (
            <div className="ml-5 space-y-3">
              {dayActs.map((activity, idx) => {
                const isEditing = editingId === activity.id;
                const isDragging = dragId === activity.id;
                return (
                  <div key={activity.id} className="relative">
                    {/* 时间线节点 */}
                    <div className="absolute left-0 top-0 bottom-0 w-px bg-stone-200" />
                    <div
                      className={`absolute left-0 top-4 w-3 h-3 rounded-full border-2 border-white shadow-sm ${
                        isDragging
                          ? 'bg-amber-400'
                          : activity.type === 'transport'
                          ? 'bg-blue-400'
                          : activity.type === 'accommodation'
                          ? 'bg-purple-400'
                          : activity.type === 'attraction'
                          ? 'bg-emerald-400'
                          : activity.type === 'dining'
                          ? 'bg-orange-400'
                          : activity.type === 'shopping'
                          ? 'bg-pink-400'
                          : 'bg-stone-400'
                      }`}
                      style={{ transform: 'translateX(-5.5px)' }}
                    />

                    {/* 活动内容 */}
                    <div
                      className={`ml-4 p-3 rounded-lg border transition-all duration-150 ${
                        isDragging
                          ? 'opacity-50 bg-stone-100 border-stone-200'
                          : isEditing
                          ? 'border-emerald-300 bg-emerald-50/30'
                          : 'border-stone-100 bg-white hover:border-stone-200 hover:shadow-sm'
                      }`}
                      draggable
                      onDragStart={() => handleDragStart(activity.id)}
                      onDragOver={(e) => handleDragOver(e, activity.id)}
                      onDragEnd={handleDragEnd}
                    >
                      {isEditing ? (
                        <EditForm activity={editForm} />
                      ) : (
                        <div className="flex items-start gap-3">
                          {/* 拖拽手柄 */}
                          <div className="mt-0.5 text-stone-300 cursor-grab active:cursor-grabbing select-none">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 16 16">
                              <circle cx="5" cy="3" r="1.5" />
                              <circle cx="11" cy="3" r="1.5" />
                              <circle cx="5" cy="8" r="1.5" />
                              <circle cx="11" cy="8" r="1.5" />
                              <circle cx="5" cy="13" r="1.5" />
                              <circle cx="11" cy="13" r="1.5" />
                            </svg>
                          </div>

                          {/* 活动序号 */}
                          <span className="text-xs text-stone-400 w-6 flex-shrink-0 pt-0.5">
                            {idx + 1}
                          </span>

                          {/* 活动信息 */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-base">{getActivityIcon(activity.type)}</span>
                              <span className="font-medium text-stone-800">
                                {activity.name || (
                                  <span className="text-stone-400 italic">未命名活动</span>
                                )}
                              </span>
                              <span className="text-xs px-1.5 py-0.5 bg-stone-100 text-stone-500 rounded">
                                {getActivityLabel(activity.type)}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-stone-400">
                              {activity.duration ? (
                                <span>⏱️ {activity.duration} 分钟</span>
                              ) : null}
                              {activity.description ? (
                                <span className="truncate">{activity.description}</span>
                              ) : null}
                            </div>
                          </div>

                          {/* 操作按钮 */}
                          <div className="flex items-center gap-1 flex-shrink-0">
                            <button
                              onClick={() => handleStartEdit(activity)}
                              className="p-1.5 rounded-md text-stone-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                              title="编辑"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleDeleteActivity(activity.id)}
                              className="p-1.5 rounded-md text-stone-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                              title="删除"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default ItineraryTimeline;
