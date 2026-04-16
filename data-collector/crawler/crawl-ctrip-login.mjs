// 打开携程让用户登录，登录后按回车开始采集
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

// 打开携程酒店页面
console.log('🔗 正在打开携程酒店页面...');
await page.goto('https://hotels.ctrip.com/hotels/list?city=5&checkin=2026-05-18&checkout=2026-05-20', { 
  waitUntil: 'domcontentloaded', 
  timeout: 30000 
});

console.log('');
console.log('📱 请在浏览器窗口中登录携程账号！');
console.log('   - 如果弹出登录框，直接登录');
console.log('   - 如果显示登录页面，登录后点击"酒店"返回');
console.log('');
console.log('✅ 登录完成后，在此按回车开始采集...');

// 等待用户按回车
await new Promise((resolve) => {
  process.stdin.once('data', () => resolve());
});

console.log('');
console.log('🚀 开始采集酒店价格...');

// 截图看看状态
await page.screenshot({ path: 'E:\\project\\cold-travel\\data-collector\\crawler\\debug-after-login.png' });

// 提取当前页面价格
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
        if (num > 50 && num < 20000) found.add(num);
      });
    }
  }
  return [...found].sort((a, b) => a - b);
});

console.log(`页面价格：${prices.length} 个`);
if (prices.length > 0) {
  console.log(`前 10 个价格：¥${prices.slice(0, 10).join(', ¥')}`);
} else {
  console.log('⚠️ 未检测到价格，可能登录未生效或页面结构变化');
  // 打印页面文字看看
  const text = await page.evaluate(() => document.body.innerText.substring(0, 500));
  console.log('页面文字：', text);
}

await browser.close();
console.log('测试完成');
