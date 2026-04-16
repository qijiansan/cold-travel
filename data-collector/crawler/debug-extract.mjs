// 调试：看看携程页面返回什么
import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  viewport: { width: 1280, height: 900 },
  locale: 'zh-CN',
});

const page = await context.newPage();

// 天津 cityId=5
const url = 'https://hotels.ctrip.com/hotels/list?city=5&checkin=2026-05-18&checkout=2026-05-20';
console.log('Loading:', url);

await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });

// 等待页面渲染
await page.waitForTimeout(10000);

// 获取页面文本
const text = await page.evaluate(() => document.body.innerText);
console.log('\n--- Page text (first 3000 chars) ---');
console.log(text.substring(0, 3000));

// 查找价格模式
const pricePatterns = [
  /¥\s*(\d+)/g,
  /(\d+)\s*元/g,
  /price["\s:]*([\d.]+)/gi,
  /([\d,]+)\s*(USD|CNY|RMB)/gi,
];

for (const pattern of pricePatterns) {
  const matches = text.match(pattern);
  if (matches) {
    console.log(`\nPattern ${pattern}: ${matches.slice(0, 10).join(', ')}`);
  }
}

// 获取页面 HTML 片段
const html = await page.evaluate(() => {
  // 查找包含价格元素的 HTML
  const elements = document.querySelectorAll('*');
  let count = 0;
  const snippets = [];
  for (const el of elements) {
    if (el.textContent && /¥/.test(el.textContent)) {
      snippets.push(el.outerHTML.substring(0, 200));
      count++;
      if (count >= 5) break;
    }
  }
  return snippets;
});

console.log('\n--- HTML with ¥ symbol ---');
console.log(html);

// 截图
await page.screenshot({ path: 'E:\\project\\cold-travel\\data-collector\\debug-ctrip.png' });
console.log('\nScreenshot saved');

await browser.close();
