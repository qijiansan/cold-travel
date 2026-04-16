// 调试 Trip.com 酒店价格
import { chromium } from 'playwright';

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  });
  
  // 拦截网络请求
  page.on('response', async (response) => {
    const url = response.url();
    if (url.includes('hotel') && (url.includes('list') || url.includes('search') || url.includes('api') || url.includes('price'))) {
      console.log('📡 酒店 API:', url.substring(0, 150));
      try {
        const data = await response.json();
        console.log('  响应:', JSON.stringify(data).substring(0, 500));
      } catch {}
    }
  });
  
  // Trip.com 酒店搜索
  const url = 'https://www.trip.com/hotels/list?city=53&checkin=2026/05/01&checkout=2026/05/03&roomNum=1';
  console.log('访问:', url);
  
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(5000);
  
  const title = await page.title();
  const finalUrl = page.url();
  console.log('标题:', title);
  console.log('URL:', finalUrl);
  
  const bodyText = await page.evaluate(() => document.body.innerText.substring(0, 1000));
  console.log('正文:', bodyText);
  
  await browser.close();
}

main().catch(console.error);
