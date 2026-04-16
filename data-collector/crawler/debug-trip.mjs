// 调试：试试 Trip.com 国际版
import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  viewport: { width: 1280, height: 900 },
  locale: 'en-US',
});

const page = await context.newPage();

// 天津 - Trip.com 格式
const url = 'https://www.trip.com/hotels/tianjin/hotels/?checkin=2026-05-18&checkout=2026-05-20';
console.log('Loading:', url);

await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
await page.waitForTimeout(10000);

const text = await page.evaluate(() => document.body.innerText);
console.log('\n--- Page text (first 5000 chars) ---');
console.log(text.substring(0, 5000));

// 查找价格
const prices = text.match(/¥\s*[\d,]+/g) || [];
console.log('\n--- Prices found ---');
console.log(prices.slice(0, 20));

await page.screenshot({ path: 'E:\\project\\cold-travel\\data-collector\\crawler\\debug-trip.png' });
console.log('\nScreenshot saved');

await browser.close();
