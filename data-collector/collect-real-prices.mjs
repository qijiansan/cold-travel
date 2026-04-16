// ============================================================
// 酒店真实价格采集 - 五一 2026 vs 非节假日
// 从 D1 数据库获取城市列表，采集真实价格数据
// ============================================================

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { exec } from 'child_process';
import { promisify } from 'util';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const execAsync = promisify(exec);

// API 配置
const API_KEY = 'ef6f46c7demshadf72996917036fp1a123ajsn52fcacb62cc5';
const BASE = 'https://booking-com.p.rapidapi.com';
const HEADERS = {
  'x-rapidapi-key': API_KEY,
  'x-rapidapi-host': 'booking-com.p.rapidapi.com'
};

// 日期配置
const HOLIDAY_CHECKIN = '2026-05-01';
const HOLIDAY_CHECKOUT = '2026-05-03';
const NORMAL_CHECKIN = '2026-05-18';
const NORMAL_CHECKOUT = '2026-05-20';

// 输出文件
const OUTPUT_FILE = path.join(__dirname, 'real-prices-may2026.json');
const CHECKPOINT_FILE = path.join(__dirname, 'real-prices-checkpoint.json');

// 采集配置
const DELAY_MS = 2000; // API 调用间隔
const MAX_RETRIES = 3; // 失败重试次数
const BATCH_SIZE = 10; // 每批保存一次
const MAX_CITIES = 240; // 最多采集 240 个城市（480 次 API 调用）

// 国家代码映射
const COUNTRY_CODES = {
  '中国': 'cn', '日本': 'jp', '韩国': 'kr', '泰国': 'th', '新加坡': 'sg',
  '马来西亚': 'my', '印度尼西亚': 'id', '菲律宾': 'ph', '越南': 'vn',
  '柬埔寨': 'kh', '老挝': 'la', '缅甸': 'mm', '印度': 'in', '尼泊尔': 'np',
  '不丹': 'bt', '马尔代夫': 'mv', '斯里兰卡': 'lk', '阿联酋': 'ae',
  '卡塔尔': 'qa', '沙特': 'sa', '土耳其': 'tr', '埃及': 'eg', '摩洛哥': 'ma',
  '南非': 'za', '肯尼亚': 'ke', '坦桑尼亚': 'tz', '美国': 'us', '加拿大': 'ca',
  '墨西哥': 'mx', '巴西': 'br', '阿根廷': 'ar', '秘鲁': 'pe', '智利': 'cl',
  '哥伦比亚': 'co', '厄瓜多尔': 'ec', '玻利维亚': 'bo', '英国': 'gb',
  '法国': 'fr', '德国': 'de', '意大利': 'it', '西班牙': 'es', '葡萄牙': 'pt',
  '荷兰': 'nl', '比利时': 'be', '瑞士': 'ch', '奥地利': 'at', '捷克': 'cz',
  '匈牙利': 'hu', '波兰': 'pl', '希腊': 'gr', '克罗地亚': 'hr', '冰岛': 'is',
  '挪威': 'no', '瑞典': 'se', '芬兰': 'fi', '丹麦': 'dk', '俄罗斯': 'ru',
  '乌克兰': 'ua', '格鲁吉亚': 'ge', '亚美尼亚': 'am', '阿塞拜疆': 'az',
  '哈萨克斯坦': 'kz', '乌兹别克斯坦': 'uz', '澳大利亚': 'au', '新西兰': 'nz',
  '斐济': 'fj', '黎巴嫩': 'lb', '阿曼': 'om', '伊朗': 'ir', '孟加拉': 'bd',
  '巴布亚新几内亚': 'pg', '瓦努阿图': 'vu', '所罗门群岛': 'sb',
  '新喀里多尼亚': 'nc', '斯洛伐克': 'sk', '阿富汗': 'af'
};

