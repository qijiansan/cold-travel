// ============================================================
// Booking.com 酒店价格采集 - 使用公开 API
// 优势：反爬较弱，国际酒店数据准确
// ============================================================

import fetch from 'node-fetch';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const CONFIG = {
  holidayCheckIn: '2026-05-01',
  holidayCheckOut: '2026-05-03',
  normalCheckIn: '2026-05-18',
  normalCheckOut: '2026-05-20',
  outputFile: 'booking-prices.json'
};

// 城市列表（用 Booking.com 的英文名）
const CITIES = [
  { id: 'pingyao', name: 'Pingyao', name_cn: '平遥', province: '山西省' },
  { id: 'anshun', name: 'Anshun', name_cn: '安顺', province: '贵州省' },
  { id: 'changchun', name: 'Changchun', name_cn: '长春', province: '吉林省' },
  { id: 'beijing', name: 'Beijing', name_cn: '北京', province: '北京市' },
  { id: 'shanghai', name: 'Shanghai', name_cn: '上海', province: '上海市' },
  { id: 'xian', name: 'Xi\'an', name_cn: '西安', province: '陕西省' },
  { id: 'chengdu', name: 'Chengdu', name_cn: '成都', province: '四川省' },
  { id: 'chongqing', name: 'Chongqing', name_cn: '重庆', province: '重庆市' },
  { id: 'hangzhou', name: 'Hangzhou', name_cn: '杭州', province: '浙江省' },
  { id: 'nanjing', name: 'Nanjing', name_cn: '南京', province: '江苏省' },
  { id: 'sanya', name: 'Sanya', name_cn: '三亚', province: '海南省' },
  { id: 'guilin', name: 'Guilin', name_cn: '桂林', province: '广西壮族自治区' },
  { id: 'kunming', name: 'Kunming', name_cn: '昆明', province: '云南省' },
  { id: 'lijiang', name: 'Lijiang', name_cn: '丽江', province: '云南省' },
  { id: 'dali', name: 'Dali', name_cn: '大理', province: '云南省' },
  { id: 'xiamen', name: 'Xiamen', name_cn: '厦门', province: '福建省' },
  { id: 'qingdao', name: 'Qingdao', name_cn: '青岛', province: '山东省' },
  { id: 'dalian', name: 'Dalian', name_cn: '大连', province: '辽宁省' },
  { id: 'harbin', name: 'Harbin', name_cn: '哈尔滨', province: '黑龙江省' },
  { id: 'guangzhou', name: 'Guangzhou', name_cn: '广州', province: '广东省' },
  { id: 'shenzhen', name: 'Shenzhen', name_cn: '深圳', province: '广东省' },
  { id: 'wuhan', name: 'Wuhan', name_cn: '武汉', province: '湖北省' },
  { id: 'changsha', name: 'Changsha', name_cn: '长沙', province: '湖南省' },
  { id: 'zhengzhou', name: 'Zhengzhou', name_cn: '郑州', province: '河南省' },
  { id: 'shenyang', name: 'Shenyang', name_cn: '沈阳', province: '辽宁省' },
  { id: 'tianjin', name: 'Tianjin', name_cn: '天津', province: '天津市' },
  { id: 'hefei', name: 'Hefei', name_cn: '合肥', province: '安徽省' },
  { id: 'huangshan', name: 'Huangshan', name_cn: '黄山', province: '安徽省' },
  { id: 'nanchang', name: 'Nanchang', name_cn: '南昌', province: '江西省' },
  { id: 'fuzhou', name: 'Fuzhou', name_cn: '福州', province: '福建省' },
  { id: 'nanning', name: 'Nanning', name_cn: '南宁', province: '广西壮族自治区' },
  { id: 'lanzhou', name: 'Lanzhou', name_cn: '兰州', province: '甘肃省' },
  { id: 'urumqi', name: 'Urumqi', name_cn: '乌鲁木齐', province: '新疆维吾尔自治区' },
  { id: 'lhasa', name: 'Lhasa', name_cn: '拉萨', province: '西藏自治区' },
  { id: 'zhangjiajie', name: 'Zhangjiajie', name_cn: '张家界', province: '湖南省' },
  { id: 'suzhou', name: 'Suzhou', name_cn: '苏州', province: '江苏省' },
  { id: 'jinan', name: 'Jinan', name_cn: '济南', province: '山东省' },
  { id: 'taiyuan', name: 'Taiyuan', name_cn: '太原', province: '山西省' },
  { id: 'shijiazhuang', name: 'Shijiazhuang', name_cn: '石家庄', province: '河北省' },
  { id: 'zhuhai', name: 'Zhuhai', name_cn: '珠海', province: '广东省' },
  { id: 'haikou', name: 'Haikou', name_cn: '海口', province: '海南省' },
  { id: 'guiyang', name: 'Guiyang', name_cn: '贵阳', province: '贵州省' },
  { id: 'yinchuan', name: 'Yinchuan', name_cn: '银川', province: '宁夏回族自治区' },
  { id: 'xining', name: 'Xining', name_cn: '西宁', province: '青海省' },
  { id: 'hohhot', name: 'Hohhot', name_cn: '呼和浩特', province: '内蒙古自治区' }
];

