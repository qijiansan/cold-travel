// 去哪儿酒店价格爬虫 - 有头模式 + 手动登录
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const CITIES = [
  { name: '三亚', pinyin: 'sanya' },
  { name: '上海', pinyin: 'shanghai' },
  { name: '北京', pinyin: 'beijing' },
  { name: '成都', pinyin: 'chengdu' },
  { name: '杭州', pinyin: 'hangzhou' },
  { name: '厦门', pinyin: 'xiamen' },
  { name: '桂林', pinyin: 'guilin' },
  { name: '丽江', pinyin: 'lijiang' },
  { name: '大理', pinyin: 'dali' },
  { name: '西安', pinyin: 'xian' },
];

async function getHotelPrices(page, city, checkIn, checkOut) {
  const url = `https://hotel.qunar.com/city/${city.pinyin}/#fromDate=${checkIn}&toDate=${checkOut}`;
  
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(4000);
    
    const prices = await page.evaluate(() => {
      const found = [];
      const all = document.querySelectorAll('*');
      for (const el of all) {
        if (el.children.length > 10) continue;
        const text = el.textContent?.trim();
        if (text && /¥/.test(text) && text.length < 50) {
          const match = text.match(/¥\s*(\d+)/);
          if (match) {
            const price = parseInt(match[1]);
            if (price > 50 && price < 10000) {
              found.push(price);
            }
          }
        }
      }
      return [...new Set(found)].sort((a, b) => a - b);
    });
    
    if (prices.length > 0) {
      return {
        min: prices[0],
        avg: Math.round(prices.slice(0, 20).reduce((a, b) => a + b, 0) / Math.min(prices.length, 20)),
        max: prices[prices.length - 1],
        count: prices.length,
        all: prices.slice(0, 20)
      };
    }
    
    return null;
  } catch (error) {
    console.log(`    ❌ 失败：${error.message.substring(0, 100)}`);
    return null;
  }
}

async function main() {
  console.log('🚀 去哪儿酒店价格爬虫（有头模式）');
  console.log('');
  
  const browser = await chromium.launch({ 
    headless: false,
    args: ['--disable-blink-features=AutomationControlled', '--window-size=1280,800']
  });
  
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    viewport: { width: 1280, height: 800 }
  });
  
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
    window.navigator.chrome = { runtime: {} };
  });
  
  const page = await context.newPage();
  
  console.log('📱 正在打开去哪儿酒店页面...');
  await page.goto('https://www.qunar.com', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  
  console.log('');
  console.log('👉 请在浏览器中完成登录：');
  console.log('   1. 点击右上角"登录"按钮');
  console.log('   2. 扫码或输入手机号登录');
  console.log('   3. 登录成功后按回车继续');
  console.log('');
  
  await new Promise(resolve => {
    process.stdin.once('data', resolve);
  });
  
  // 保存 cookies 以便后续使用
  const cookies = await context.cookies();
  fs.writeFileSync(path.join(__dirname, 'qunar-cookies.json'), JSON.stringify(cookies, null, 2));
  console.log('✅ Cookies 已保存');
  
  console.log('');
  console.log('🔍 开始抓取价格数据...');
  console.log('');
  
  const results = [];
  
  for (let i = 0; i < CITIES.length; i++) {
    const city = CITIES[i];
    console.log(`[${i + 1}/${CITIES.length}] ${city.name}`);
    
    const holidayData = await getHotelPrices(page, city, '2026-05-01', '2026-05-03');
    await page.waitForTimeout(2000 + Math.random() * 1000);
    
    const normalData = await getHotelPrices(page, city, '2026-05-18', '2026-05-20');
    await page.waitForTimeout(2000 + Math.random() * 1000);
    
    const holidayAvg = holidayData?.avg || 0;
    const normalAvg = normalData?.avg || holidayData?.avg || 300;
    
    const rate = holidayAvg && normalAvg ? Math.round(((holidayAvg - normalAvg) / normalAvg) * 100) : 0;
    const score = Math.max(0, Math.min(100, 100 - rate));
    const level = rate < 10 ? '❄️冷门' : rate < 30 ? '⚡温和' : rate < 60 ? '🔶渐热' : '🔥热门';
    
    results.push({
      city: city.name,
      pinyin: city.pinyin,
      holiday: holidayData ? { min: holidayData.min, avg: holidayData.avg, max: holidayData.max } : null,
      normal: normalData ? { min: normalData.min, avg: normalData.avg, max: normalData.max } : null,
      cold_score: score,
      cold_level: level,
      premium_rate: rate + '%'
    });
    
    console.log(`  节假日：${holidayData ? `¥${holidayData.min}-¥${holidayData.avg}(均)` : '无数据'}`);
    console.log(`  非节假日：${normalData ? `¥${normalData.min}-¥${normalData.avg}(均)` : '无数据'}`);
    console.log(`  溢价率：${rate}% | ${level}`);
  }
  
  await browser.close();
  
  const outputPath = path.join(__dirname, '..', 'hotel_prices_real.json');
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2), 'utf-8');
  console.log(`\n💾 数据已保存：${outputPath}`);
  
  console.log('\n📊 结果汇总：');
  console.log('城市\t\t节假日均价\t非节假日均价\t溢价率\t\t等级');
  results.forEach(r => {
    const h = r.holiday ? `¥${r.holiday.avg}` : '-';
    const n = r.normal ? `¥${r.normal.avg}` : '-';
    const pad = r.city.length >= 4 ? '\t' : '\t\t';
    console.log(`${r.city}${pad}${h}\t\t${n}\t\t${r.premium_rate}\t\t${r.cold_level}`);
  });
  
  console.log('\n❄️ 冷门 TOP 3：');
  results.sort((a, b) => b.cold_score - a.cold_score).slice(0, 3).forEach((r, i) => {
    console.log(`  ${i + 1}. ${r.city} (${r.cold_level})`);
  });
  
  console.log('\n🔥 热门 TOP 3：');
  results.sort((a, b) => a.cold_score - b.cold_score).slice(0, 3).forEach((r, i) => {
    console.log(`  ${i + 1}. ${r.city} (${r.cold_level})`);
  });
}

main().catch(console.error);
