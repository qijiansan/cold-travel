// ============================================================
// 美团酒店价格采集 - 使用公开 API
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
  outputFile: 'meituan-prices.json',
  checkpointFile: 'meituan-checkpoint.json'
};

const CITIES = [
  { id: 'pingyao', name: 'pingyao', name_cn: '平遥', province: '山西省' },
  { id: 'anshun', name: 'anshun', name_cn: '安顺', province: '贵州省' },
  { id: 'changchun', name: 'changchun', name_cn: '长春', province: '吉林省' },
  { id: 'arxan', name: 'arxan', name_cn: '阿尔山', province: '内蒙古自治区' },
  { id: 'hohhot', name: 'hohhot', name_cn: '呼和浩特', province: '内蒙古自治区' },
  { id: 'beijing', name: 'beijing', name_cn: '北京', province: '北京市' },
  { id: 'shanghai', name: 'shanghai', name_cn: '上海', province: '上海市' },
  { id: 'xian', name: 'xian', name_cn: '西安', province: '陕西省' },
  { id: 'chengdu', name: 'chengdu', name_cn: '成都', province: '四川省' },
  { id: 'chongqing', name: 'chongqing', name_cn: '重庆', province: '重庆市' },
  { id: 'hangzhou', name: 'hangzhou', name_cn: '杭州', province: '浙江省' },
  { id: 'nanjing', name: 'nanjing', name_cn: '南京', province: '江苏省' },
  { id: 'sanya', name: 'sanya', name_cn: '三亚', province: '海南省' },
  { id: 'guilin', name: 'guilin', name_cn: '桂林', province: '广西壮族自治区' },
  { id: 'kunming', name: 'kunming', name_cn: '昆明', province: '云南省' },
  { id: 'lijiang', name: 'lijiang', name_cn: '丽江', province: '云南省' },
  { id: 'dali', name: 'dali', name_cn: '大理', province: '云南省' },
  { id: 'xiamen', name: 'xiamen', name_cn: '厦门', province: '福建省' },
  { id: 'qingdao', name: 'qingdao', name_cn: '青岛', province: '山东省' },
  { id: 'dalian', name: 'dalian', name_cn: '大连', province: '辽宁省' }
];

async function searchMeituan(city, checkIn, checkOut) {
  const url = `https://hotel.meituan.com/api/v2/search?city=${city}&checkin=${checkIn}&checkout=${checkOut}&guestNum=2&roomNum=1`;
  
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X)',
        'Accept': 'application/json'
      }
    });
    
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    console.log(`  API 失败：${error.message}`);
    return null;
  }
}

function extractPrices(data) {
  if (!data?.data?.hotelList) return [];
  return data.data.hotelList
    .map(h => h.minPrice || h.price)
    .filter(p => p && p >= 100 && p <= 2000 && p !== 1999);
}

async function collectCity(city) {
  console.log(`\n📍 ${city.name_cn}`);
  
  console.log(`  📅 五一`);
  const holidayData = await searchMeituan(city.name, CONFIG.holidayCheckIn, CONFIG.holidayCheckOut);
  const holidayPrices = extractPrices(holidayData);
  const holidayAvg = holidayPrices.length > 0 ? Math.round(holidayPrices.reduce((a,b)=>a+b,0)/holidayPrices.length) : null;
  console.log(`     样本：${holidayPrices.length}, 均价：¥${holidayAvg||'N/A'}`);
  
  await sleep(5000);
  
  console.log(`  📅 平时`);
  const normalData = await searchMeituan(city.name, CONFIG.normalCheckIn, CONFIG.normalCheckOut);
  const normalPrices = extractPrices(normalData);
  const normalAvg = normalPrices.length > 0 ? Math.round(normalPrices.reduce((a,b)=>a+b,0)/normalPrices.length) : null;
  console.log(`     样本：${normalPrices.length}, 均价：¥${normalAvg||'N/A'}`);
  
  return { holidayAvg, normalAvg };
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function main() {
  console.log('🚀 美团酒店价格采集\n');
  const results = [];
  
  for (const city of CITIES) {
    const { holidayAvg, normalAvg } = await collectCity(city);
    
    if (holidayAvg || normalAvg) {
      const premiumRate = holidayAvg && normalAvg ? ((holidayAvg - normalAvg) / normalAvg * 100).toFixed(1) : null;
      results.push({
        id: city.id,
        name_cn: city.name_cn,
        province: city.province,
        normal_price: normalAvg,
        holiday_price: holidayAvg,
        premium_rate: premiumRate ? parseFloat(premiumRate) : null,
        data_source: '美团酒店 API',
        collected_at: new Date().toISOString()
      });
    }
    
    await sleep(Math.random() * 5000 + 5000);
  }
  
  fs.writeFileSync(path.join(__dirname, CONFIG.outputFile), JSON.stringify(results, null, 2));
  
  console.log('\n✅ 采集完成！');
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
