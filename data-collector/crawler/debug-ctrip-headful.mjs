// 测试：拦截携程页面的 API 请求，找到真正的数据接口
import { chromium } from 'playwright';

const browser = await chromium.launch({ 
  headless: false, 
  args: ['--window-size=1280,900', '--disable-blink-features=AutomationControlled'] 
});
const context = await browser.newContext({
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  viewport: { width: 1280, height: 900 },
  locale: 'zh-CN',
});

await context.addInitScript(() => {
  Object.defineProperty(navigator, 'webdriver', { get: () => false });
  // 删除 automation 痕迹
  delete navigator.__proto__.webdriver;
});

const page = await context.newPage();

// 拦截所有 XHR/fetch 请求
const apiRequests = [];
page.on('request', (request) => {
  if (request.resourceType() === 'xhr' || request.resourceType() === 'fetch') {
    const url = request.url();
    if (url.includes('restapi') || url.includes('api') || url.includes('hotel')) {
      apiRequests.push({
        url: url.substring(0, 200),
        method: request.method(),
        postdata: request.postData() ? request.postData().substring(0, 500) : null,
      });
    }
  }
});

const url = 'https://hotels.ctrip.com/hotels/list?city=5&checkin=2026-05-18&checkout=2026-05-20';
console.log('Opening:', url);
console.log('Watch for API calls in the browser...');

await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
await page.waitForTimeout(15000);

console.log('\n=== Intercepted API Requests ===');
apiRequests.forEach((r, i) => {
  console.log(`\n[${i+1}] ${r.method} ${r.url}`);
  if (r.postdata) console.log(`    POST data: ${r.postdata.substring(0, 300)}`);
});

// 截图看看页面
await page.screenshot({ path: 'E:\\project\\cold-travel\\data-collector\\crawler\\debug-ctrip-headful.png' });
console.log('\nScreenshot saved');

// 获取页面文字
const text = await page.evaluate(() => document.body.innerText);
console.log('\n=== Page Text (first 1000 chars) ===');
console.log(text.substring(0, 1000));

await browser.close();
