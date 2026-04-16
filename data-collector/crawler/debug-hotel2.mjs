// 调试去哪儿酒店页面 - 尝试拦截 API
import { chromium } from 'playwright';

async function main() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  });
  
  // 拦截网络请求
  page.on('response', async (response) => {
    const url = response.url();
    if (url.includes('hotel') && (url.includes('list') || url.includes('search') || url.includes('api') || url.includes('ajax'))) {
      console.log('📡 拦截到酒店 API:', url.substring(0, 150));
      try {
        const data = await response.json();
        console.log('  响应数据:', JSON.stringify(data).substring(0, 300));
      } catch {}
    }
  });
  
  // 先访问首页获取 cookie
  await page.goto('https://www.qunar.com', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  
  // 访问酒店搜索
  console.log('正在访问酒店页面...');
  await page.goto('https://hotel.qunar.com/city/sanya/dt-1.html?fromDate=2026-05-01&toDate=2026-05-03', { 
    waitUntil: 'networkidle', 
    timeout: 30000 
  });
  
  const title = await page.title();
  const url = page.url();
  console.log('最终标题:', title);
  console.log('最终URL:', url);
  
  await page.waitForTimeout(5000);
  
  const bodyText = await page.evaluate(() => document.body.innerText.substring(0, 500));
  console.log('页面正文:', bodyText);
  
  await browser.close();
}

main().catch(console.error);
