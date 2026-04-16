// 测试：飞猪酒店价格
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
page.on('response', async (response) => {
  const url = response.url();
  if (url.includes('api') || url.includes('hotel') || url.includes('search') || url.includes('list')) {
    try {
      const text = await response.text();
      if (text.length < 5000 && (text.includes('hotel') || text.includes('price'))) {
        console.log(`API: ${response.status()} ${url.substring(0, 150)}`);
        console.log(`  Body: ${text.substring(0, 300)}`);
      }
    } catch {}
  }
});

const url = 'https://hotel.fliggy.com/hotel/list2.htm?city=2&checkIn=2026-05-18&checkOut=2026-05-20';
console.log('Loading Fliggy:', url);

await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
await page.waitForTimeout(8000);

const text = await page.evaluate(() => document.body.innerText.substring(0, 2000));
console.log('\n=== Page text ===');
console.log(text);

await page.screenshot({ path: 'E:\\project\\cold-travel\\data-collector\\crawler\\debug-fliggy.png' });

await browser.close();
