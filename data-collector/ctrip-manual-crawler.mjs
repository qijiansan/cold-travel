// ============================================================
// 携程酒店价格采集 - 真实浏览器 + 人工辅助登录
// 策略：Puppeteer 真实浏览器 + 二维码登录 + Feishu 通知
// ============================================================

import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { exec } from 'child_process';
import { promisify } from 'util';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const execAsync = promisify(exec);

// 配置
const CONFIG = {
  // 日期
  holidayCheckIn: '2026-05-01',
  holidayCheckOut: '2026-05-03',
  normalCheckIn: '2026-05-18',
  normalCheckOut: '2026-05-20',
  
  // 输出文件
  outputFile: 'ctrip-manual-prices.json',
  checkpointFile: 'manual-checkpoint.json',
  screenshotDir: path.join(__dirname, 'screenshots'),
  
  // Feishu 配置
  feishuWebhook: process.env.FEISHU_WEBHOOK || ''
};

// 城市列表（优先采集存疑的）
const CITIES = [
  { id: 'pingyao', name: '平遥', province: '山西省' },
  { id: 'anshun', name: '安顺', province: '贵州省' },
  { id: 'changchun', name: '长春', province: '吉林省' },
  { id: 'arxan', name: '阿尔山', province: '内蒙古自治区' },
  { id: 'hohhot', name: '呼和浩特', province: '内蒙古自治区' },
  { id: 'beijing', name: '北京', province: '北京市' },
  { id: 'shanghai', name: '上海', province: '上海市' },
  { id: 'xian', name: '西安', province: '陕西省' },
  { id: 'chengdu', name: '成都', province: '四川省' },
  { id: 'chongqing', name: '重庆', province: '重庆市' }
];

// 携程酒店 URL
function buildUrl(cityName, checkIn, checkOut) {
  return `https://hotels.ctrip.com/hotel/${encodeURIComponent(cityName)}?checkin=${checkIn}&checkout=${checkOut}&optionId=&crn=1&adult=2&child=0`;
}

// 截图保存
async function saveScreenshot(page, filename) {
  if (!fs.existsSync(CONFIG.screenshotDir)) {
    fs.mkdirSync(CONFIG.screenshotDir, { recursive: true });
  }
  const filepath = path.join(CONFIG.screenshotDir, filename);
  await page.screenshot({ path: filepath, fullPage: true });
  return filepath;
}

// 发送 Feishu 通知
async function sendFeishuNotification(message, imagePath) {
  if (!CONFIG.feishuWebhook) {
    console.log('⚠️  Feishu Webhook 未配置，跳过通知');
    return;
  }
  
  try {
    // 上传图片
    const imageBase64 = fs.readFileSync(imagePath).toString('base64');
    
    const uploadResponse = await fetch('https://open.feishu.cn/open-apis/im/v1/images', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${CONFIG.feishuWebhook}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        image_type: 'message',
        image: imageBase64
      })
    });
    
    const uploadData = await uploadResponse.json();
    const imageKey = uploadData.data?.image_key;
    
    if (!imageKey) {
      console.log('⚠️  图片上传失败');
      return;
    }
    
    // 发送消息
    await fetch('https://open.feishu.cn/open-apis/im/v1/messages', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${CONFIG.feishuWebhook}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        receive_id: 'ou_fef3d0d372c53d00f4c4a8ad5bb7ce60',
        msg_type: 'text',
        content: JSON.stringify({
          text: `${message}\n\n请扫描二维码登录携程，然后截图发给我确认。`
        })
      })
    });
    
    console.log('✅ Feishu 通知已发送');
  } catch (error) {
    console.log(`⚠️  Feishu 通知失败：${error.message}`);
  }
}

