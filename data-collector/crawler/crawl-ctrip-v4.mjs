// ============================================================
// 携程酒店价格爬虫 v4 - 单实例多 context + 充分等待
// ============================================================
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const CITIES = [
  { name: '三亚', en: 'Sanya', cityId: 53 },
  { name: '上海', en: 'Shanghai', cityId: 2 },
  { name: '北京', en: 'Beijing', cityId: 1 },
  { name: '成都', en: 'Chengdu', cityId: 70 },
  { name: '杭州', en: 'Hangzhou', cityId: 14 },
  { name: '厦门', en: 'Xiamen', cityId: 40 },
  { name: '桂林', en: 'Guilin', cityId: 75 },
  { name: '丽江', en: 'Lijiang', cityId: 58 },
  { name: '大理', en: 'Dali', cityId: 54 },
  { name: '西安', en: 'Xian', cityId: 43 },
];

async function extractPrices(page) {
  await page.waitForTimeout(10000);
  
  return page.evaluate(() => {
    const found = new Set();
    const allElements = document.querySelectorAll('*');
    for (const el of allElements) {
      if (el.children.length > 8) continue;
      const text = el.textContent?.trim();
      if (text && /¥/.test(text)) {
        const matches = text.match(/¥\s*(\d+)/g);
        if (matches) {
          matches.forEach(m => {
            const num = parseInt(m.replace(/[¥\s]/g, ''));
            if (num > 50 && num < 15000) found.add(num);
          });
        }
      }
    }
    return [...found].sort((a, b) => a - b);
  });
}

async function main() {
  console.log('🚀 携程酒店价格爬虫 v4');
  console.log('');
  
  const browser = await chromium.launch({ 
    headless: false,
    args: ['--disable-blink-features=AutomationControlled', '--window-size=1280,900']
  });
  
  const results = [];
  
  for (let i = 0; i < CITIES.length; i++) {
    const city = CITIES[i];
    console.log(`[${i + 1}/${CITIES.length}] ${city.name}`);
    
    for (const label of ['节假日', '非节假日']) {
      const checkIn = label === '节假日' ? '2026-05-01' : '2026-05-18';
      const checkOut = label === '节假日' ? '2026-05-03' : '2026-05-20';
      
      console.log(`  📅 ${label} (${checkIn}-${checkOut})...`);
      
      // 每次用新的 context 避免缓存
      const context = await browser.newContext({
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        viewport: { width: 1280, height: 900 }
      });
      
      await context.addInitScript(() => {
        Object.defineProperty(navigator, 'webdriver', { get: () => false });
      });
      
      const page = await context.newPage();
      
      const url = `https://hotels.ctrip.com/hotels/list?city=${city.cityId}&checkin=${checkIn}&checkout=${checkOut}`;
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      
      // 等待列表加载
      try {
        await page.waitForSelector('[class*="hotel"], [class*="Hotel"], [class*="list"]', { timeout: 15000 });
      } catch {}
      
      const priceList = await extractPrices(page);
      
      if (priceList.length > 0) {
        const top20 = priceList.slice(0, 20);
        const avg = Math.round(top20.reduce((a, b) => a + b, 0) / top20.length);
        const data = {
          min: priceList[0],
          avg,
          max: priceList[priceList.length - 1],
          count: priceList.length
        };
        
        if (label === '节假日') {
          if (!results[i]) results[i] = { city: city.name };
          results[i].holiday = data;
        } else {
          if (!results[i]) results[i] = { city: city.name };
          results[i].normal = data;
        }
        console.log(`     ✅ ¥${data.min}-¥${data.avg}(均) 共${data.count}个价格`);
      } else {
        console.log(`     ⚠️ 无价格数据`);
        if (!results[i]) results[i] = { city: city.name };
        if (label === '节假日') results[i].holiday = null;
        else results[i].normal = null;
      }
      
      await context.close();
      await new Promise(r => setTimeout(r, 1500));
    }
    
    await new Promise(r => setTimeout(r, 2000));
  }
  
  await browser.close();
  
  // 计算冷门指数
  results.forEach(r => {
    const holidayAvg = r.holiday?.avg || 0;
    const normalAvg = r.normal?.avg || holidayAvg || 300;
    const rate = holidayAvg && normalAvg ? Math.round(((holidayAvg - normalAvg) / normalAvg) * 100) : 0;
    r.cold_score = Math.max(0, Math.min(100, 100 - rate));
    r.premium_rate = rate + '%';
    r.cold_level = rate < 10 ? '❄️冷门' : rate < 30 ? '⚡温和' : rate < 60 ? '🔶渐热' : '🔥热门';
  });
  
  // 保存
  const outputPath = path.join(__dirname, '..', 'hotel_prices_ctrip_v4.json');
  fs.writeFileSync(outputPath, JSON.stringify(results.filter(r => r.holiday || r.normal), null, 2), 'utf-8');
  console.log(`\n💾 数据已保存：${outputPath}`);
  
  // 打印汇总
  const validResults = results.filter(r => r.holiday || r.normal);
  console.log('\n' + '='.repeat(75));
  console.log('📊 结果汇总');
  console.log('='.repeat(75));
  console.log('城市\t\t节假日均价\t非节假日均价\t溢价率\t\t等级');
  console.log('-'.repeat(75));
  validResults.forEach(r => {
    const h = r.holiday ? `¥${r.holiday.avg}` : '-';
    const n = r.normal ? `¥${r.normal.avg}` : '-';
    const pad = r.city.length >= 4 ? '\t' : '\t\t';
    console.log(`${r.city}${pad}${h}\t\t${n}\t\t${r.premium_rate}\t\t${r.cold_level}`);
  });
  
  const sorted = [...validResults].sort((a, b) => b.cold_score - a.cold_score);
  console.log('\n❄️ 冷门 TOP 3：');
  sorted.slice(0, 3).forEach((r, idx) => {
    console.log(`  ${idx + 1}. ${r.city} (${r.cold_level}) 溢价${r.premium_rate}`);
  });
  
  console.log('\n🔥 热门 TOP 3：');
  sorted.reverse().slice(0, 3).forEach((r, idx) => {
    console.log(`  ${idx + 1}. ${r.city} (${r.cold_level}) 溢价${r.premium_rate}`);
  });
}

main().catch(console.error);
