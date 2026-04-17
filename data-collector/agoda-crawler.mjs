// ============================================================
// Agoda 酒店价格采集 - 真实 API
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
  outputFile: 'agoda-prices.json'
};

// 中国城市（Agoda 用英文名）
const CITIES = [
  { id: 'pingyao', name: 'Pingyao', name_cn: '平遥' },
  { id: 'anshun', name: 'Anshun', name_cn: '安顺' },
  { id: 'changchun', name: 'Changchun', name_cn: '长春' },
  { id: 'beijing', name: 'Beijing', name_cn: '北京' },
  { id: 'shanghai', name: 'Shanghai', name_cn: '上海' },
  { id: 'xian', name: 'Xi An', name_cn: '西安' },
  { id: 'chengdu', name: 'Chengdu', name_cn: '成都' },
  { id: 'chongqing', name: 'Chongqing', name_cn: '重庆' },
  { id: 'hangzhou', name: 'Hangzhou', name_cn: '杭州' },
  { id: 'nanjing', name: 'Nanjing', name_cn: '南京' },
  { id: 'sanya', name: 'Sanya', name_cn: '三亚' },
  { id: 'guilin', name: 'Guilin', name_cn: '桂林' },
  { id: 'kunming', name: 'Kunming', name_cn: '昆明' },
  { id: 'lijiang', name: 'Lijiang', name_cn: '丽江' },
  { id: 'dali', name: 'Dali', name_cn: '大理' },
  { id: 'xiamen', name: 'Xiamen', name_cn: '厦门' },
  { id: 'qingdao', name: 'Qingdao', name_cn: '青岛' },
  { id: 'dalian', name: 'Dalian', name_cn: '大连' },
  { id: 'harbin', name: 'Harbin', name_cn: '哈尔滨' },
  { id: 'guangzhou', name: 'Guangzhou', name_cn: '广州' },
  { id: 'shenzhen', name: 'Shenzhen', name_cn: '深圳' },
  { id: 'wuhan', name: 'Wuhan', name_cn: '武汉' },
  { id: 'changsha', name: 'Changsha', name_cn: '长沙' },
  { id: 'tianjin', name: 'Tianjin', name_cn: '天津' },
  { id: 'suzhou', name: 'Suzhou', name_cn: '苏州' },
  { id: 'zhuhai', name: 'Zhuhai', name_cn: '珠海' },
  { id: 'haikou', name: 'Haikou', name_cn: '海口' },
  { id: 'huangshan', name: 'Huangshan', name_cn: '黄山' },
  { id: 'zhangjiajie', name: 'Zhangjiajie', name_cn: '张家界' },
  { id: 'jiuzhaigou', name: 'Jiuzhaigou', name_cn: '九寨沟' }
];

// Agoda 搜索 API
async function searchAgoda(city, checkIn, checkOut) {
  const url = 'https://search-agoda.akamaized.net/';
  const params = new URLSearchParams({
    q: city,
    checkin: checkIn,
    checkout: checkOut,
    rooms: '1',
    adults: '2',
    children: '0',
    lang: 'zh-CN',
    currency: 'CNY'
  });
  
  try {
    const response = await fetch(`${url}?${params.toString()}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json',
        'Referer': 'https://www.agoda.com/'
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
  if (!data || !data.results) return [];
  
  return data.results
    .map(h => h.price?.finalPrice || h.price?.currentPrice)
    .filter(p => p && p >= 100 && p <= 5000);
}

// 采集城市
async function collectCity(city) {
  console.log(`\n📍 ${city.name_cn} (${city.name})`);
  
  // 五一
  console.log(`  📅 五一`);
  const holidayData = await searchAgoda(city.name, CONFIG.holidayCheckIn, CONFIG.holidayCheckOut);
  const holidayPrices = extractPrices(holidayData);
  const holidayAvg = holidayPrices.length > 0 
    ? Math.round(holidayPrices.reduce((a,b)=>a+b,0)/holidayPrices.length) 
    : null;
  console.log(`     样本：${holidayPrices.length}, 均价：¥${holidayAvg||'N/A'}`);
  
  await sleep(2000);
  
  // 平时
  console.log(`  📅 平时`);
  const normalData = await searchAgoda(city.name, CONFIG.normalCheckIn, CONFIG.normalCheckOut);
  const normalPrices = extractPrices(normalData);
  const normalAvg = normalPrices.length > 0 
    ? Math.round(normalPrices.reduce((a,b)=>a+b,0)/normalPrices.length) 
    : null;
  console.log(`     样本：${normalPrices.length}, 均价：¥${normalAvg||'N/A'}`);
  
  return { holidayAvg, normalAvg };
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

// 主函数
async function main() {
  console.log('🚀 Agoda 价格采集');
  console.log('='.repeat(60));
  console.log(`城市：${CITIES.length}`);
  console.log('='.repeat(60));
  
  const results = [];
  
  for (const city of CITIES) {
    const { holidayAvg, normalAvg } = await collectCity(city);
    
    if (holidayAvg || normalAvg) {
      const rate = holidayAvg && normalAvg 
        ? ((holidayAvg - normalAvg) / normalAvg * 100).toFixed(1) 
        : null;
      
      results.push({
        id: city.id,
        name_cn: city.name_cn,
        normal_price: normalAvg,
        holiday_price: holidayAvg,
        premium_rate: rate ? parseFloat(rate) : null,
        data_source: 'Agoda',
        collected_at: new Date().toISOString()
      });
    }
    
    await sleep(Math.random() * 2000 + 1000);
  }
  
  fs.writeFileSync(path.join(__dirname, CONFIG.outputFile), JSON.stringify(results, null, 2));
  
  console.log('\n✅ 完成！');
  const valid = results.filter(r => r.normal_price && r.holiday_price);
  if (valid.length > 0) {
    const avg = valid.reduce((s,r)=>s+r.premium_rate,0)/valid.length;
    console.log(`平均涨幅：${avg.toFixed(1)}%`);
    console.log('\nTop 5 推荐:');
    [...valid].sort((a,b)=>a.premium_rate-b.premium_rate).slice(0,5).forEach((c,i)=>{
      console.log(`  ${i+1}. ${c.name_cn}: ¥${c.normal_price}→¥${c.holiday_price} (${c.premium_rate}%)`);
    });
  }
}

main().catch(console.error);
