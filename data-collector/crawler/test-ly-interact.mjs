// 测试：同程 ly.com headful 模式，充分等待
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
  if (url.includes('api') || url.includes('hotel') || url.includes('search') || url.includes('list')) {
    try {
      const text = await response.text();
      if (text.includes('price') || text.includes('hotel') || text.includes('result')) {
        apiCalls.push({ url: url.substring(0, 200), status: response.status(), body: text.substring(0, 300) });
      }
    } catch {}
  }
});

// 先访问同程首页
console.log('Step 1: Load homepage');
await page.goto('https://www.ly.com/', { waitUntil: 'networkidle', timeout: 30000 });
await page.waitForTimeout(3000);

// 找到酒店搜索框并填写
console.log('Step 2: Fill search form');
try {
  // 关闭可能的弹窗
  try { await page.click('text=我知道了'); } catch {}
  try { await page.click('.close'); } catch {}
  try { await page.click('[class*="close"]'); } catch {}
  
  // 点击酒店 tab
  await page.click('text=酒店').catch(() => page.click('a[href*="hotel"]').catch(() => {}));
  await page.waitForTimeout(2000);
  
  // 输入城市
  const cityInput = await page.$('input[placeholder*="城市"], input[placeholder*="目的地"], input[name="city"]').catch(() => null);
  if (cityInput) {
    await cityInput.click();
    await cityInput.fill('上海');
    await page.waitForTimeout(1000);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(2000);
  }
  
  // 点击搜索按钮
  const searchBtn = await page.$('button:has-text("搜索"), button:has-text("查询"), [class*="search"], [class*="submit"]').catch(() => null);
  if (searchBtn) {
    await searchBtn.click();
  }
  
  await page.waitForTimeout(10000);
  
  // 截图
  await page.screenshot({ path: 'E:\\project\\cold-travel\\data-collector\\crawler\\debug-ly-after-search.png', fullPage: true });
  console.log('Screenshot saved');
  
  // 页面文字
  const text = await page.evaluate(() => document.body.innerText.substring(0, 2000));
  console.log('\n=== Page text ===');
  console.log(text);
  
  // 价格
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
  
  console.log('\n=== API calls ===');
  apiCalls.slice(0, 5).forEach((r, i) => {
    console.log(`[${i+1}] ${r.status} ${r.url}`);
    if (r.body) console.log(`    ${r.body.substring(0, 200)}`);
  });
  
} catch (e) {
  console.log('Error:', e.message);
}

await browser.close();