// 热门海外城市（优先采集）
const POPULAR_OVERSEAS = [
  'Tokyo', 'Osaka', 'Kyoto', 'Seoul', 'Busan',
  'Bangkok', 'Phuket', 'Chiang Mai', 'Singapore',
  'Kuala Lumpur', 'Bali', 'Jakarta', 'Manila',
  'Ho Chi Minh', 'Hanoi', 'Siem Reap', 'Phnom Penh',
  'Yangon', 'Vientiane', 'Luang Prabang',
  'Malé', 'Colombo', 'Kathmandu', 'Pokhara',
  'Dubai', 'Abu Dhabi', 'Doha', 'Istanbul',
  'Cairo', 'Marrakech', 'Casablanca',
  'Cape Town', 'Johannesburg', 'Nairobi', 'Dar es Salaam',
  'New York', 'Los Angeles', 'San Francisco', 'Las Vegas',
  'Toronto', 'Vancouver', 'Mexico City',
  'Rio de Janeiro', 'São Paulo', 'Buenos Aires',
  'Lima', 'Cusco', 'Santiago', 'Bogotá', 'Quito', 'La Paz',
  'London', 'Paris', 'Rome', 'Barcelona', 'Madrid',
  'Amsterdam', 'Brussels', 'Zurich', 'Vienna',
  'Prague', 'Budapest', 'Warsaw', 'Athens',
  'Dubrovnik', 'Reykjavík', 'Reykjavik', 'Oslo', 'Stockholm',
  'Helsinki', 'Copenhagen', 'Moscow', 'Saint Petersburg',
  'Tbilisi', 'Yerevan', 'Baku', 'Almaty', 'Tashkent',
  'Sydney', 'Melbourne', 'Auckland', 'Nadi'
];

// 热门中国城市（验证估算值）
const POPULAR_CHINA = [
  'Beijing', 'Shanghai', 'Guangzhou', 'Shenzhen',
  'Chengdu', 'Hangzhou', 'Nanjing', 'Wuhan',
  'Xi\'an', 'Chongqing', 'Tianjin', 'Qingdao',
  'Dalian', 'Kunming', 'Lijiang', 'Dali',
  'Sanya', 'Haikou', 'Guilin', 'Yangshuo',
  'Zhangjiajie', 'Changsha', 'Xiamen', 'Fuzhou',
  'Suzhou', 'Wuxi', 'Ningbo', 'Hefei',
  'Zhengzhou', 'Luoyang', 'Jinan', 'Taiyuan',
  'Shenyang', 'Harbin', 'Changchun', 'Hohhot',
  'Yinchuan', 'Xining', 'Lhasa', 'Urumqi',
  'Kashgar', 'Dunhuang', 'Turfan'
];

// ============================================================
// 数据加载
// ============================================================

function loadCitiesFromFile() {
  console.log('📊 从文件加载城市列表...');
  
  const citiesFile = path.join(__dirname, 'cities.json');
  if (!fs.existsSync(citiesFile)) {
    console.error('❌ 未找到 cities.json 文件');
    return [];
  }
  
  const cities = JSON.parse(fs.readFileSync(citiesFile, 'utf-8'));
  console.log(`📍 总城市数：${cities.length}`);
  
  // 转换字段名以适配（name -> name_cn）
  return cities.map(city => ({
    id: city.id,
    name_cn: city.name,
    name_en: city.name_en,
    country: city.country,
    avg_hotel_price: null // 文件里没有价格数据，都视为需要采集
  }));
}

function selectPriorityCities(allCities) {
  const priorityCities = [];
  
  for (const city of allCities) {
    const isOverseas = city.country !== '中国';
    const isPopularOverseas = isOverseas && POPULAR_OVERSEAS.includes(city.name_en);
    const isPopularChina = !isOverseas && POPULAR_CHINA.includes(city.name_en);
    const hasNoPrice = city.avg_hotel_price === null || city.avg_hotel_price === undefined;
    
    // 优先级：无价格数据 > 热门海外 > 热门中国
    if (hasNoPrice || isPopularOverseas || isPopularChina) {
      priorityCities.push(city);
    }
  }
  
  // 排序：无价格数据的优先，然后是热门海外，最后是热门中国
  priorityCities.sort((a, b) => {
    const aNull = a.avg_hotel_price === null || a.avg_hotel_price === undefined ? 1 : 0;
    const bNull = b.avg_hotel_price === null || b.avg_hotel_price === undefined ? 1 : 0;
    if (aNull !== bNull) return bNull - aNull;
    
    const aPopular = (a.country !== '中国' && POPULAR_OVERSEAS.includes(a.name_en)) || 
                     (a.country === '中国' && POPULAR_CHINA.includes(a.name_en)) ? 1 : 0;
    const bPopular = (b.country !== '中国' && POPULAR_OVERSEAS.includes(b.name_en)) || 
                     (b.country === '中国' && POPULAR_CHINA.includes(b.name_en)) ? 1 : 0;
    return bPopular - aPopular;
  });
  
  // 限制数量
  return priorityCities.slice(0, MAX_CITIES);
}

// ============================================================
// API 函数
// ============================================================

