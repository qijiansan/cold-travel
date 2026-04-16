// 测试：同程酒店页面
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

const urls = [
  'https://hotel.ly.com/hotel/list?cityId=2&checkIn=2026-05-18&checkOut=2026-05-20',
  'https://www.ly.com/hotel/list?cityId=2&checkIn=2026-05-18&checkOut=2026-05-20',
  'https://www.tongcheng.com/hotel/list?cityId=2&checkIn=2026-05-18&checkOut=2026-05-20',
];

for (const url of urls) {
  console.log(`\nLoading: ${url}`);
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(5000);
    
    const text = await page.evaluate(() => document.body.innerText.substring(0, 500));
    console.log(`Page text: ${text.substring(0, 300)}`);
    
    await page.screenshot({ path: `E:\\project\\cold-travel\\data-collector\\crawler\\debug-tongcheng-${Date.now()}.png` });
  } catch (e) {
    console.log(`Error: ${e.message}`);
  }
}

await browser.close();
