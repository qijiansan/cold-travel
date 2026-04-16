import React, { useState, useEffect, useRef, useMemo } from 'react';
import { heatLevelColors, heatLevelLabels, CityData } from '../data/cityData';

// 声明全局 echarts (从 CDN 加载)
declare global {
  interface Window {
    echarts: any;
  }
}
const echarts = window.echarts;

// 省份简称 → GeoJSON 全称映射
const PROVINCE_ALIAS: Record<string, string> = {
  '西藏': '西藏自治区',
  '新疆': '新疆维吾尔自治区',
  '广西': '广西壮族自治区',
  '内蒙古': '内蒙古自治区',
  '宁夏': '宁夏回族自治区',
  '香港': '香港特别行政区',
  '澳门': '澳门特别行政区',
};

// 双向映射
function toGeoName(name: string): string {
  return PROVINCE_ALIAS[name] || name;
}

function fromGeoName(name: string): string {
  for (const [short, full] of Object.entries(PROVINCE_ALIAS)) {
    if (full === name) return short;
  }
  return name;
}

interface RoutePoint {
  coordinates: [number, number];
  name: string;
  order: number;
}

interface ChinaMapProps {
  onCityClick?: (city: CityData) => void;
  cities?: CityData[];
  showRoute?: boolean;
  routePoints?: RoutePoint[];
  routeColor?: string;
  selectedProvince?: string | null;
  onProvinceChange?: (province: string | null) => void;
}