async function fetchWithRetry(url, retries = MAX_RETRIES) {
  for (let i = 0; i < retries; i++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);
      
      const resp = await fetch(url, { 
        headers: HEADERS,
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      
      if (resp.status === 429) {
        console.log(`  ⚠️ 速率限制，等待 5 秒...`);
        await new Promise(r => setTimeout(r, 5000));
        continue;
      }
      
      if (!resp.ok) {
        throw new Error(`${resp.status}: ${resp.statusText}`);
      }
      
      return await resp.json();
    } catch (error) {
      console.log(`  ⚠️ 请求失败 (${i + 1}/${retries}): ${error.message}`);
      if (i < retries - 1) {
        await new Promise(r => setTimeout(r, 2000 * (i + 1)));
      }
    }
  }
  return null;
}

async function searchLocation(cityName, country = null) {
  const url = `${BASE}/v1/hotels/locations?locale=en-gb&name=${encodeURIComponent(cityName)}`;
  const data = await fetchWithRetry(url);
  
  if (!data || !Array.isArray(data) || data.length === 0) {
    return null;
  }
  
  // 如果指定了国家，优先匹配该国
  if (country) {
    const matched = data.find(d => d.cc1?.toLowerCase() === country.toLowerCase());
    if (matched) return matched;
  }
  
  // 否则返回第一个城市类型的结果
  return data.find(d => d.dest_type === 'city') || data[0];
}

async function searchHotels(destId, destType, checkin, checkout, currency = 'CNY') {
  const url = `${BASE}/v1/hotels/search?page_number=0&dest_type=${destType}&dest_id=${destId}&locale=en-gb&units=metric&include_adjacency=true&filter_by_currency=${currency}&order_by=popularity&checkin_date=${checkin}&checkout_date=${checkout}&room_number=1&adults_number=2`;
  
  const data = await fetchWithRetry(url);
  
  if (!data || !data.result || data.result.length === 0) {
    return null;
  }
  
  // 提取价格数据
  const prices = data.result
    .map(h => h.min_total_price || h.price_breakdown?.gross_price)
    .filter(p => p !== null && p !== undefined && p > 0)
    .sort((a, b) => a - b);
  
  if (prices.length === 0) return null;
  
  // 计算前 20 个酒店的平均价格（避免极端值）
  const sampleSize = Math.min(prices.length, 20);
  const avgPrice = prices.slice(0, sampleSize).reduce((a, b) => a + b, 0) / sampleSize;
  
  return {
    count: prices.length,
    min: Math.round(prices[0]),
    avg: Math.round(avgPrice),
    max: Math.round(prices[prices.length - 1]),
  };
}

// ============================================================
// 数据采集
// ============================================================

async function collectCityPrice(city) {
  const countryCode = COUNTRY_CODES[city.country];
  
  // 搜索城市位置
  console.log(`  🔍 搜索城市：${city.name_en} (${city.country})`);
  let loc = await searchLocation(city.name_en, countryCode);
  
  if (!loc) {
    // 尝试用中文名搜索
    console.log(`  🔍 尝试中文名：${city.name_cn}`);
    loc = await searchLocation(city.name_cn, countryCode);
  }
  
  if (!loc || !loc.dest_id) {
    console.log(`  ❌ 未找到城市数据`);
    return null;
  }
  
  console.log(`  📍 dest_id: ${loc.dest_id}, type: ${loc.dest_type}, hotels: ${loc.nr_hotels || 'N/A'}`);
  
  // 采集非节假日价格
  console.log(`  📅 采集非节假日价格 (${NORMAL_CHECKIN} ~ ${NORMAL_CHECKOUT})`);
  const normalData = await searchHotels(loc.dest_id, loc.dest_type, NORMAL_CHECKIN, NORMAL_CHECKOUT);
  await new Promise(r => setTimeout(r, DELAY_MS));
  
  if (!normalData) {
    console.log(`  ⚠️ 非节假日无价格数据`);
    return null;
  }
  
  console.log(`  💰 非节假日：¥${normalData.avg} (¥${normalData.min} - ¥${normalData.max}), ${normalData.count}家酒店`);
  
  // 采集五一节假日价格
  console.log(`  📅 采集五一节假日价格 (${HOLIDAY_CHECKIN} ~ ${HOLIDAY_CHECKOUT})`);
  const holidayData = await searchHotels(loc.dest_id, loc.dest_type, HOLIDAY_CHECKIN, HOLIDAY_CHECKOUT);
  await new Promise(r => setTimeout(r, DELAY_MS));
  
  if (!holidayData) {
    console.log(`  ⚠️ 五一节假日无价格数据`);
    return null;
  }
  
  console.log(`  💰 五一节假日：¥${holidayData.avg} (¥${holidayData.min} - ¥${holidayData.max}), ${holidayData.count}家酒店`);
  
  // 计算溢价率和 Cold Score
  const premiumRate = ((holidayData.avg - normalData.avg) / normalData.avg * 100).toFixed(1);
  const coldScore = Math.max(0, Math.min(100, 100 - parseFloat(premiumRate))).toFixed(1);
  
  console.log(`  📊 溢价率：${premiumRate}%, Cold Score: ${coldScore}`);
  
  return {
    id: city.id,
    name_cn: city.name_cn,
    name_en: city.name_en,
    country: city.country,
    currency: 'CNY',
    dest_id: loc.dest_id,
    dest_type: loc.dest_type,
    hotel_count: loc.nr_hotels || 0,
    holidayPrice: holidayData.avg,
    holidayMin: holidayData.min,
    holidayMax: holidayData.max,
    holidayCount: holidayData.count,
    normalPrice: normalData.avg,
    normalMin: normalData.min,
    normalMax: normalData.max,
    normalCount: normalData.count,
    premiumRate: parseFloat(premiumRate),
    coldScore: parseFloat(coldScore)
  };
}