// 人工辅助登录
async function manualLogin(browser, page) {
  console.log('\n🔐 需要登录携程账号');
  console.log('');
  console.log('操作步骤:');
  console.log('1. 浏览器已打开，请访问 https://hotels.ctrip.com/');
  console.log('2. 点击右上角登录，使用手机扫码或短信验证码登录');
  console.log('3. 登录成功后，在此终端按回车继续...');
  console.log('');
  
  // 打开新标签页
  const newPage = await browser.newPage();
  await newPage.goto('https://hotels.ctrip.com/', { waitUntil: 'networkidle2', timeout: 60000 });
  
  // 截图
  const screenshotPath = await saveScreenshot(newPage, 'login-page.png');
  console.log(`📸 当前页面截图：${screenshotPath}`);
  
  // 等待用户确认
  await new Promise(resolve => {
    process.stdin.once('data', resolve);
  });
  
  // 验证登录状态
  const isLoggedIn = await newPage.evaluate(() => {
    return document.cookie.includes('_gt') || document.querySelector('[class*="user"]') !== null;
  });
  
  await newPage.close();
  
  if (isLoggedIn) {
    console.log('✅ 登录成功！');
    return true;
  } else {
    console.log('⚠️  未检测到登录状态，但继续执行...');
    return false;
  }
}

// 提取价格
async function extractPrices(page) {
  try {
    // 等待价格元素
    await page.waitForSelector('[class*="price"], [class*="Price"]', { timeout: 15000 }).catch(() => {});
    await sleep(3000);
    
    const prices = await page.evaluate(() => {
      const priceElements = document.querySelectorAll('[class*="price"], [class*="Price"], .price-num');
      const prices = [];
      
      priceElements.forEach(el => {
        const text = el.textContent.trim();
        const match = text.match(/(?:¥|CNY|￥)?\s*(\d{2,4})\s*(?:起|元|晚)?/i);
        if (match) {
          const price = parseInt(match[1]);
          if (price >= 150 && price <= 3000 && price !== 1999) {
            prices.push(price);
          }
        }
      });
      
      return prices;
    });
    
    const unique = [...new Set(prices)].sort((a, b) => a - b);
    if (unique.length === 0) return null;
    
    const median = unique[Math.floor(unique.length / 2)];
    return { median, count: unique.length, samples: unique.slice(0, 10) };
  } catch (error) {
    console.log(`  提取失败：${error.message}`);
    return null;
  }
}

