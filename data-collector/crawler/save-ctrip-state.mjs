// 保存携程登录状态
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..');
const OUTPUT_FILE = path.join(__dirname, 'ctrip_state.json');

console.log('启动浏览器获取登录状态...');

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  locale: 'zh-CN',
});

const page = await context.newPage();

// 访问携程酒店页面
await page.goto('https://hotels.ctrip.com/hotels/list?city=5&checkin=2026-05-18&checkout=2026-05-20', {
  waitUntil: 'domcontentloaded',
  timeout: 30000
});

await page.waitForTimeout(5000);

// 提取状态
const state = await page.evaluate(() => {
  const localStorageData = {};
  for (const key of Object.keys(localStorage)) {
    try {
      localStorageData[key] = localStorage.getItem(key);
    } catch (e) {}
  }
  return {
    cookies: document.cookie,
    localStorage: localStorageData,
    url: window.location.href
  };
});

await browser.close();

// 保存
fs.writeFileSync(OUTPUT_FILE, JSON.stringify(state, null, 2));
console.log(`✅ 登录状态已保存到：${OUTPUT_FILE}`);
console.log(`Cookies 长度: ${state.cookies.length}`);
console.log(`LocalStorage 键数: ${Object.keys(state.localStorage).length}`);
