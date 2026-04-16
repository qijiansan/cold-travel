// ============================================================
// 携程酒店价格提取 - 连接用户已有浏览器
// 使用方法：
// 1. 先在 Chrome 中打开携程酒店页面（不需要关闭）
// 2. 运行此脚本会自动连接到你的 Chrome
// ============================================================
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function main() {
  console.log('🔌 连接到你的 Chrome 浏览器...');
  console.log('');
  console.log('⚠️  请确保：');
  console.log('   1. Chrome 已关闭所有窗口');
  console.log('   2. 即将启动的 Chrome 会保留你的登录状态');
  console.log('');
  console.log('按回车启动...');
  await new Promise(resolve => process.stdin.once('data', resolve));
  
  // 启动带调试端口的 Chrome
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const debugPort = 9222;
  
  try {
    // 关闭已有 Chrome
    execSync('taskkill /F /IM chrome.exe 2>nul');
    await new Promise(r => setTimeout(r, 2000));
    
    // 启动带远程调试的 Chrome
    execSync(`"${chromePath}" --remote-debugging-port=${debugPort} --no-first-run https://hotels.ctrip.com/hotels/list?city=53&checkin=2026-05-01&checkout=2026-05-03`);
    await new Promise(r => setTimeout(r, 5000));
    
    // 连接
    const browser = await chromium.connectOverCDP(`http://localhost:${debugPort}`);
    console.log('✅ 已连接到你的 Chrome');
    console.log('');
    console.log('👉 请手动在浏览器中搜索城市酒店');
    console.log('   每次搜索后在这里按回车，我会自动提取价格');
    console.log('   搜索完所有城市后输入 "done" 结束');
    console.log('');
    
    const results = [];
    let cityIndex = 0;
    
    while (true) {
      const line = await new Promise(resolve => {
        process.stdin.once('data', (data) => resolve(data.toString().trim()));
      });
      
      if (line.toLowerCase() === 'done') break;
      
      // 获取当前页面
      const contexts = browser.contexts();
      if (contexts.length === 0) continue;
      
      const pages = await contexts[0].pages();
      if (pages.length === 0) continue;
      
      const page = pages[pages.length - 1];
      const url = page.url();
      
      // 提取价格
      const prices = await page.evaluate(() => {
        const found = new Set();
        const allElements = document.querySelectorAll('*');
        for (const el of allElements) {
          if (el.children.length > 8) continue;
          const text = el.textContent?.trim();
          if (text && /¥/.test(text)) {
            const matches = text.match(/¥\s*(\d+)/g);
            if (matches) {
              matches.forEach(m => {
                const num = parseInt(m.replace(/[¥\s]/g, ''));
                if (num > 50 && num < 15000) found.add(num);
              });
            }
          }
        }
        return [...found].sort((a, b) => a - b);
      });
      
      if (prices.length > 0) {
        const top20 = prices.slice(0, 20);
        const avg = Math.round(top20.reduce((a, b) => a + b, 0) / top20.length);
        console.log(`✅ 提取到 ${prices.length} 个价格：最低¥${prices[0]}, 均价¥${avg}`);
      } else {
        console.log('⚠️  未找到价格数据，请确保页面已加载完成');
      }
      
      console.log(`当前 URL: ${url.substring(0, 100)}...`);
    }
    
    await browser.close();
    console.log('\n✅ 完成');
    
  } catch (error) {
    console.log('❌ 错误:', error.message);
  }
}

main();