const ChinaMap: React.FC<ChinaMapProps> = ({
  onCityClick,
  cities,
  showRoute = false,
  routePoints = [],
  routeColor = '#ef4444',
  selectedProvince = null,
  onProvinceChange,
}) => {
  const [selectedCity, setSelectedCity] = useState<CityData | null>(null);
  const [mapLoaded, setMapLoaded] = useState<boolean>(false);
  const [mapError, setMapError] = useState<boolean>(false);
  const [provincesData, setProvincesData] = useState<any | null>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<any | null>(null);
  const isMobileRef = useRef<boolean>(false);

  const displayCities = cities || [];

  // 提取所有不重复的省份，按城市数量排序
  const availableProvinces = useMemo(() => {
    if (!displayCities || displayCities.length === 0) return [];
    const provinceMap = new Map<string, number>();
    const overseasCities = new Set<string>();
    
    // 中国省份列表
    const cnProvinces = ['北京市', '上海市', '天津市', '重庆市', '河北省', '山西省', '内蒙古', '辽宁省', '吉林省', '黑龙江省', '江苏省', '浙江省', '安徽省', '福建省', '江西省', '山东省', '河南省', '湖北省', '湖南省', '广东省', '广西壮族自治区', '海南省', '四川省', '贵州省', '云南省', '西藏自治区', '陕西省', '甘肃省', '青海省', '宁夏回族自治区', '新疆维吾尔自治区', '台湾', '香港', '澳门'];
    
    displayCities.forEach(city => {
      if (!city.province) return;
      // 海外城市归类为"海外"
      if (!cnProvinces.includes(city.province)) {
        overseasCities.add(city.province);
      } else {
        const count = provinceMap.get(city.province) || 0;
        provinceMap.set(city.province, count + 1);
      }
    });
    
    // 添加海外选项
    const result = Array.from(provinceMap.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name]) => name);
    
    if (overseasCities.size > 0) {
      result.unshift('海外');
    }
    
    return result;
  }, [displayCities]);

  useEffect(() => {
    isMobileRef.current = typeof window !== 'undefined' && window.innerWidth < 768;
  }, []);

  // 加载省份 GeoJSON 数据
  useEffect(() => {
    const loadProvincesData = async () => {
      try {
        const response = await fetch('/provinces.json');
        if (!response.ok) throw new Error('Failed to load provinces data');
        const data = await response.json();
        setProvincesData(data);
        console.log('[ChinaMap] 省份数据加载成功:', data.features?.length || 'N/A', '个省份');
      } catch (err) {
        console.error('[ChinaMap] 加载省份数据失败:', err);
      }
    };
    loadProvincesData();
  }, []);

  // 初始化状态 ref，防止 React StrictMode 双重执行
  const initRef = useRef(false);

  // 初始化地图
  useEffect(() => {
    if (!chartRef.current) return;
    if (initRef.current) return;
    initRef.current = true;

    const initChart = async () => {
      for (let i = 0; i < 20; i++) {
        if (typeof echarts !== 'undefined') break;
        await new Promise(r => setTimeout(r, 500));
      }

      if (typeof echarts === 'undefined') {
        console.error('[ChinaMap] echarts 加载超时');
        setMapError(true);
        return;
      }

      chartInstance.current = echarts.init(chartRef.current);

      try {
        const response = await fetch('/china-full-map.json', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' }
        });

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const text = await response.text();
        const chinaJson = JSON.parse(text);
        echarts.registerMap('china', chinaJson);
        setMapLoaded(true);
        console.log('[ChinaMap] 全国地图注册成功');
      } catch (err) {
        console.error('[ChinaMap] 加载地图失败:', err);
        setMapError(true);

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
      }
    };

    initChart();

    const handleResize = () => chartInstance.current?.resize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (chartInstance.current) {
        chartInstance.current.dispose();
        chartInstance.current = null;
      }
      initRef.current = false;
    };
  }, []);

  const scatterData = useMemo(() => {
    return displayCities.map(city => ({
      name: city.name,
      value: [...city.coordinates, city.heatLevel],
      itemStyle: { color: heatLevelColors[city.heatLevel as 1 | 2 | 3 | 4 | 5] },
      city: city
    }));
  }, [displayCities]);

  const routeLineData = useMemo(() => {
    if (!showRoute || routePoints.length < 2) return [];
    const sortedPoints = [...routePoints].sort((a, b) => a.order - b.order);
    const lines = [];
    for (let i = 0; i < sortedPoints.length - 1; i++) {
      lines.push({
        coords: [sortedPoints[i].coordinates, sortedPoints[i + 1].coordinates],
        lineStyle: {
          color: routeColor, width: 3, curveness: 0.2, opacity: 0.8, type: 'dashed'
        }
      });
    }
    return lines;
  }, [showRoute, routePoints, routeColor]);

  // ===== 核心渲染函数 =====
  const renderMap = (isProvinceView: boolean) => {
    if (!chartInstance.current || !mapLoaded) return;

    const isMobile = isMobileRef.current;
    const symbolSize = isMobile
      ? (val: number[]) => 12 + val[2] * 4
      : (val: number[]) => 8 + val[2] * 3;

    // 城市过滤
    let filteredScatter = scatterData;
    if (isProvinceView && selectedProvince) {
      if (selectedProvince === '海外') {
        // 海外城市：排除中国省份
        const cnProvinces = ['北京市', '上海市', '天津市', '重庆市', '河北省', '山西省', '内蒙古', '辽宁省', '吉林省', '黑龙江省', '江苏省', '浙江省', '安徽省', '福建省', '江西省', '山东省', '河南省', '湖北省', '湖南省', '广东省', '广西壮族自治区', '海南省', '四川省', '贵州省', '云南省', '西藏自治区', '陕西省', '甘肃省', '青海省', '宁夏回族自治区', '新疆维吾尔自治区', '台湾', '香港', '澳门'];
        filteredScatter = scatterData.filter(item => !cnProvinces.includes(item.city.province));
      } else {
        const geoName = toGeoName(selectedProvince);
        filteredScatter = scatterData.filter(
          item => toGeoName(item.city.province) === geoName
        );
      }
    }

    // 计算省份中心（用于自动居中）
    let geoCenter = [105, 35];
    let geoZoom = isMobile ? 1.0 : 1.2;
    let geoMap = 'china';

    if (isProvinceView && selectedProvince && selectedProvince !== '海外' && provincesData) {
      const geoName = toGeoName(selectedProvince);
      const feature = provincesData.features.find(
        (f: any) => f.properties.name === geoName
      );
      if (feature) {
        // 注册省份地图
        const provinceGeoJSON = {
          type: 'FeatureCollection',
          features: [feature]
        };
        echarts.registerMap('current_province', provinceGeoJSON);
        geoMap = 'current_province';
        
        // 计算省份 BBox 和中心
        const coords = feature.geometry.coordinates;
        let allLng: number[] = [];
        let allLat: number[] = [];
        const extractCoords = (c: any) => {
          if (typeof c[0] === 'number') {
            allLng.push(c[0]);
            allLat.push(c[1]);
          } else {
            c.forEach(extractCoords);
          }
        };
        extractCoords(coords);
        
        if (allLng.length > 0) {
          geoCenter = [
            (Math.min(...allLng) + Math.max(...allLng)) / 2,
            (Math.min(...allLat) + Math.max(...allLat)) / 2,
          ];
          // 根据省份大小自动缩放
          const latRange = Math.max(...allLat) - Math.min(...allLat);
          geoZoom = Math.max(1.5, Math.min(5, 8 / latRange));
        }
        
        console.log(`[ChinaMap] 切换到省份视图：${selectedProvince} (${geoName}), zoom: ${geoZoom.toFixed(2)}, center: [${geoCenter[0].toFixed(2)}, ${geoCenter[1].toFixed(2)}]`);
      } else {
        console.warn(`[ChinaMap] 未找到省份 GeoJSON: ${geoName}`);
      }
    }

    const option: any = {
      backgroundColor: '#f5f5f4',
      tooltip: {
        trigger: 'item',
        formatter: (params: any) => {
          // 省份区域 tooltip
          if (params.componentType === 'geo' || params.seriesType === 'map') {
            const provinceName = params.name;
            if (provinceName && provinceName !== '中国') {
              const cityCount = filteredScatter.filter((c: any) => 
                toGeoName(c.city.province) === toGeoName(provinceName)
              ).length;
              return `<div style="padding: 8px;">
                <strong style="font-size: 15px;">${provinceName}</strong>
                <br/><span style="color: #059669;">${cityCount} 个城市</span>
                <br/><span style="color: #78716c; font-size: 12px;">点击下钻查看详情</span>
              </div>`;
            }
          }
          // 城市散点 tooltip
          if (params.componentType === 'series' && params.seriesType === 'scatter') {
            const city = params.data.city;
            return `<div style="padding: 8px; max-width: 200px;">
              <strong style="font-size: 14px;">${city.name}</strong>
              <br/><span style="color: #78716c;">${city.province}</span>
              <br/><span style="font-size: 12px; color: #57534e;">${city.description}</span>
              ${city.bestSeason ? `<br/><span style="color: #059669;">最佳季节：${city.bestSeason}</span>` : ''}
              ${city.avgCost ? `<br/><span style="color: #f59e0b;">预估花费：¥${city.avgCost}</span>` : ''}
              ${city.avg_hotel_price ? `<br/><span style="color: #10b981;">🏨 酒店：¥${city.avg_hotel_price}/晚</span>` : ''}
              ${city.avg_flight_price ? `<br/><span style="color: #3b82f6;">✈️ 机票：¥${city.avg_flight_price} 起</span>` : ''}
              <br/><span style="color: ${heatLevelColors[city.heatLevel as 1 | 2 | 3 | 4 | 5]};">●</span> ${heatLevelLabels[city.heatLevel as 1 | 2 | 3 | 4 | 5]}
            </div>`;
          }
          return '';
        }
      },
      series: [
        // 地图底层（省份区域，可点击下钻）
        {
          type: 'map',
          map: geoMap,
          roam: true,
          zoom: geoZoom,
          center: geoCenter,
          zlevel: 1,
          silent: false,
          label: {
            show: !isProvinceView,
            color: '#1c1917',
            fontSize: isMobile ? 11 : 13,
            fontWeight: 'bold',
            formatter: (params: any) => params.name || '',
            textShadowColor: 'rgba(255,255,255,0.9)',
            textShadowBlur: 4,
          },
          itemStyle: {
            areaColor: '#d1fae5',
            borderColor: '#10b981',
            borderWidth: 1
          },
          emphasis: {
            itemStyle: { areaColor: '#6ee7b7' },
            label: {
              show: true,
              color: '#1c1917',
              fontSize: isMobile ? 13 : 15,
              fontWeight: 'bold',
            }
          },
        },
        // 城市散点层（热度标记，在地图上方）
        {
          type: 'scatter',
          coordinateSystem: 'geo',
          zlevel: 2,
          z: 10,
          data: filteredScatter,
          symbolSize: symbolSize,
          label: { show: false },
          emphasis: {
            label: {
              show: true,
              formatter: '{b}',
              position: 'top',
              color: '#1c1917',
              fontSize: isMobile ? 14 : 12
            },
            itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0, 0, 0, 0.3)' }
          },
          animation: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        },
        ...(showRoute && routeLineData.length > 0 ? [{
          type: 'lines',
          coordinateSystem: 'geo',
          data: routeLineData,
          effect: { show: true, period: 6, trailLength: 0.7, color: '#fff', symbolSize: 3 },
          lineStyle: { curveness: 0.2 }
        }] : [])
      ],
      toolbox: isMobile ? undefined : {
        show: true,
        feature: { restore: { title: '还原' }, saveAsImage: { title: '保存' } },
        right: 20, top: 10,
        iconStyle: { borderColor: '#059669' },
      },
    };

    chartInstance.current.setOption(option, { notMerge: true });

    chartInstance.current.off('click');
    chartInstance.current.on('click', (params: any) => {
      // 城市散点点击
      if (params.componentType === 'series' && params.seriesType === 'scatter' && params.data?.city) {
        setSelectedCity(params.data.city);
        onCityClick?.(params.data.city);
        return;
      }
      // 全国视图下：点击省份 → 下钻
      if (params.seriesType === 'map' && !isProvinceView) {
        const provinceName = params.name;
        if (provinceName && provinceName !== '中国') {
          const shortName = fromGeoName(provinceName);
          onProvinceChange?.(shortName);
        }
      }
    });
  };

  // 省份切换
  useEffect(() => {
    if (!mapLoaded || !chartInstance.current) return;
    
    // 如果是省份视图，需要等待 provincesData 加载完成
    if (selectedProvince && selectedProvince !== '海外' && !provincesData) {
      console.log('[ChinaMap] 等待省份数据加载...');
      return;
    }
    
    renderMap(!!selectedProvince);
  }, [selectedProvince, mapLoaded, provincesData, scatterData]);

  // 城市数据变化时重新渲染
  useEffect(() => {
    if (!chartInstance.current || !mapLoaded) return;
    renderMap(!!selectedProvince);
  }, [scatterData, mapLoaded, selectedProvince]);

  const mapHeight = isMobileRef.current ? '300px' : '500px';

  return (
    <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6">
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <div>
          <h3 className="text-lg sm:text-xl font-bold text-stone-800 flex items-center gap-2">
            <span className="text-xl sm:text-2xl">🗺️</span>
            {selectedProvince ? `${fromGeoName(selectedProvince)} 旅行地图` : '中国冷门旅行地图'}
          </h3>
          <p className="text-stone-500 text-xs sm:text-sm mt-1">
            {selectedProvince
              ? '点击省份名称可返回全国视图，点击城市查看详情'
              : '点击地图上的省份可下钻查看该省城市，点击城市查看详情'}
          </p>
        </div>
        {selectedProvince && (
          <button
            onClick={() => onProvinceChange?.(null)}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg text-sm font-medium hover:bg-emerald-200 transition-colors flex-shrink-0"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            返回全国
          </button>
        )}
      </div>

      {/* 省份选择器 */}
      {availableProvinces.length > 0 && (
        <div className="mb-4 sm:mb-6">
          <div className="flex items-center gap-2 sm:gap-3">
            <label className="text-sm font-medium text-stone-600 whitespace-nowrap">
              区域筛选
            </label>
            <select
              value={selectedProvince || ''}
              onChange={(e) => onProvinceChange?.(e.target.value || null)}
              className="flex-1 sm:flex-none px-3 py-2 border border-stone-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            >
              <option value="">全国</option>
              {availableProvinces.map(province => (
                <option key={province} value={province}>
                  {province}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* 地图容器 */}
      <div className="relative">
        {/* 提示浮层 */}
        {!selectedProvince && (
          <div className="absolute top-3 right-3 z-10 px-3 py-1.5 bg-white/90 backdrop-blur-sm rounded-lg border border-emerald-200 text-xs text-emerald-700 font-medium shadow-sm pointer-events-none anim-fade-in">
            💡 点击省份下钻 · 悬停查看详情
          </div>
        )}
        <div
          ref={chartRef}
          className="china-map-container rounded-xl"
          style={{ width: '100%', height: mapHeight, visibility: mapLoaded ? 'visible' : 'hidden' }}
        />

        {!mapLoaded && !mapError && (
          <div className="absolute inset-0 rounded-xl bg-stone-100 flex items-center justify-center">
            <div className="text-center space-y-3">
              <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-stone-400 text-sm">地图加载中...</p>
            </div>
          </div>
        )}

        {mapError && (
          <div className="absolute inset-0 rounded-xl bg-stone-100 flex items-center justify-center overflow-auto">
            <div className="text-center p-6">
              <p className="text-stone-500 mb-3">⚠️ 地图加载失败</p>
              <p className="text-stone-400 text-sm mb-4">显示 {displayCities.length} 个目的地列表</p>
              <div className="flex flex-wrap gap-2 justify-center max-h-60 overflow-y-auto">
                {displayCities.slice(0, 20).map(city => (
                  <button
                    key={city.id}
                    onClick={() => { setSelectedCity(city); onCityClick?.(city); }}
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
        )}
      </div>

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
        {displayCities.length >= 300 ? '300+' : displayCities.length}+ 冷门城市
      </p>

      {/* 选中城市详情 */}
      {selectedCity && (
        <div className="bg-stone-50 rounded-xl p-4 mt-4 sm:mt-6 border border-stone-200 anim-slide-up">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <h4 className="text-base sm:text-lg font-bold text-stone-800">{selectedCity.name}</h4>
              <p className="text-stone-500 text-sm">{selectedCity.province}</p>
              <p className="text-stone-600 mt-2 text-sm">{selectedCity.description}</p>
              {selectedCity.bestSeason && (
                <div className="text-sm mt-2">
                  <span className="text-stone-400">最佳季节:</span>
                  <span className="text-emerald-600 ml-1">{selectedCity.bestSeason}</span>
                </div>
              )}
              {selectedCity.avgCost && (
                <div className="text-sm mt-1">
                  <span className="text-stone-400">预估花费:</span>
                  <span className="text-amber-600 ml-1">¥{selectedCity.avgCost}/人</span>
                </div>
              )}
              {selectedCity.avg_hotel_price && (
                <div className="text-sm mt-1">
                  <span className="text-stone-400">🏨 酒店均价:</span>
                  <span className="text-emerald-600 ml-1">¥{selectedCity.avg_hotel_price}/晚</span>
                </div>
              )}
              {selectedCity.avg_flight_price && (
                <div className="text-sm mt-1">
                  <span className="text-stone-400">✈️ 机票价格:</span>
                  <span className="text-blue-600 ml-1">¥{selectedCity.avg_flight_price} 起</span>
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
              <button onClick={() => setSelectedCity(null)} className="text-stone-400 hover:text-stone-600 text-sm touch-target">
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
