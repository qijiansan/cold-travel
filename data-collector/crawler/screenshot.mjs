// 截取携程登录二维码
import { chromium } from 'playwright';
import fs from 'fs';

async function main() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  // 打开携程酒店页面
  await page.goto('https://hotels.ctrip.com/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  
  // 截图
  const screenshot = await page.screenshot({ path: 'ctrip_qrcode.png', fullPage: false });
  console.log('截图已保存: ctrip_qrcode.png');
  
  // 等待用户登录
  console.log('');
  console.log('📱 请在浏览器中登录携程账号...');
  console.log('');
  
  // 保持浏览器打开等待用户登录
  await new Promise(r => {
    process.stdin.once('data', () => {
      console.log('登录完成，开始保存 cookies...');
      r();
    });
  });
  
  // 保存 cookies
  const cookies = await browser.contexts()[0].cookies();
  const cookieStr = cookies
    .filter(c => c.domain.includes('ctrip.com'))
    .map(c => `${c.name}=${c.value}`)
    .join('; ');
  fs.writeFileSync('ctrip_state.json', JSON.stringify({ cookies: cookieStr }, null, 2), 'utf-8');
  console.log('✅ 登录状态已保存');
  
  await browser.close();
}

main().catch(console.error);