// 采集城市
async function collectCity(browser, city) {
  console.log(`\n📍 ${city.name} (${city.province})`);
  
  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');
  await page.setViewport({ width: 1920, height: 1080 });
  
  try {
    // 五一价格
    console.log(`  📅 五一：${CONFIG.holidayCheckIn} ~ ${CONFIG.holidayCheckOut}`);
    const holidayUrl = buildUrl(city.name, CONFIG.holidayCheckIn, CONFIG.holidayCheckOut);
    await page.goto(holidayUrl, { waitUntil: 'networkidle2', timeout: 60000 });
    await sleep(5000);
    
    const holidayPrices = await extractPrices(page);
    if (holidayPrices) {
      console.log(`  ✅ 五一：¥${holidayPrices.median} (样本：${holidayPrices.count}个)`);
    } else {
      console.log(`  ⚠️  五一：未找到价格`);
    }
    
    await sleep(3000);
    
    // 平时价格
    console.log(`  📅 平时：${CONFIG.normalCheckIn} ~ ${CONFIG.normalCheckOut}`);
    const normalUrl = buildUrl(city.name, CONFIG.normalCheckIn, CONFIG.normalCheckOut);
    await page.goto(normalUrl, { waitUntil: 'networkidle2', timeout: 60000 });
    await sleep(5000);
    
    const normalPrices = await extractPrices(page);
    if (normalPrices) {
      console.log(`  ✅ 平时：¥${normalPrices.median} (样本：${normalPrices.count}个)`);
    } else {
      console.log(`  ⚠️  平时：未找到价格`);
    }
    
    await page.close();
    
    return {
      holidayPrice: holidayPrices?.median,
      normalPrice: normalPrices?.median,
      holidayCount: holidayPrices?.count,
      normalCount: normalPrices?.count
    };
    
  } catch (error) {
    console.log(`  ❌ 采集失败：${error.message}`);
    await page.close();
    return null;
  }
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

// 保存进度
function saveCheckpoint(results, file) {
  fs.writeFileSync(path.join(__dirname, file), JSON.stringify(results, null, 2));
  console.log(`💾 已保存进度 (${results.length}个城市)`);
}

// 主函数
async function main() {
  console.log('🚀 携程酒店价格采集 - 人工辅助版');
  console.log('='.repeat(60));
  console.log(`城市数量：${CITIES.length}`);
  console.log(`截图目录：${CONFIG.screenshotDir}`);
  console.log('='.repeat(60));
  
  // 加载已有进度
  let results = [];
  if (fs.existsSync(path.join(__dirname, CONFIG.checkpointFile))) {
    console.log('\n📂 发现进度文件，继续采集...');
    results = JSON.parse(fs.readFileSync(path.join(__dirname, CONFIG.checkpointFile), 'utf-8'));
  }
  
  // 启动浏览器（有界面模式）
  console.log('\n🌐 启动浏览器（有界面模式）...');
  const browser = await puppeteer.launch({
    headless: false,  // 有界面
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--window-size=1920,1080'
    ]
  });
  
  try {
    // 人工辅助登录
    const tempPage = await browser.newPage();
    await manualLogin(browser, tempPage);
    await tempPage.close();
    
    // 采集城市
    for (const city of CITIES) {
      const existing = results.find(r => r.id === city.id);
      if (existing && existing.holidayPrice && existing.normalPrice) {
        console.log(`\n⏭️  跳过 ${city.name}（已采集）`);
        continue;
      }
      
      const priceData = await collectCity(browser, city);
      
      if (priceData && (priceData.holidayPrice || priceData.normalPrice)) {
        const premiumRate = priceData.holidayPrice && priceData.normalPrice
          ? ((priceData.holidayPrice - priceData.normalPrice) / priceData.normalPrice * 100).toFixed(1)
          : null;
        
        results.push({
          id: city.id,
          name_cn: city.name,
          province: city.province,
          normal_price: priceData.normalPrice,
          holiday_price: priceData.holidayPrice,
          premium_rate: premiumRate ? parseFloat(premiumRate) : null,
          data_source: '携程真实价格 (人工辅助)',
          collected_at: new Date().toISOString(),
          sample_count: { holiday: priceData.holidayCount, normal: priceData.normalCount }
        });
        
        // 每采集 1 个城市保存一次
        saveCheckpoint(results, CONFIG.checkpointFile);
        
        // 城市间延迟
        await sleep(5000);
      }
    }
    
    // 最终保存
    saveCheckpoint(results, CONFIG.checkpointFile);
    fs.writeFileSync(path.join(__dirname, CONFIG.outputFile), JSON.stringify(results, null, 2));
    
    console.log('\n' + '='.repeat(60));
    console.log('✅ 采集完成！');
    console.log(`成功：${results.length}/${CITIES.length}`);
    console.log(`输出：${CONFIG.outputFile}`);
    console.log('='.repeat(60));
    
    // 统计
    const valid = results.filter(r => r.normal_price && r.holiday_price);
    if (valid.length > 0) {
      const avgPremium = valid.reduce((s, r) => s + r.premium_rate, 0) / valid.length;
      console.log(`\n📈 平均涨幅：${avgPremium.toFixed(1)}%`);
      
      console.log('\n🏆 Top 5 推荐:');
      const top5 = [...valid].sort((a, b) => a.premium_rate - b.premium_rate).slice(0, 5);
      top5.forEach((c, i) => {
        console.log(`  ${i+1}. ${c.name_cn}: ¥${c.normal_price}→¥${c.holiday_price} (${c.premium_rate}%)`);
      });
    }
    
  } finally {
    await browser.close();
    console.log('\n👋 浏览器已关闭');
  }
}

// 运行
main().catch(error => {
  console.error('❌ 爬虫失败:', error);
  process.exit(1);
});