// Booking.com 搜索 API
async function searchBooking(city, checkIn, checkOut) {
  const url = 'https://www.booking.com/searchresults.json';
  const params = new URLSearchParams({
    ss: city,
    checkin: checkIn,
    checkout: checkOut,
    group_adults: '2',
    no_rooms: '1',
    dest_type: 'city',
    lang: 'zh-cn',
    currency: 'CNY'
  });
  
  try {
    const response = await fetch(`${url}?${params.toString()}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json, text/plain, */*',
        'Accept-Language': 'zh-CN,zh;q=0.9'
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.log(`  API 失败：${error.message}`);
    return null;
  }
}

// 提取价格
function extractPrices(data) {
  if (!data?.result) return [];
  
  return data.result
    .map(hotel => hotel.min_total_price || hotel.price_breakdown?.gross_price)
    .filter(price => price && price >= 100 && price <= 3000);
}

// 采集城市
async function collectCity(city) {
  console.log(`\n📍 ${city.name_cn} (${city.province})`);
  
  // 五一价格
  console.log(`  📅 五一`);
  const holidayData = await searchBooking(city.name, CONFIG.holidayCheckIn, CONFIG.holidayCheckOut);
  const holidayPrices = extractPrices(holidayData);
  const holidayAvg = holidayPrices.length > 0
    ? Math.round(holidayPrices.reduce((a, b) => a + b, 0) / holidayPrices.length)
    : null;
  console.log(`     样本：${holidayPrices.length}, 均价：¥${holidayAvg || 'N/A'}`);
  
  await sleep(3000);
  
  // 平时价格
  console.log(`  📅 平时`);
  const normalData = await searchBooking(city.name, CONFIG.normalCheckIn, CONFIG.normalCheckOut);
  const normalPrices = extractPrices(normalData);
  const normalAvg = normalPrices.length > 0
    ? Math.round(normalPrices.reduce((a, b) => a + b, 0) / normalPrices.length)
    : null;
  console.log(`     样本：${normalPrices.length}, 均价：¥${normalAvg || 'N/A'}`);
  
  return { holidayAvg, normalAvg };
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

// 主函数
async function main() {
  console.log('🚀 Booking.com 价格采集');
  console.log('='.repeat(60));
  console.log(`城市数量：${CITIES.length}`);
  console.log('='.repeat(60));
  
  const results = [];
  
  for (const city of CITIES) {
    const { holidayAvg, normalAvg } = await collectCity(city);
    
    if (holidayAvg || normalAvg) {
      const premiumRate = holidayAvg && normalAvg
        ? ((holidayAvg - normalAvg) / normalAvg * 100).toFixed(1)
        : null;
      
      results.push({
        id: city.id,
        name_cn: city.name_cn,
        province: city.province,
        normal_price: normalAvg,
        holiday_price: holidayAvg,
        premium_rate: premiumRate ? parseFloat(premiumRate) : null,
        data_source: 'Booking.com',
        collected_at: new Date().toISOString()
      });
    }
    
    await sleep(Math.random() * 3000 + 2000);
  }
  
  fs.writeFileSync(path.join(__dirname, CONFIG.outputFile), JSON.stringify(results, null, 2));
  
  console.log('\n✅ 采集完成！');
  const valid = results.filter(r => r.normal_price && r.holiday_price);
  if (valid.length > 0) {
    const avg = valid.reduce((s, r) => s + r.premium_rate, 0) / valid.length;
    console.log(`平均涨幅：${avg.toFixed(1)}%`);
    console.log('\nTop 5 推荐:');
    [...valid].sort((a, b) => a.premium_rate - b.premium_rate).slice(0, 5).forEach((c, i) => {
      console.log(`  ${i+1}. ${c.name_cn}: ¥${c.normal_price}→¥${c.holiday_price} (${c.premium_rate}%)`);
    });
  }
}

main().catch(console.error);
