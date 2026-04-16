// 调试去哪儿酒店页面
import { chromium } from 'playwright';

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  // 直接访问酒店页面
  await page.goto('https://hotel.qunar.com/city/sanya/dt-1.html?fromDate=2026-05-01&toDate=2026-05-03', { 
    waitUntil: 'domcontentloaded', 
    timeout: 25000 
  });
  await page.waitForTimeout(5000);
  
  const title = await page.title();
  const url = page.url();
  console.log('标题:', title);
  console.log('URL:', url);
  
  const bodyText = await page.evaluate(() => document.body.innerText.substring(0, 800));
  console.log('正文:', bodyText);
  
  await browser.close();
}

main().catch(console.error);
