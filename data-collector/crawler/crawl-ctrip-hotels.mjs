// ============================================================
// 携程酒店价格爬虫 - 有头模式 + 手动登录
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

async function extractPrices(page, cityName) {
  try {
    await page.waitForTimeout(5000);
    
    const prices = await page.evaluate(() => {
      const found = new Set();
      
      // 携程酒店列表页面的价格元素
      const selectors = [
        '.hotel-price .price',
        '.hotel-info-price .price',
        '[class*="price"]',
        '[class*="Price"]',
        '.list-item .price',
        '.hotel-item .price',
        '.hotel-price-list .price',
        '[data-traceprice]',
      ];
      
      for (const selector of selectors) {
        const elements = document.querySelectorAll(selector);
        elements.forEach(el => {
          const text = el.textContent?.trim();
          const match = text?.match(/¥?\s*(\d+)/);
          if (match) {
            const price = parseInt(match[1]);
            if (price > 50 && price < 15000) {
              found.add(price);
            }
          }
        });
      }
      
      // 备用方案：全文搜索价格
      if (found.size < 3) {
        const allText = document.body.innerText;
        const priceMatches = allText.match(/¥\s*(\d+)/g);
        if (priceMatches) {
          priceMatches.forEach(p => {
            const num = parseInt(p.replace(/[¥\s]/g, ''));
            if (num > 50 && num < 15000) found.add(num);
          });
        }
      }
      
      return [...found].sort((a, b) => a - b);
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
    console.log(`    ⚠️ 提取失败：${error.message.substring(0, 80)}`);
    return null;
  }
}

async function main() {
  console.log('🚀 携程酒店价格爬虫（有头模式）');
  console.log('');
  
  const browser = await chromium.launch({ 
    headless: false,
    args: ['--disable-blink-features=AutomationControlled', '--window-size=1280,900']
  });
  
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    viewport: { width: 1280, height: 900 },
    locale: 'zh-CN'
  });
  
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
    window.navigator.chrome = { runtime: {} };
  });
  
  const page = await context.newPage();
  
  // 打开携程首页
  console.log('📱 打开携程首页...');
  await page.goto('https://www.ctrip.com', { waitUntil: 'domcontentloaded', timeout: 20000 });
  await page.waitForTimeout(3000);
  
  console.log('');
  console.log('👉 请在浏览器中完成登录：');
  console.log('   1. 点击右上角"登录"或"我的携程"');
  console.log('   2. 扫码或输入账号登录');
  console.log('   3. 登录成功后在这里按回车继续');
  console.log('');
  
  await new Promise(resolve => {
    process.stdin.once('data', resolve);
  });
  
  // 保存 cookies
  const cookies = await context.cookies();
  fs.writeFileSync(path.join(__dirname, 'ctrip-cookies.json'), JSON.stringify(cookies, null, 2));
  console.log('✅ Cookies 已保存');
  
  console.log('');
  console.log('🔍 开始抓取酒店价格...');
  console.log('');
  
  const results = [];
  
  for (let i = 0; i < CITIES.length; i++) {
    const city = CITIES[i];
    console.log(`[${i + 1}/${CITIES.length}] ${city.name}`);
    
    // 节假日搜索
    console.log('  📅 节假日 (5/1-5/3)...');
    const holidayUrl = `https://hotels.ctrip.com/hotel/${city.en.toLowerCase()}${city.cityId}/dt1?checkin=2026-05-01&checkout=2026-05-03`;
    await page.goto(holidayUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    const holidayData = await extractPrices(page, city.name);
    
    await page.waitForTimeout(2000 + Math.random() * 1000);
    
    // 非节假日搜索
    console.log('  📅 非节假日 (5/18-5/20)...');
    const normalUrl = `https://hotels.ctrip.com/hotel/${city.en.toLowerCase()}${city.cityId}/dt1?checkin=2026-05-18&checkout=2026-05-20`;
    await page.goto(normalUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    const normalData = await extractPrices(page, city.name);
    
    await page.waitForTimeout(2000 + Math.random() * 1000);
    
    const holidayAvg = holidayData?.avg || 0;
    const normalAvg = normalData?.avg || holidayData?.avg || 300;
    const rate = holidayAvg && normalAvg ? Math.round(((holidayAvg - normalAvg) / normalAvg) * 100) : 0;
    const score = Math.max(0, Math.min(100, 100 - rate));
    const level = rate < 10 ? '❄️冷门' : rate < 30 ? '⚡温和' : rate < 60 ? '🔶渐热' : '🔥热门';
    
    results.push({
      city: city.name,
      en: city.en,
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
  
  // 保存结果
  const outputPath = path.join(__dirname, '..', 'hotel_prices_ctrip.json');
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2), 'utf-8');
  console.log(`\n💾 数据已保存：${outputPath}`);
  
  // 打印汇总
  console.log('\n' + '='.repeat(70));
  console.log('📊 携程酒店价格对比结果');
  console.log('='.repeat(70));
  console.log('城市\t\t节假日均价\t非节假日均价\t溢价率\t\t等级');
  console.log('-'.repeat(70));
  results.forEach(r => {
    const h = r.holiday ? `¥${r.holiday.avg}` : '-';
    const n = r.normal ? `¥${r.normal.avg}` : '-';
    const pad = r.city.length >= 4 ? '\t' : '\t\t';
    console.log(`${r.city}${pad}${h}\t\t${n}\t\t${r.premium_rate}\t\t${r.cold_level}`);
  });
  
  console.log('\n❄️ 冷门 TOP 3：');
  [...results].sort((a, b) => b.cold_score - a.cold_score).slice(0, 3).forEach((r, i) => {
    console.log(`  ${i + 1}. ${r.city} (${r.cold_level}) 节假日${r.holiday ? '¥' + r.holiday.avg : '无'} vs 非节假日${r.normal ? '¥' + r.normal.avg : '无'}`);
  });
  
  console.log('\n🔥 热门 TOP 3：');
  [...results].sort((a, b) => a.cold_score - b.cold_score).slice(0, 3).forEach((r, i) => {
    console.log(`  ${i + 1}. ${r.city} (${r.cold_level}) 节假日${r.holiday ? '¥' + r.holiday.avg : '无'} vs 非节假日${r.normal ? '¥' + r.normal.avg : '无'}`);
  });
}

main().catch(console.error);
