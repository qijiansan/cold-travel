// 测试：美团酒店
import { chromium } from 'playwright';

const browser = await chromium.launch({ 
  headless: false,
  args: ['--disable-blink-features=AutomationControlled', '--window-size=1280,900']
});

const context = await browser.newContext({
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  viewport: { width: 1280, height: 900 },
  locale: 'zh-CN',
});

await context.addInitScript(() => {
  Object.defineProperty(navigator, 'webdriver', { get: () => false });
  window.chrome = { runtime: {} };
});

const page = await context.newPage();

// 拦截 API 请求
const apiCalls = [];
page.on('response', async (response) => {
  const url = response.url();
  if (url.includes('api') || url.includes('hotel') || url.includes('search') || url.includes('list')) {
    try {
      const text = await response.text();
      if (text.length < 5000 && (text.includes('price') || text.includes('hotel'))) {
        apiCalls.push({ url: url.substring(0, 200), status: response.status(), body: text.substring(0, 300) });
      }
    } catch {}
  }
});

// 美团酒店搜索
const url = 'https://hotel.meituan.com/shanghai/checkin-2026-05-18/checkout-2026-05-20/';
console.log('Loading Meituan:', url);

await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
await page.waitForTimeout(10000);

const text = await page.evaluate(() => document.body.innerText.substring(0, 1000));
console.log('\n=== Page text ===');
console.log(text);

console.log('\n=== API calls ===');
apiCalls.slice(0, 10).forEach((r, i) => {
  console.log(`[${i+1}] ${r.status} ${r.url}`);
  if (r.body) console.log(`    ${r.body.substring(0, 200)}`);
});

await page.screenshot({ path: 'E:\\project\\cold-travel\\data-collector\\crawler\\debug-meituan.png' });
console.log('Screenshot saved');

// 提取价格
const prices = await page.evaluate(() => {
  const found = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
  let node;
  while (node = walker.nextNode()) {
    const t = node.textContent;
    const matches = t.match(/¥\s*(\d+)/g);
    if (matches) {
      matches.forEach(m => {
        const num = parseInt(m.replace(/¥/g, ''));
        if (num > 50 && num < 10000) found.add(num);
      });
    }
  }
  return [...found].sort((a, b) => a - b);
});

console.log('\n=== Prices ===');
console.log(prices.slice(0, 20));

await browser.close();
