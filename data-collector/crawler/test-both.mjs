// 测试：飞猪和同程的正确 URL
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

// 飞猪正确 URL
const fliggyUrl = 'https://www.fliggy.com/hotel/list3.htm?city=2&checkIn=2026-05-18&checkOut=2026-05-20';
console.log('Loading Fliggy:', fliggyUrl);

try {
  await page.goto(fliggyUrl, { waitUntil: 'domcontentloaded', timeout: 20000 });
  await page.waitForTimeout(10000);
  
  const text = await page.evaluate(() => document.body.innerText.substring(0, 1000));
  console.log('\n=== Fliggy page text ===');
  console.log(text);
  
  await page.screenshot({ path: 'E:\\project\\cold-travel\\data-collector\\crawler\\debug-fliggy-headful.png' });
  console.log('Fliggy screenshot saved');
  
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
  
  console.log('\n=== Fliggy prices ===');
  console.log(prices.slice(0, 20));
  
} catch (e) {
  console.log('Fliggy error:', e.message);
}

// 等 30 秒后试同程
console.log('\n\nWaiting 30s before Tongcheng...');
await new Promise(r => setTimeout(r, 30000));

// 同程正确 URL
const tongchengUrl = 'https://www.ly.com/hotel/list?cityId=2&checkIn=2026-05-18&checkOut=2026-05-20';
console.log('Loading Tongcheng:', tongchengUrl);

try {
  await page.goto(tongchengUrl, { waitUntil: 'domcontentloaded', timeout: 20000 });
  await page.waitForTimeout(10000);
  
  // 尝试关闭弹窗
  try { await page.click('[data-testid="close-btn"]'); } catch {}
  try { await page.click('.close'); } catch {}
  
  const text2 = await page.evaluate(() => document.body.innerText.substring(0, 1000));
  console.log('\n=== Tongcheng page text ===');
  console.log(text2);
  
  await page.screenshot({ path: 'E:\\project\\cold-travel\\data-collector\\crawler\\debug-tongcheng-headful.png' });
  console.log('Tongcheng screenshot saved');
  
  const prices2 = await page.evaluate(() => {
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
  
  console.log('\n=== Tongcheng prices ===');
  console.log(prices2.slice(0, 20));
  
} catch (e) {
  console.log('Tongcheng error:', e.message);
}

await browser.close();
