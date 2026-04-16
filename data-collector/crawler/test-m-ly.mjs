// 测试：同程移动端 m.ly.com
import { chromium } from 'playwright';

const browser = await chromium.launch({ 
  headless: true,
  args: ['--disable-blink-features=AutomationControlled']
});

const context = await browser.newContext({
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  viewport: { width: 390, height: 844 },
  locale: 'zh-CN',
});

await context.addInitScript(() => {
  Object.defineProperty(navigator, 'webdriver', { get: () => false });
});

const page = await context.newPage();

// 同程移动端酒店列表
const url = 'https://m.ly.com/hotel/list?cityId=2&checkIn=2026-05-18&checkOut=2026-05-20';
console.log('Loading m.ly.com:', url);

try {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
  await page.waitForTimeout(8000);
  
  const text = await page.evaluate(() => document.body.innerText.substring(0, 1000));
  console.log('\n=== Page text ===');
  console.log(text);
  
  // 截图
  await page.screenshot({ path: 'E:\\project\\cold-travel\\data-collector\\crawler\\debug-m-ly.png' });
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
  
} catch (e) {
  console.log('Error:', e.message);
}

await browser.close();
