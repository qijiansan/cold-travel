import React, { useState, useEffect, useRef } from 'react';
import { heatLevelColors, heatLevelLabels, CityData, cityData } from '../data/cityData';
import * as echarts from 'echarts';

interface ChinaMapProps {
  onCityClick?: (city: CityData) => void;
  heatLevelFilter?: number[];
}

const ChinaMap: React.FC<ChinaMapProps> = ({
  onCityClick,
  heatLevelFilter,
}) => {
  const [selectedCity, setSelectedCity] = useState<CityData | null>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  const filteredCities = cityData.filter(
    city => !heatLevelFilter || heatLevelFilter.includes(city.heatLevel)
  );

  const handleCityClick = (city: CityData) => {
    setSelectedCity(city);
    onCityClick?.(city);
  };

  useEffect(() => {
    if (!chartRef.current) return;

    chartInstance.current = echarts.init(chartRef.current);

    // 准备散点数据
    const scatterData = filteredCities.map(city => ({
      name: city.name,
      value: [...city.coordinates, city.heatLevel],
      itemStyle: {
        color: heatLevelColors[city.heatLevel as 1 | 2 | 3 | 4 | 5]
      },
      city: city
    }));

    const option = {
      backgroundColor: '#f5f5f4',
      tooltip: {
        trigger: 'item',
        formatter: (params: any) => {
          if (params.componentType === 'series' && params.seriesType === 'scatter') {
            const city = params.data.city;
            return `<div style="padding: 8px;">
              <strong style="font-size: 14px;">${city.name}</strong><br/>
              <span style="color: #78716c;">${city.province}</span><br/>
              <span style="font-size: 12px; color: #57534e;">${city.description}</span><br/>
              <span style="color: ${heatLevelColors[city.heatLevel as 1 | 2 | 3 | 4 | 5]};">●</span> ${heatLevelLabels[city.heatLevel as 1 | 2 | 3 | 4 | 5]}
            </div>`;
          }
          return '';
        }
      },
      geo: {
        map: 'china',
        roam: true,
        zoom: 1.2,
        center: [105, 35],
        label: { 
          show: false 
        },
        itemStyle: {
          areaColor: '#d1fae5',
          borderColor: '#10b981',
          borderWidth: 1
        },
        emphasis: {
          itemStyle: {
            areaColor: '#6ee7b7'
          }
        }
      },
      series: [{
        type: 'scatter',
        coordinateSystem: 'geo',
        data: scatterData,
        symbolSize: (val: number[]) => 6 + val[2] * 2,
        label: {
          show: false
        },
        emphasis: {
          label: {
            show: true,
            formatter: '{b}',
            position: 'top',
            color: '#1c1917'
          },
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(0, 0, 0, 0.3)'
          }
        }
      }]
    };

    // 加载中国地图（使用本地文件，避免外部 API 403 错误）
    fetch('/china-full-map.json')
      .then(response => response.json())
      .then(chinaJson => {
        echarts.registerMap('china', chinaJson);
        chartInstance.current?.setOption(option);
      })
      .catch(err => {
        console.error('加载地图失败:', err);
        // 备用：使用简化地图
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
        chartInstance.current?.setOption(option);
      });

    chartInstance.current.on('click', (params: any) => {
      if (params.componentType === 'series' && params.data?.city) {
        handleCityClick(params.data.city);
      }
    });

    const handleResize = () => {
      chartInstance.current?.resize();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chartInstance.current?.dispose();
    };
  }, [filteredCities]);

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-stone-800 flex items-center gap-2">
            <span className="text-2xl">🗺️</span>
            中国冷门旅行地图
          </h3>
          <p className="text-stone-500 text-sm mt-1">点击城市查看详细信息（可缩放、拖拽）</p>
        </div>
      </div>

      {/* ECharts 地图 */}
      <div ref={chartRef} className="china-map-container" style={{ width: '100%', height: '500px', borderRadius: '12px' }} />

      {/* 图例 */}
      <div className="flex flex-wrap gap-4 mt-4 justify-center">
        {[1, 2, 3, 4, 5].map(level => (
          <div key={level} className="flex items-center gap-2">
            <div 
              className="w-4 h-4 rounded-full" 
              style={{ backgroundColor: heatLevelColors[level as 1 | 2 | 3 | 4 | 5] }}
            />
            <span className="text-sm text-stone-600">{heatLevelLabels[level as 1 | 2 | 3 | 4 | 5]}</span>
          </div>
        ))}
      </div>
      <p className="text-center text-stone-400 text-sm mt-2">共 {filteredCities.length} 个冷门旅行目的地</p>

      {/* 选中城市详情 */}
      {selectedCity && (
        <div className="bg-stone-50 rounded-xl p-4 mt-6">
          <div className="flex items-start justify-between">
            <div>
              <h4 className="text-lg font-bold text-stone-800">{selectedCity.name}</h4>
              <p className="text-stone-500 text-sm">{selectedCity.province}</p>
              <p className="text-stone-600 mt-2">{selectedCity.description}</p>
              <div className="flex gap-2 mt-3">
                {selectedCity.tags?.map((tag, i) => (
                  <span key={i} className="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs rounded">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <div className="text-right">
              <div
                className="px-3 py-1 rounded-full text-white text-sm font-medium inline-block mb-2"
                style={{ backgroundColor: heatLevelColors[selectedCity.heatLevel as 1 | 2 | 3 | 4 | 5] }}
              >
                {heatLevelLabels[selectedCity.heatLevel as 1 | 2 | 3 | 4 | 5]}
              </div>
              {selectedCity.bestSeason && (
                <p className="text-stone-500 text-sm">最佳季节：{selectedCity.bestSeason}</p>
              )}
              {selectedCity.avgCost && (
                <p className="text-stone-500 text-sm">预估花费：¥{selectedCity.avgCost}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChinaMap;