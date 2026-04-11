import React from 'react';

interface SkeletonProps {
  width?: string;
  height?: string;
  rounded?: string;
  className?: string;
}

/**
 * 骨架屏 - 加载状态占位
 */
const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = '1rem',
  rounded = 'rounded-md',
  className = '',
}) => (
  <div
    className={`skeleton ${rounded} ${className}`}
    style={{ width, height }}
  />
);

/**
 * 骨架屏 - 卡片加载占位
 */
export const SkeletonCard: React.FC<{ count?: number }> = ({ count = 3 }) => (
  <div className="space-y-4">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="bg-white rounded-xl p-6 shadow-md">
        <div className="flex items-start gap-4">
          <div className="w-8 h-8 rounded-full skeleton" />
          <div className="flex-1 space-y-3">
            <div className="h-5 w-3/4 skeleton" />
            <div className="h-4 w-full skeleton" />
            <div className="h-4 w-1/2 skeleton" />
          </div>
          <div className="w-16 h-6 rounded-full skeleton" />
        </div>
      </div>
    ))}
  </div>
);

/**
 * 骨架屏 - 网格卡片加载占位
 */
export const SkeletonGrid: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="bg-white rounded-xl p-5 shadow-md space-y-4">
        <div className="h-5 w-3/4 skeleton" />
        <div className="flex gap-4">
          <div className="h-4 w-20 skeleton" />
          <div className="h-4 w-24 skeleton" />
          <div className="h-4 w-20 skeleton" />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          <div className="h-5 w-16 rounded-full skeleton" />
          <div className="h-5 w-20 rounded-full skeleton" />
          <div className="h-5 w-14 rounded-full skeleton" />
        </div>
        <div className="h-10 w-full rounded-lg skeleton" />
      </div>
    ))}
  </div>
);

/**
 * 骨架屏 - 地图加载占位
 */
export const SkeletonMap: React.FC = () => (
  <div className="bg-white rounded-2xl shadow-lg p-6">
    <div className="flex items-center justify-between mb-6">
      <div className="space-y-2">
        <div className="h-7 w-48 skeleton" />
        <div className="h-4 w-64 skeleton" />
      </div>
    </div>
    <div className="rounded-xl overflow-hidden" style={{ height: '400px' }}>
      <div className="w-full h-full bg-stone-100 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-stone-400 text-sm">地图加载中...</p>
        </div>
      </div>
    </div>
    <div className="flex flex-wrap gap-4 mt-4 justify-center">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full skeleton" />
          <div className="h-4 w-16 skeleton" />
        </div>
      ))}
    </div>
  </div>
);

/**
 * 骨架屏 - 筛选面板加载占位
 */
export const SkeletonFilter: React.FC = () => (
  <div className="bg-white rounded-2xl shadow-lg p-6 space-y-6">
    <div className="h-6 w-32 skeleton" />
    <div className="flex flex-wrap gap-2">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="h-8 w-20 rounded-lg skeleton" />
      ))}
    </div>
    <div className="h-12 w-full rounded-lg skeleton" />
  </div>
);

export default Skeleton;
