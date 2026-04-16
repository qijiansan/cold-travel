// ============================================================
// 携程酒店价格爬虫 v3 - 解决缓存/日期问题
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

/**
 * 提取页面价格
 */
async function extractPrices(page) {
  try {
    await page.waitForTimeout(8000);
    
    const result = await page.evaluate(() => {
      const found = new Set();
      
      // 方法1：从 DOM 提取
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
    
    if (result.length > 0) {
      const top20 = result.slice(0, 20);
      return {
        min: result[0],
        avg: Math.round(top20.reduce((a, b) => a + b, 0) / top20.length),
        max: result[result.length - 1],
        count: result.length,
        all: top20
      };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * 获取指定日期范围的酒店价格
 * 关键：每次用新的浏览器上下文，避免缓存
 */
async function getPricesForDates(city, checkIn, checkOut) {
  // 每次创建新的 browser context，避免缓存干扰
  const url = `https://hotels.ctrip.com/hotels/list?city=${city.cityId}&checkin=${checkIn}&checkout=${checkOut}&optionId=`;
  
  // 用新的 browser instance 确保完全隔离
  const browser = await chromium.launch({ 
    headless: false,
    args: ['--disable-blink-features=AutomationControlled', '--no-sandbox', '--window-size=1280,800']
  });
  
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    viewport: { width: 1280, height: 800 },
    locale: 'zh-CN'
  });
  
  // 禁用缓存
  await context.route('**/*', async (route, request) => {
    if (request.resourceType() === 'document') {
      await route.continue({
        headers: {
          ...request.headers(),
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache'
        }
      });
    } else {
      await route.continue();
    }
  });
  
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
  });
  
  const page = await context.newPage();
  
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    
    // 等待搜索结果加载（携程需要时间渲染价格）
    await page.waitForTimeout(10000);
    
    // 尝试点击搜索按钮触发加载
    await page.evaluate(() => {
      const searchBtn = document.querySelector('[class*="search"], [class*="Search"], button[type="submit"]');
      if (searchBtn) searchBtn.click();
    });
    await page.waitForTimeout(5000);
    
    // 检查页面是否包含日期信息（验证日期是否生效）
    const pageDate = await page.evaluate(() => {
      const text = document.body.innerText;
      const dateMatch = text.match(/(\d{4}[./-]\d{1,2}[./-]\d{1,2})/);
      return dateMatch ? dateMatch[1] : null;
    });
    
    const prices = await extractPrices(page);
    
    await browser.close();
    
    return { prices, pageDate };
  } catch (error) {
    await browser.close();
    return { prices: null, pageDate: null, error: error.message };
  }
}

async function main() {
  console.log('🚀 携程酒店价格爬虫 v3（隔离上下文 + 防缓存）');
  console.log('');
  
  const results = [];
  
  for (let i = 0; i < CITIES.length; i++) {
    const city = CITIES[i];
    console.log(`[${i + 1}/${CITIES.length}] ${city.name}`);
    
    // 节假日
    console.log('  📅 节假日 (5/1-5/3)...');
    const { prices: holidayData, pageDate: hDate } = await getPricesForDates(city, '2026-05-01', '2026-05-03');
    console.log(`     页面日期：${hDate || '未检测到'}`);
    
    // 间隔
    await new Promise(r => setTimeout(r, 2000));
    
    // 非节假日
    console.log('  📅 非节假日 (5/18-5/20)...');
    const { prices: normalData, pageDate: nDate } = await getPricesForDates(city, '2026-05-18', '2026-05-20');
    console.log(`     页面日期：${nDate || '未检测到'}`);
    
    const holidayAvg = holidayData?.avg || 0;
    const normalAvg = normalData?.avg || 0;
    
    // 计算溢价率
    let rate = 0;
    let score = 50;
    let level = '⚡中等';
    
    if (holidayAvg > 0 && normalAvg > 0) {
      rate = Math.round(((holidayAvg - normalAvg) / normalAvg) * 100);
      score = Math.max(0, Math.min(100, 100 - rate));
      level = rate < 10 ? '❄️冷门' : rate < 30 ? '⚡温和' : rate < 60 ? '🔶渐热' : '🔥热门';
    }
    
    results.push({
      city: city.name,
      en: city.en,
      holiday: holidayData ? { min: holidayData.min, avg: holidayData.avg, max: holidayData.max } : null,
      normal: normalData ? { min: normalData.min, avg: normalData.avg, max: normalData.max } : null,
      cold_score: score,
      cold_level: level,
      premium_rate: rate + '%'
    });
    
    console.log(`  节假日：${holidayData ? `¥${holidayData.min}-¥${holidayData.avg}(均) 共${holidayData.count}个` : '无数据'}`);
    console.log(`  非节假日：${normalData ? `¥${normalData.min}-¥${normalData.avg}(均) 共${normalData.count}个` : '无数据'}`);
    console.log(`  溢价率：${rate}% | ${level}`);
    
    // 城市间隔，避免被封
    await new Promise(r => setTimeout(r, 3000));
  }
  
  // 保存结果
  const outputPath = path.join(__dirname, '..', 'hotel_prices_ctrip_v3.json');
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2), 'utf-8');
  console.log(`\n💾 数据已保存：${outputPath}`);
  
  // 打印汇总
  console.log('\n' + '='.repeat(75));
  console.log('📊 携程酒店价格对比结果');
  console.log('='.repeat(75));
  console.log('城市\t\t节假日均价\t非节假日均价\t溢价率\t\t等级');
  console.log('-'.repeat(75));
  results.forEach(r => {
    const h = r.holiday ? `¥${r.holiday.avg}` : '-';
    const n = r.normal ? `¥${r.normal.avg}` : '-';
    const pad = r.city.length >= 4 ? '\t' : '\t\t';
    console.log(`${r.city}${pad}${h}\t\t${n}\t\t${r.premium_rate}\t\t${r.cold_level}`);
  });
  
  console.log('\n❄️ 冷门 TOP 3（节假日不涨价）：');
  [...results].filter(r => r.holiday && r.normal).sort((a, b) => b.cold_score - a.cold_score).slice(0, 3).forEach((r, i) => {
    console.log(`  ${i + 1}. ${r.city} | ${r.cold_level} | 节假日¥${r.holiday.avg} vs 非节假日¥${r.normal.avg} | 溢价${r.premium_rate}`);
  });
  
  console.log('\n🔥 热门 TOP 3（节假日涨价多）：');
  [...results].filter(r => r.holiday && r.normal).sort((a, b) => a.cold_score - b.cold_score).slice(0, 3).forEach((r, i) => {
    console.log(`  ${i + 1}. ${r.city} | ${r.cold_level} | 节假日¥${r.holiday.avg} vs 非节假日¥${r.normal.avg} | 溢价${r.premium_rate}`);
  });
}

main().catch(console.error);
