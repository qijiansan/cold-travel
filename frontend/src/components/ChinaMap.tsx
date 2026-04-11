import React, { useState, useEffect, useRef } from 'react';
import { heatLevelColors, heatLevelLabels, CityData } from '../data/cityData';
import * as echarts from 'echarts';
import { SkeletonMap } from './Skeleton';

interface ChinaMapProps {
  onCityClick?: (city: CityData) => void;
  cities?: CityData[];
}

const ChinaMap: React.FC<ChinaMapProps> = ({
  onCityClick,
  cities,
}) => {
  const [selectedCity, setSelectedCity] = useState<CityData | null>(null);
  const [mapLoaded, setMapLoaded] = useState<boolean>(false);
  const [mapError, setMapError] = useState<boolean>(false);
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  // 使用传入的城市数据或默认过滤
  const displayCities = cities || [];

  // 检测是否为移动端
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  useEffect(() => {
    if (!chartRef.current) return;

    chartInstance.current = echarts.init(chartRef.current);

    // 加载中国地图
    const loadMap = async () => {
      try {
        console.log('[ChinaMap] 开始加载地图...');
        const response = await fetch('/china-full-map.json', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' }
        });
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const text = await response.text();
        console.log('[ChinaMap] 地图文件大小:', text.length, 'bytes');
        
        const chinaJson = JSON.parse(text);
        console.log('[ChinaMap] 地图解析成功，features:', chinaJson.features?.length || 'N/A');
        
        echarts.registerMap('china', chinaJson);
        setMapLoaded(true);
        console.log('[ChinaMap] 地图注册成功');
      } catch (err) {
        console.error('[ChinaMap] 加载地图失败:', err);
        setMapError(true);
        
        // 备用简化地图
        const simpleChina = {
          type: 'FeatureCollection',
          features: [{
            type: 'Feature',
            properties: { name: '中国' },
            geometry: {
              type: 'Polygon',
              coordinates: [[[73, 18], [135, 18], [135, 53], [73, 53], [73, 18]]]
            }
          }]
        };
        echarts.registerMap('china', simpleChina as any);
        setMapLoaded(true);
        console.log('[ChinaMap] 使用备用简化地图');
      }
    };

    loadMap();

    const handleResize = () => {
      chartInstance.current?.resize();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chartInstance.current?.dispose();
      chartInstance.current = null;
    };
  }, []);

  // 更新地图数据
  useEffect(() => {
    if (!chartInstance.current || !mapLoaded) return;

    const scatterData = displayCities.map(city => ({
      name: city.name,
      value: [...city.coordinates, city.heatLevel],
      itemStyle: {
        color: heatLevelColors[city.heatLevel as 1 | 2 | 3 | 4 | 5]
      },
      city: city
    }));

    // 移动端优化：更大的散点、禁用部分交互
    const symbolSize = isMobile
      ? (val: number[]) => 12 + val[2] * 4  // 更大的标记点
      : (val: number[]) => 8 + val[2] * 3;

    const option = {
      backgroundColor: '#f5f5f4',
      tooltip: {
        trigger: 'item',
        formatter: (params: any) => {
          if (params.componentType === 'series' && params.seriesType === 'scatter') {
            const city = params.data.city;
            return `<div style="padding: 8px; max-width: 200px;">
              <strong style="font-size: 14px;">${city.name}</strong>
              <br/><span style="color: #78716c;">${city.province}</span>
              <br/><span style="font-size: 12px; color: #57534e;">${city.description}</span>
              ${city.bestSeason ? `<br/><span style="color: #059669;">最佳季节: ${city.bestSeason}</span>` : ''}
              ${city.avgCost ? `<br/><span style="color: #f59e0b;">预估花费: ¥${city.avgCost}</span>` : ''}
              <br/><span style="color: ${heatLevelColors[city.heatLevel as 1 | 2 | 3 | 4 | 5]};">●</span> ${heatLevelLabels[city.heatLevel as 1 | 2 | 3 | 4 | 5]}
            </div>`;
          }
          return '';
        }
      },
      geo: {
        map: 'china',
        roam: true,
        zoom: isMobile ? 1.0 : 1.2,  // 移动端默认缩放稍小
        center: [105, 35],
        label: { show: false },
        itemStyle: {
          areaColor: '#d1fae5',
          borderColor: '#10b981',
          borderWidth: 1
        },
        emphasis: {
          itemStyle: {
            areaColor: '#6ee7b7'
          }
        },
        // 移动端触摸优化
        silent: false,
      },
      series: [{
        type: 'scatter',
        coordinateSystem: 'geo',
        data: scatterData,
        symbolSize: symbolSize,
        label: {
          show: false
        },
        emphasis: {
          label: {
            show: true,
            formatter: '{b}',
            position: 'top',
            color: '#1c1917',
            fontSize: isMobile ? 14 : 12
          },
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(0, 0, 0, 0.3)'
          }
        },
        // 标记点脉冲动画（仅在减少动画偏好未设置时）
        animation: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      }],
      // 移动端工具栏优化
      toolbox: isMobile ? undefined : {
        show: true,
        feature: {
          restore: { title: '还原' },
          saveAsImage: { title: '保存' },
        },
        right: 20,
        top: 10,
        iconStyle: {
          borderColor: '#059669',
        },
      },
    };

    chartInstance.current.setOption(option);

    // 点击事件
    chartInstance.current.on('click', (params: any) => {
      if (params.componentType === 'series' && params.data?.city) {
        setSelectedCity(params.data.city);
        onCityClick?.(params.data.city);
      }
    });

  }, [displayCities, mapLoaded, onCityClick, isMobile]);

  return (
    <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6">
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <div>
          <h3 className="text-lg sm:text-xl font-bold text-stone-800 flex items-center gap-2">
            <span className="text-xl sm:text-2xl">🗺️</span>
            中国冷门旅行地图
          </h3>
          <p className="text-stone-500 text-xs sm:text-sm mt-1">
            点击城市查看详细信息（可缩放、拖拽）
          </p>
        </div>
      </div>

      {/* ECharts 地图 - 骨架屏加载状态 */}
      {!mapLoaded ? (
        <SkeletonMap />
      ) : mapError ? (
        <div className="rounded-xl overflow-hidden bg-stone-100 flex items-center justify-center" style={{ height: isMobile ? '300px' : '500px' }}>
          <div className="text-center p-6">
            <p className="text-stone-500 mb-3">⚠️ 地图加载失败</p>
            <p className="text-stone-400 text-sm mb-4">显示 {displayCities.length} 个目的地列表</p>
            <div className="flex flex-wrap gap-2 justify-center max-h-60 overflow-y-auto">
              {displayCities.slice(0, 20).map(city => (
                <button
                  key={city.id}
                  onClick={() => {
                    setSelectedCity(city);
                    onCityClick?.(city);
                  }}
                  className="px-3 py-2 rounded-lg text-sm font-medium transition-colors touch-target"
                  style={{
                    backgroundColor: heatLevelColors[city.heatLevel as 1 | 2 | 3 | 4 | 5] + '20',
                    color: heatLevelColors[city.heatLevel as 1 | 2 | 3 | 4 | 5],
                  }}
                >
                  {city.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div 
          ref={chartRef} 
          className="china-map-container rounded-xl" 
          style={{ width: '100%', height: isMobile ? '300px' : '500px' }} 
        />
      )}

      {/* 图例 */}
      <div className="flex flex-wrap gap-3 sm:gap-4 mt-4 justify-center">
        {[1, 2, 3, 4, 5].map(level => (
          <div key={level} className="flex items-center gap-2">
            <div 
              className="w-3 h-3 sm:w-4 sm:h-4 rounded-full" 
              style={{ backgroundColor: heatLevelColors[level as 1 | 2 | 3 | 4 | 5] }}
            />
            <span className="text-xs sm:text-sm text-stone-600">
              {heatLevelLabels[level as 1 | 2 | 3 | 4 | 5]}
            </span>
          </div>
        ))}
      </div>
      <p className="text-center text-stone-400 text-xs sm:text-sm mt-2">
        共 {displayCities.length} 个旅行目的地
      </p>

      {/* 选中城市详情 */}
      {selectedCity && (
        <div className="bg-stone-50 rounded-xl p-4 mt-4 sm:mt-6 border border-stone-200 anim-slide-up">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <h4 className="text-base sm:text-lg font-bold text-stone-800">{selectedCity.name}</h4>
              <p className="text-stone-500 text-sm">{selectedCity.province}</p>
              <p className="text-stone-600 mt-2 text-sm">{selectedCity.description}</p>
              
              {/* 详细信息 */}
              <div className="flex flex-wrap gap-3 sm:gap-4 mt-3">
                {selectedCity.bestSeason && (
                  <div className="text-sm">
                    <span className="text-stone-400">最佳季节:</span>
                    <span className="text-emerald-600 ml-1">{selectedCity.bestSeason}</span>
                  </div>
                )}
                {selectedCity.avgCost && (
                  <div className="text-sm">
                    <span className="text-stone-400">预估花费:</span>
                    <span className="text-amber-600 ml-1">¥{selectedCity.avgCost}/人</span>
                  </div>
                )}
              </div>

              {/* 标签 */}
              {selectedCity.tags && selectedCity.tags.length > 0 && (
                <div className="flex gap-2 mt-3 flex-wrap">
                  {selectedCity.tags.map((tag, i) => (
                    <span key={i} className="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs rounded">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
            
            <div className="text-right flex-shrink-0 ml-3">
              <div
                className="px-3 py-1 rounded-full text-white text-xs sm:text-sm font-medium inline-block mb-2"
                style={{ backgroundColor: heatLevelColors[selectedCity.heatLevel as 1 | 2 | 3 | 4 | 5] }}
              >
                {heatLevelLabels[selectedCity.heatLevel as 1 | 2 | 3 | 4 | 5]}
              </div>
              <button
                onClick={() => setSelectedCity(null)}
                className="text-stone-400 hover:text-stone-600 text-sm touch-target"
              >
                关闭 ✕
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChinaMap;
