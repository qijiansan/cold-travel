// 测试：去哪儿酒店价格页面
// 去哪儿的反爬可能比携程弱
import { chromium } from 'playwright';

const browser = await chromium.launch({ 
  headless: true,
  args: ['--disable-blink-features=AutomationControlled']
});
const context = await browser.newContext({
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  viewport: { width: 1280, height: 900 },
  locale: 'zh-CN',
});

await context.addInitScript(() => {
  Object.defineProperty(navigator, 'webdriver', { get: () => false });
});

const page = await context.newPage();

// 拦截 API 请求
const apiRequests = [];
page.on('response', async (response) => {
  const url = response.url();
  if (url.includes('api') || url.includes('hotel') || url.includes('price')) {
    try {
      const text = await response.text();
      if (text.length < 5000) {
        apiRequests.push({ url: url.substring(0, 200), status: response.status(), body: text.substring(0, 500) });
      }
    } catch {}
  }
});

const url = 'https://hotel.qunar.com/city/北京/#fromDate=2026-05-18&toDate=2026-05-20';
console.log('Loading Qunar:', url);

await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
await page.waitForTimeout(10000);

const text = await page.evaluate(() => document.body.innerText.substring(0, 2000));
console.log('\n=== Page text ===');
console.log(text);

console.log('\n=== API requests ===');
apiRequests.slice(0, 10).forEach((r, i) => {
  console.log(`[${i+1}] ${r.status} ${r.url}`);
  if (r.body) console.log(`    ${r.body.substring(0, 200)}`);
});

await page.screenshot({ path: 'E:\\project\\cold-travel\\data-collector\\crawler\\debug-qunar.png' });

await browser.close();
