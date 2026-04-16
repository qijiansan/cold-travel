// 测试：飞猪酒店正确 URL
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

// 拦截 API
const apiCalls = [];
page.on('response', async (response) => {
  const url = response.url();
  if (url.includes('api') || url.includes('hotel') || url.includes('search')) {
    try {
      const text = await response.text();
      if (text.includes('hotel') || text.includes('price')) {
        apiCalls.push({ url: url.substring(0, 200), status: response.status(), body: text.substring(0, 300) });
      }
    } catch {}
  }
});

// 试多个 URL
const urls = [
  'https://www.fliggy.com/hotel/list2.htm?city=2&checkIn=2026-05-18&checkOut=2026-05-20',
  'https://www.fliggy.com/hotel/list.htm?city=2&checkIn=2026-05-18&checkOut=2026-05-20',
];

for (const url of urls) {
  console.log(`\nLoading: ${url}`);
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(8000);
    
    const text = await page.evaluate(() => document.body.innerText.substring(0, 500));
    console.log(`Page text: ${text.substring(0, 300)}`);
    
    // 截图
    await page.screenshot({ path: `E:\\project\\cold-travel\\data-collector\\crawler\\debug-fliggy-${Date.now()}.png` });
  } catch (e) {
    console.log(`Error: ${e.message}`);
  }
}

await browser.close();
console.log('\nDone');
