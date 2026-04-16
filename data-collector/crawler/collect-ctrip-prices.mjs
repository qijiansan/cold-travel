// ============================================================
// 携程酒店价格采集 - 低频版
// 用法：登录后在浏览器 DevTools 复制 Cookie，粘贴后运行
// ============================================================

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ========== 配置 ==========
// 登录携程后，打开 F12 → Application → Cookies → 复制完整 cookie 字符串
// 需要包含：GUID, Session, CTCID 等关键 cookie
const CTRIP_COOKIE = process.env.CTRIP_COOKIE || '在此粘贴携程Cookie';

// 需要采集价格的城市（携程城市ID + 中文名）
// 携程城市ID查询：https://hotels.ctrip.com/hotel/ 城市URL中的数字
const CITIES = [
  { name_cn: '喀纳斯', name_en: 'Kanas', ctrip_id: 464, province: '新疆' },
  { name_cn: '拉萨', name_en: 'Lhasa', ctrip_id: 49, province: '西藏' },
  { name_cn: '腾冲', name_en: 'Tengchong', ctrip_id: 388, province: '云南' },
  { name_cn: '乌鲁木齐', name_en: 'Urumqi', ctrip_id: 53, province: '新疆' },
  { name_cn: '敦煌', name_en: 'Dunhuang', ctrip_id: 102, province: '甘肃' },
  { name_cn: '张掖', name_en: 'Zhangye', ctrip_id: 671, province: '甘肃' },
  { name_cn: '哈尔滨', name_en: 'Harbin', ctrip_id: 34, province: '黑龙江' },
  { name_cn: '阳朔', name_en: 'Yangshuo', ctrip_id: 25, province: '广西' },
  { name_cn: '贵阳', name_en: 'Guiyang', ctrip_id: 52, province: '贵州' },
  { name_cn: '凤凰古城', name_en: 'Fenghuang', ctrip_id: 462, province: '湖南' },
  { name_cn: '平遥古城', name_en: 'Pingyao', ctrip_id: 347, province: '山西' },
  // 黄果树不是城市，是景区，用安顺市替代
  { name_cn: '黄果树', name_en: 'Huangguoshu', ctrip_id: 662, province: '贵州', note: '安顺市' },
];

// 节假日 vs 非节假日（同 Booking 采集日期）
const HOLIDAY_CHECKIN = '2026-05-01';
const HOLIDAY_CHECKOUT = '2026-05-03';
const NORMAL_CHECKIN = '2026-05-18';
const NORMAL_CHECKOUT = '2026-05-20';

// 请求间隔（毫秒）- 低频，避免被封
const REQUEST_DELAY = 5000;

// ========== 爬虫逻辑 ==========

const BASE_URL = 'https://hotels.ctrip.com/restapi/soa2/16196/json/hotel/search';

const HEADERS = {
  'Content-Type': 'application/json',
  'Cookie': CTRIP_COOKIE,
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Referer': 'https://hotels.ctrip.com/',
  'Origin': 'https://hotels.ctrip.com',
};

function buildSearchPayload(cityId, checkin, checkout) {
  return {
    request: {
      cityId: cityId,
      checkIn: checkin,
      checkOut: checkout,
      roomCount: 1,
      adultNum: 2,
      childAges: [],
      searchType: 'city',
      sortType: 'default',
      pageNo: 1,
      pageSize: 20,
    },
    head: {
      cid: '09031030311014124838',
      ctok: '',
      cver: '1.0',
      lang: '01',
      sid: '8888',
      syscode: '09',
      auth: '',
    },
  };
}

