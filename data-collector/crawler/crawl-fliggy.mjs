// 飞猪酒店价格爬虫 - 真实浏览器模式
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const HOLIDAY_CHECKIN = '2026-05-01';
const HOLIDAY_CHECKOUT = '2026-05-03';
const NORMAL_CHECKIN = '2026-05-18';
const NORMAL_CHECKOUT = '2026-05-20';

// 测试城市（先测 5 个）
const TEST_CITIES = [
  { name_cn: '上海', cityCode: '2' },
  { name_cn: '北京', cityCode: '1' },
  { name_cn: '广州', cityCode: '4' },
  { name_cn: '深圳', cityCode: '5' },
  { name_cn: '成都', cityCode: '22' },
];

const DELAY_MS = 30000; // 30 秒间隔

async function extractPrices(page) {
  await page.waitForTimeout(10000); // 等页面充分加载
  
  // 尝试多种方式提取价格
  const prices = await page.evaluate(() => {
    const found = new Set();
    
    // 方式 1: 遍历所有文本节点找价格
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    let node;
    while (node = walker.nextNode()) {
      const text = node.textContent;
      // 匹配 ¥数字 或 数字元
      const matches = text.match(/¥\s*(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*元/g);
      if (matches) {
        matches.forEach(m => {
          const num = parseInt(m.replace(/[¥元\s]/g, ''));
          if (num > 50 && num < 10000) found.add(num);
        });
      }
    }
    
    // 方式 2: 搜索包含价格的 HTML 属性
    const allEls = document.querySelectorAll('[data-price], [data-min-price], [data-price-value]');
    allEls.forEach(el => {
      ['data-price', 'data-min-price', 'data-price-value'].forEach(attr => {
        const val = parseInt(el.getAttribute(attr));
        if (val && val > 50 && val < 10000) found.add(val);
      });
    });
    
    // 方式 3: 从页面 JSON 数据中提取
    const scripts = document.querySelectorAll('script');
    scripts.forEach(s => {
      if (s.textContent) {
        const priceMatches = s.textContent.match(/"price"\s*:\s*(\d+)/g);
        if (priceMatches) {
          priceMatches.forEach(m => {
            const num = parseInt(m.match(/\d+/)[0]);
            if (num > 50 && num < 10000) found.add(num);
          });
        }
      }
    });
    
    return [...found].sort((a, b) => a - b);
  });
  
  return prices;
}

async function crawlFliggy(city, checkin, checkout) {
  console.log(`\n  📅 采集 ${checkin} ~ ${checkout}`);
  
  const url = `https://hotel.fliggy.com/hotel/list.htm?city=${city.cityCode}&checkIn=${checkin}&checkOut=${checkout}`;
  console.log(`  🔗 ${url}`);
  
  // 用新的 browser context 每次
  const browser = await chromium.launch({ 
    headless: false, // 真实浏览器窗口
    args: [
      '--disable-blink-features=AutomationControlled',
      '--window-size=1280,900',
    ]
  });
  
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    viewport: { width: 1280, height: 900 },
    locale: 'zh-CN',
  });
  
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
    delete navigator.__proto__.webdriver;
    // 模拟真实浏览器特征
    window.chrome = { runtime: {} };
  });
  
  const page = await context.newPage();
  
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    
    // 截图看看
    const screenshotPath = path.join(__dirname, `debug-fliggy-${city.name_cn}-${checkin}.png`);
    await page.screenshot({ path: screenshotPath });
    console.log(`  📸 截图: ${screenshotPath}`);
    
    const text = await page.evaluate(() => document.body.innerText.substring(0, 500));
    console.log(`  📄 页面文字: ${text.substring(0, 200)}`);
    
    const prices = await extractPrices(page);
    await browser.close();
    
    if (prices.length > 0) {
      const top20 = prices.slice(0, 20);
      const avg = Math.round(top20.reduce((a, b) => a + b, 0) / top20.length);
      console.log(`  ✅ 价格：最低¥${prices[0]}, 均价¥${avg}, 共${prices.length}个`);
      return { min: prices[0], avg, max: prices[prices.length - 1], count: prices.length };
    } else {
      console.log(`  ⚠️ 无价格数据`);
      return null;
    }
  } catch (e) {
    console.log(`  ❌ 错误: ${e.message}`);
    try { await browser.close(); } catch {}
    return null;
  }
}

async function main() {
  console.log('='.repeat(70));
  console.log('🐷 飞猪酒店价格爬虫 - 真实浏览器模式');
  console.log('='.repeat(70));
  console.log(`测试城市：${TEST_CITIES.length} 个`);
  console.log(`请求间隔：${DELAY_MS / 1000}秒`);
  console.log('');
  
  const results = [];
  
  for (let i = 0; i < TEST_CITIES.length; i++) {
    const city = TEST_CITIES[i];
    console.log(`\n[${i + 1}/${TEST_CITIES.length}] ${city.name_cn}`);
    console.log('-'.repeat(60));
    
    // 非节假日
    const normal = await crawlFliggy(city, NORMAL_CHECKIN, NORMAL_CHECKOUT);
    await new Promise(r => setTimeout(r, DELAY_MS));
    
    // 节假日
    const holiday = await crawlFliggy(city, HOLIDAY_CHECKIN, HOLIDAY_CHECKOUT);
    
    let premiumRate = 0;
    let coldScore = 100;
    
    if (normal && holiday) {
      premiumRate = parseFloat((((holiday.avg - normal.avg) / normal.avg) * 100).toFixed(1));
      coldScore = parseFloat(Math.max(0, Math.min(100, 100 - premiumRate)).toFixed(1));
    }
    
    results.push({
      name_cn: city.name_cn,
      normalPrice: normal,
      holidayPrice: holiday,
      premiumRate,
      coldScore,
    });
    
    if (i < TEST_CITIES.length - 1) {
      console.log(`\n⏳ 等待 ${DELAY_MS / 1000}秒后继续...`);
      await new Promise(r => setTimeout(r, DELAY_MS));
    }
  }
  
  // 保存结果
  const outputPath = path.join(__dirname, '..', 'hotel_prices_fliggy.json');
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
  console.log(`\n💾 结果已保存：${outputPath}`);
  
  console.log('\n' + '='.repeat(70));
  console.log('📊 结果汇总');
  console.log('='.repeat(70));
  results.forEach(r => {
    const n = r.normalPrice ? `¥${r.normalPrice.avg}` : '-';
    const h = r.holidayPrice ? `¥${r.holidayPrice.avg}` : '-';
    console.log(`${r.name_cn}\t非节假日: ${n}\t节假日: ${h}\t溢价: ${r.premiumRate}%\tCold: ${r.coldScore}`);
  });
}

main().catch(console.error);