// ============================================================
// 断点续传
// ============================================================

function loadCheckpoint() {
  if (fs.existsSync(CHECKPOINT_FILE)) {
    const checkpoint = JSON.parse(fs.readFileSync(CHECKPOINT_FILE, 'utf-8'));
    console.log(`📂 加载断点：已采集 ${checkpoint.collectedCities.length}/${checkpoint.totalCities} 个城市`);
    return checkpoint;
  }
  return null;
}

function saveCheckpoint(checkpoint) {
  fs.writeFileSync(CHECKPOINT_FILE, JSON.stringify(checkpoint, null, 2));
  console.log(`💾 已保存断点`);
}

function saveFinalResult(result) {
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(result, null, 2));
  console.log(`📁 已保存最终结果：${OUTPUT_FILE}`);
}

// ============================================================
// 主流程
// ============================================================

async function main() {
  console.log('='.repeat(60));
  console.log('🏨 酒店真实价格采集 - 五一 2026');
  console.log('='.repeat(60));
  console.log(`五一节假日：${HOLIDAY_CHECKIN} ~ ${HOLIDAY_CHECKOUT}`);
  console.log(`非节假日：${NORMAL_CHECKIN} ~ ${NORMAL_CHECKOUT}`);
  console.log(`API 限额：${MAX_CITIES * 2} 次调用（${MAX_CITIES}个城市）`);
  console.log('');
  
  // 从文件加载城市列表
  const allCities = loadCitiesFromFile();
  
  // 选择优先采集的城市
  const citiesToCollect = selectPriorityCities(allCities);
  
  console.log(`🎯 优先采集城市数：${citiesToCollect.length}`);
  console.log(`   - 无价格数据城市：${citiesToCollect.filter(c => c.avg_hotel_price === null).length}`);
  console.log(`   - 热门海外城市：${citiesToCollect.filter(c => c.country !== '中国' && POPULAR_OVERSEAS.includes(c.name_en)).length}`);
  console.log(`   - 热门中国城市：${citiesToCollect.filter(c => c.country === '中国' && POPULAR_CHINA.includes(c.name_en)).length}`);
  console.log('');
  
  // 加载断点
  let checkpoint = loadCheckpoint();
  let collectedCities = [];
  let startIndex = 0;
  
  if (checkpoint) {
    collectedCities = checkpoint.collectedCities;
    startIndex = checkpoint.nextIndex;
    console.log(`🔄 从第 ${startIndex} 个城市继续采集`);
  } else {
    console.log('🆕 开始全新采集');
  }
  
  console.log('');
  console.log('开始采集...');
  console.log('');
  
  // 采集循环
  for (let i = startIndex; i < citiesToCollect.length; i++) {
    const city = citiesToCollect[i];
    const batchNum = Math.floor((i + 1) / BATCH_SIZE) + 1;
    
    console.log(`\n[${i + 1}/${citiesToCollect.length}] 批次 ${batchNum} - ${city.name_cn} (${city.name_en}, ${city.country})`);
    console.log('-'.repeat(60));
    
    const result = await collectCityPrice(city);
    
    if (result) {
      collectedCities.push(result);
      console.log(`✅ 采集成功`);
    } else {
      console.log(`❌ 采集失败，跳过`);
    }
    
    // 每批保存一次
    if ((i + 1) % BATCH_SIZE === 0) {
      console.log('');
      console.log(`📦 完成批次 ${batchNum}，保存中间结果...`);
      
      const checkpointData = {
        totalCities: citiesToCollect.length,
        nextIndex: i + 1,
        collectedCities: collectedCities,
        timestamp: new Date().toISOString()
      };
      
      saveCheckpoint(checkpointData);
      
      // 同时保存当前最终结果
      const finalResult = {
        period: '五一 2026',
        holidayCheckin: HOLIDAY_CHECKIN,
        holidayCheckout: HOLIDAY_CHECKOUT,
        normalCheckin: NORMAL_CHECKIN,
        normalCheckout: NORMAL_CHECKOUT,
        totalCities: citiesToCollect.length,
        collectedCities: collectedCities.length,
        progress: `${((i + 1) / citiesToCollect.length * 100).toFixed(1)}%`,
        cities: collectedCities
      };
      
      saveFinalResult(finalResult);
    }
  }
  
  // 最终保存
  console.log('');
  console.log('='.repeat(60));
  console.log('🎉 采集完成！');
  console.log('='.repeat(60));
  
  const finalResult = {
    period: '五一 2026',
    holidayCheckin: HOLIDAY_CHECKIN,
    holidayCheckout: HOLIDAY_CHECKOUT,
    normalCheckin: NORMAL_CHECKIN,
    normalCheckout: NORMAL_CHECKOUT,
    totalCities: citiesToCollect.length,
    collectedCities: collectedCities.length,
    successRate: `${(collectedCities.length / citiesToCollect.length * 100).toFixed(1)}%`,
    cities: collectedCities
  };
  
  saveFinalResult(finalResult);
  
  // 输出统计报告
  console.log('');
  console.log('📊 采集统计报告');
  console.log('='.repeat(60));
  console.log(`总城市数：${citiesToCollect.length}`);
  console.log(`成功采集：${collectedCities.length}`);
  console.log(`失败城市：${citiesToCollect.length - collectedCities.length}`);
  console.log(`成功率：${finalResult.successRate}`);
  console.log('');
  
  if (collectedCities.length > 0) {
    const avgPremium = collectedCities.reduce((sum, c) => sum + c.premiumRate, 0) / collectedCities.length;
    const avgColdScore = collectedCities.reduce((sum, c) => sum + c.coldScore, 0) / collectedCities.length;
    const maxPremium = Math.max(...collectedCities.map(c => c.premiumRate));
    const minPremium = Math.min(...collectedCities.map(c => c.premiumRate));
    const maxCold = Math.max(...collectedCities.map(c => c.coldScore));
    const minCold = Math.min(...collectedCities.map(c => c.coldScore));
    
    console.log('💰 价格统计');
    console.log(`平均溢价率：${avgPremium.toFixed(1)}%`);
    console.log(`平均 Cold Score: ${avgColdScore.toFixed(1)}`);
    console.log(`溢价率范围：${minPremium.toFixed(1)}% ~ ${maxPremium.toFixed(1)}%`);
    console.log(`Cold Score 范围：${minCold.toFixed(1)} ~ ${maxCold.toFixed(1)}`);
    console.log('');
    
    // Top 10 最高溢价城市
    console.log('🔥 Top 10 最高溢价城市（五一涨价最狠）');
    const topPremium = [...collectedCities].sort((a, b) => b.premiumRate - a.premiumRate).slice(0, 10);
    topPremium.forEach((c, i) => {
      console.log(`  ${i + 1}. ${c.name_cn} (${c.country}): 溢价${c.premiumRate}%, Cold Score ${c.coldScore}`);
    });
    console.log('');
    
    // Top 10 最高 Cold Score 城市
    console.log('❄️ Top 10 最高 Cold Score 城市（五一最冷门）');
    const topCold = [...collectedCities].sort((a, b) => b.coldScore - a.coldScore).slice(0, 10);
    topCold.forEach((c, i) => {
      console.log(`  ${i + 1}. ${c.name_cn} (${c.country}): Cold Score ${c.coldScore}, 溢价${c.premiumRate}%`);
    });
  }
  
  console.log('');
  console.log('✅ 所有数据已保存到：');
  console.log(`   - ${OUTPUT_FILE}`);
  console.log(`   - ${CHECKPOINT_FILE} (断点续传)`);
  console.log('');
}

// 运行
main().catch(console.error);