async function delay(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function fetchHotelPrices(cityId, checkin, checkout) {
  const payload = buildSearchPayload(cityId, checkin, checkout);
  
  const resp = await fetch(BASE_URL, {
    method: 'POST',
    headers: HEADERS,
    body: JSON.stringify(payload),
  });
  
  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status}: ${resp.statusText}`);
  }
  
  const data = await resp.json();
  
  // 解析携程返回的酒店列表
  if (!data || !data.response || !data.response.hotelList) {
    return null;
  }
  
  const hotels = data.response.hotelList.hotels || [];
  const prices = hotels
    .map(h => h.lowestPrice || h.price || 0)
    .filter(p => p > 0);
  
  if (prices.length === 0) return null;
  
  return {
    count: prices.length,
    min: Math.min(...prices),
    avg: Math.round(prices.reduce((a, b) => a + b, 0) / prices.length),
    max: Math.max(...prices),
    all: prices.slice(0, 20),
  };
}

async function main() {
  console.log('🚀 携程酒店价格采集（低频版）');
  console.log(`📋 城市数：${CITIES.length}`);
  console.log(`📅 节假日：${HOLIDAY_CHECKIN} ~ ${HOLIDAY_CHECKOUT}`);
  console.log(`📅 非节假日：${NORMAL_CHECKIN} ~ ${NORMAL_CHECKOUT}`);
  console.log(`⏱️ 请求间隔：${REQUEST_DELAY}ms`);
  console.log('='.repeat(65));
  
  if (CTRIP_COOKIE === '在此粘贴携程Cookie') {
    console.log('\n❌ 请先登录携程，复制 Cookie 后设置环境变量：');
    console.log('   $env:CTRP_COOKIE = "你的Cookie字符串"');
    console.log('   或者在脚本中直接修改 CTRIP_COOKIE 变量');
    return;
  }
  
  const results = [];
  let successCount = 0;
  let failCount = 0;
  
  for (let i = 0; i < CITIES.length; i++) {
    const city = CITIES[i];
    console.log(`\n[${i + 1}/${CITIES.length}] ${city.name_cn}（ID: ${city.ctrip_id}）`);
    
    try {
      // 节假日价格
      console.log(`  📅 节假日...`);
      const holidayData = await fetchHotelPrices(city.ctrip_id, HOLIDAY_CHECKIN, HOLIDAY_CHECKOUT);
      await delay(REQUEST_DELAY);
      
      // 非节假日价格
      console.log(`  📅 非节假日...`);
      const normalData = await fetchHotelPrices(city.ctrip_id, NORMAL_CHECKIN, NORMAL_CHECKOUT);
      await delay(REQUEST_DELAY);
      
      const holidayAvg = holidayData?.avg || 0;
      const normalAvg = normalData?.avg || holidayData?.avg || 300;
      const rate = holidayAvg && normalAvg ? Math.round(((holidayAvg - normalAvg) / normalAvg) * 100) : 0;
      const score = Math.max(0, Math.min(100, 100 - rate));
      const level = rate < 10 ? '❄️冷门' : rate < 30 ? '⚡温和' : rate < 60 ? '🔶渐热' : '🔥热门';
      
      const result = {
        city: city.name_cn,
        city_en: city.name_en,
        ctrip_id: city.ctrip_id,
        holiday: holidayData ? { min: holidayData.min, avg: holidayData.avg, max: holidayData.max, count: holidayData.count } : null,
        normal: normalData ? { min: normalData.min, avg: normalData.avg, max: normalData.max, count: normalData.count } : null,
        cold_score: score,
        cold_level: level,
        premium_rate: rate + '%',
      };
      
      results.push(result);
      console.log(`  节假日：${holidayData ? `¥${holidayData.min}-¥${holidayData.avg}(均) ${holidayData.count}家` : '无数据'}`);
      console.log(`  非节假日：${normalData ? `¥${normalData.min}-¥${normalData.avg}(均) ${normalData.count}家` : '无数据'}`);
      console.log(`  溢价率：${rate}% | ${level} | 冷门指数: ${score}`);
      
      successCount++;
    } catch (error) {
      console.log(`  ❌ 采集失败：${error.message}`);
      failCount++;
    }
  }
  
  // 保存结果
  const outputPath = path.join(__dirname, '..', 'ctrip_china_prices.json');
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2), 'utf-8');
  console.log(`\n💾 数据已保存：${outputPath}`);
  
  // 打印汇总
  console.log('\n' + '='.repeat(75));
  console.log('📊 携程酒店价格对比结果');
  console.log('='.repeat(75));
  results.forEach(r => {
    const h = r.holiday ? `¥${r.holiday.avg}` : '-';
    const n = r.normal ? `¥${r.normal.avg}` : '-';
    console.log(`${r.city}\t\t节假日:${h}\t非节假日:${n}\t溢价:${r.premium_rate}\t${r.cold_level}`);
  });
  
  console.log(`\n✅ 成功：${successCount} | ❌ 失败：${failCount}`);
  
  // 冷门 TOP 5
  console.log('\n❄️ 冷门 TOP 5:');
  [...results].sort((a, b) => b.cold_score - a.cold_score).slice(0, 5).forEach((r, i) => {
    console.log(`  ${i + 1}. ${r.city} (${r.cold_level}) 冷门指数: ${r.cold_score}`);
  });
}

main().catch(console.error);
