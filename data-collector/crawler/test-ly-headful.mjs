// 测试：同程 www.ly.com 真实浏览器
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

// 先试试直接搜索上海酒店
const url = 'https://www.ly.com/hotel/list?cityId=2&checkIn=2026-05-18&checkOut=2026-05-20';
console.log('Loading:', url);

await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
await page.waitForTimeout(10000);

// 截图看看
await page.screenshot({ path: 'E:\\project\\cold-travel\\data-collector\\crawler\\debug-ly-headful.png', fullPage: true });
console.log('Screenshot saved');

// 获取页面文字
const text = await page.evaluate(() => document.body.innerText.substring(0, 2000));
console.log('\n=== Page text ===');
console.log(text);

// 尝试关闭登录弹窗
try {
  await page.click('text=登 录');
  await page.click('text=我知道了');
} catch {}

// 再等一会儿
await page.waitForTimeout(5000);

// 提取价格
const prices = await page.evaluate(() => {
  const found = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
  let node;
  while (node = walker.nextNode()) {
    const text = node.textContent;
    const matches = text.match(/¥\s*(\d+)/g);
    if (matches) {
      matches.forEach(m => {
        const num = parseInt(m.replace(/¥/g, ''));
        if (num > 50 && num < 10000) found.add(num);
      });
    }
  }
  return [...found].sort((a, b) => a - b);
});

console.log('\n=== Prices found ===');
console.log(prices.slice(0, 30));

await browser.close();
