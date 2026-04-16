// ============================================================
// Booking.com 酒店价格采集 - 节假日 vs 非节假日
// API: RapidAPI Booking.com (Tipsters CO)
// ============================================================

const API_KEY = 'ef6f46c7demshadf72996917036fp1a123ajsn52fcacb62cc5';
const BASE = 'https://booking-com.p.rapidapi.com';

const HEADERS = {
  'x-rapidapi-key': API_KEY,
  'x-rapidapi-host': 'booking-com.p.rapidapi.com'
};

// 中国地级市（第一批：热门旅游城市）
const CITIES = [
  'Sanya', 'Shanghai', 'Beijing', 'Chengdu', 'Hangzhou',
  'Xiamen', 'Guilin', 'Lijiang', 'Dali', 'Xian',
  'Chongqing', 'Qingdao', 'Kunming', 'Zhangjiajie', 'Nanjing',
  'Suzhou', 'Changsha', 'Guangzhou', 'Shenzhen', 'Wuhan'
];

// 日期
const HOLIDAY_CHECKIN = '2026-05-01';
const HOLIDAY_CHECKOUT = '2026-05-03';
const NORMAL_CHECKIN = '2026-05-18';
const NORMAL_CHECKOUT = '2026-05-20';

async function fetchJSON(url) {
  const resp = await fetch(url, { headers: HEADERS });
  if (!resp.ok) throw new Error(`${resp.status}: ${resp.statusText}`);
  return resp.json();
}

// 搜索城市 location
async function searchLocation(cityName) {
  const url = `${BASE}/v1/hotels/locations?locale=en-gb&name=${cityName}`;
  const data = await fetchJSON(url);
  // 找中国城市
  const china = data.find(d => d.cc1 === 'cn');
  return china || data[0];
}

// 搜索酒店价格
async function searchHotels(destId, destType, checkin, checkout) {
  const url = `${BASE}/v1/hotels/search?page_number=0&dest_type=${destType}&dest_id=${destId}&locale=en-gb&units=metric&include_adjacency=true&filter_by_currency=CNY&order_by=popularity&checkin_date=${checkin}&checkout_date=${checkout}&room_number=1&adults_number=2`;
  const data = await fetchJSON(url);
  
  const prices = data.result
    .map(h => h.min_total_price)
    .filter(p => p > 0);
  
  if (prices.length === 0) return null;
  
  return {
    count: prices.length,
    min: Math.round(prices[0]),
    avg: Math.round(prices.slice(0, 20).reduce((a, b) => a + b, 0) / Math.min(prices.length, 20)),
    max: Math.round(prices[prices.length - 1]),
    all: prices.slice(0, 20).map(p => Math.round(p))
  };
}

async function main() {
  console.log('🚀 Booking.com 酒店价格采集');
  console.log(`📋 城市数：${CITIES.length}`);
  console.log(`📅 节假日：${HOLIDAY_CHECKIN} ~ ${HOLIDAY_CHECKOUT}`);
  console.log(`📅 非节假日：${NORMAL_CHECKIN} ~ ${NORMAL_CHECKOUT}`);
  console.log('='.repeat(65));
  
  const results = [];
  let successCount = 0;
  let failCount = 0;
  
  for (let i = 0; i < CITIES.length; i++) {
    const cityName = CITIES[i];
    console.log(`\n[${i + 1}/${CITIES.length}] ${cityName}`);
    
    try {
      // 搜索城市
      const loc = await searchLocation(cityName);
      if (!loc || loc.dest_type !== 'city') {
        console.log(`  ⚠️ 未找到城市数据`);
        failCount++;
        continue;
      }
      console.log(`  📍 dest_id: ${loc.dest_id}, 酒店数: ${loc.nr_hotels}`);
      
      // 节假日价格
      console.log(`  📅 节假日...`);
      const holidayData = await searchHotels(loc.dest_id, loc.dest_type, HOLIDAY_CHECKIN, HOLIDAY_CHECKOUT);
      await new Promise(r => setTimeout(r, 1200));
      
      // 非节假日价格
      console.log(`  📅 非节假日...`);
      const normalData = await searchHotels(loc.dest_id, loc.dest_type, NORMAL_CHECKIN, NORMAL_CHECKOUT);
      await new Promise(r => setTimeout(r, 1200));
      
      const holidayAvg = holidayData?.avg || 0;
      const normalAvg = normalData?.avg || holidayData?.avg || 300;
      const rate = holidayAvg && normalAvg ? Math.round(((holidayAvg - normalAvg) / normalAvg) * 100) : 0;
      const score = Math.max(0, Math.min(100, 100 - rate));
      const level = rate < 10 ? '❄️冷门' : rate < 30 ? '⚡温和' : rate < 60 ? '🔶渐热' : '🔥热门';
      
      results.push({
        city: cityName,
        city_cn: loc.label || cityName,
        dest_id: loc.dest_id,
        hotel_count: loc.nr_hotels,
        holiday: holidayData ? { min: holidayData.min, avg: holidayData.avg, max: holidayData.max, count: holidayData.count } : null,
        normal: normalData ? { min: normalData.min, avg: normalData.avg, max: normalData.max, count: normalData.count } : null,
        cold_score: score,
        cold_level: level,
        premium_rate: rate + '%'
      });
      
      console.log(`  节假日：${holidayData ? `¥${holidayData.min}-¥${holidayData.avg}(均) 共${holidayData.count}家` : '无数据'}`);
      console.log(`  非节假日：${normalData ? `¥${normalData.min}-¥${normalData.avg}(均) 共${normalData.count}家` : '无数据'}`);
      console.log(`  溢价率：${rate}% | ${level}`);
      
      successCount++;
    } catch (error) {
      console.log(`  ❌ 采集失败：${error.message}`);
      failCount++;
    }
  }
  
  // 保存结果
  const fs = await import('fs');
  const path = await import('path');
  const { fileURLToPath } = await import('url');
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  
  const outputPath = path.join(__dirname, '..', 'hotel_prices_booking.json');
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2), 'utf-8');
  console.log(`\n💾 数据已保存：${outputPath}`);
  
  // 打印汇总
  console.log('\n' + '='.repeat(75));
  console.log('📊 酒店价格对比结果');
  console.log('='.repeat(75));
  console.log('城市\t\t节假日均价\t非节假日均价\t溢价率\t\t等级');
  console.log('-'.repeat(75));
  results.forEach(r => {
    const h = r.holiday ? `¥${r.holiday.avg}` : '-';
    const n = r.normal ? `¥${r.normal.avg}` : '-';
    const pad = r.city.length >= 8 ? '\t' : '\t\t';
    console.log(`${r.city}${pad}${h}\t\t${n}\t\t${r.premium_rate}\t\t${r.cold_level}`);
  });
  
  console.log(`\n✅ 成功：${successCount} | ❌ 失败：${failCount}`);
  
  console.log('\n❄️ 冷门 TOP 5：');
  [...results].sort((a, b) => b.cold_score - a.cold_score).slice(0, 5).forEach((r, i) => {
    console.log(`  ${i + 1}. ${r.city} (${r.cold_level}) 节假日¥${r.holiday?.avg || '-'} vs 非节假日¥${r.normal?.avg || '-'}`);
  });
  
  console.log('\n🔥 热门 TOP 5：');
  [...results].sort((a, b) => a.cold_score - b.cold_score).slice(0, 5).forEach((r, i) => {
    console.log(`  ${i + 1}. ${r.city} (${r.cold_level}) 节假日¥${r.holiday?.avg || '-'} vs 非节假日¥${r.normal?.avg || '-'}`);
  });
}

main().catch(console.error);
