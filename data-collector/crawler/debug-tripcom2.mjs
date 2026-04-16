// 调试 Trip.com - 用城市名称搜索
import { chromium } from 'playwright';

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  });
  
  // 拦截价格 API
  page.on('response', async (response) => {
    const url = response.url();
    if (url.includes('gateway') && url.includes('hotel') && (url.includes('list') || url.includes('search'))) {
      console.log('📡 酒店列表 API:', url.substring(0, 200));
      try {
        const data = await response.json();
        if (data.data && data.data.hotels) {
          const hotels = data.data.hotels.slice(0, 5);
          console.log('  找到', data.data.hotels.length, '家酒店');
          hotels.forEach((h, i) => {
            console.log(`  ${i + 1}. ${h.name || h.hotelName} - ¥${h.price || h.lowestPrice || '?'}`);
          });
        }
      } catch {}
    }
  });
  
  // 测试三亚
  const url = 'https://www.trip.com/hotels/sanya-hotel-detail-53/';
  console.log('访问三亚酒店...');
  
  await page.goto('https://www.trip.com/hotels/sanya-hotel-detail-53/', { 
    waitUntil: 'domcontentloaded', 
    timeout: 25000 
  });
  await page.waitForTimeout(3000);
  
  const title = await page.title();
  console.log('标题:', title);
  
  // 尝试搜索功能
  const searchInput = await page.$('input[placeholder*="City"]');
  if (searchInput) {
    console.log('找到搜索框，输入 Sanya...');
    await searchInput.click();
    await searchInput.fill('Sanya');
    await page.waitForTimeout(2000);
    
    // 点击搜索结果
    const suggestion = await page.$('.suggestion-item, .search-result-item');
    if (suggestion) {
      await suggestion.click();
      await page.waitForTimeout(3000);
    }
  }
  
  const bodyText = await page.evaluate(() => document.body.innerText.substring(0, 500));
  console.log('页面内容:', bodyText);
  
  await browser.close();
}

main().catch(console.error);
