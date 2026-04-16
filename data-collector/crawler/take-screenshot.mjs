// 截取携程登录二维码 - 直接连接现有浏览器
import { chromium } from 'playwright';
import fs from 'fs';

async function main() {
  // 尝试连接现有浏览器（CDP 端口 9222）
  try {
    const browser = await chromium.connectOverCDP('http://localhost:9222');
    const contexts = browser.contexts();
    const pages = contexts[0]?.pages() || [];
    
    if (pages.length > 0) {
      const page = pages[0];
      const screenshot = await page.screenshot({ 
        path: 'ctrip_login_qrcode.png',
        type: 'png'
      });
      console.log('✅ 截图已保存: ctrip_login_qrcode.png');
      console.log(`   文件大小: ${screenshot.length} bytes`);
    } else {
      console.log('⚠️ 没有找到页面');
    }
    
    await browser.close();
  } catch (e) {
    console.log('❌ 连接失败:', e.message);
    console.log('');
    console.log('启动新浏览器截图...');
    
    // 启动新浏览器
    const browser = await chromium.launch({ 
      headless: false,
      args: ['--remote-debugging-port=9223']
    });
    const page = await browser.newPage();
    await page.goto('https://hotels.ctrip.com/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3000);
    await page.screenshot({ path: 'ctrip_login_qrcode.png' });
    console.log('✅ 截图已保存');
    await browser.close();
  }
}

main().catch(console.error);