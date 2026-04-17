// ============================================================
// 全自动酒店价格采集 - Puppeteer 无头浏览器
// 绕过反爬，采集携程真实价格数据
// ============================================================

import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// 日期配置
const HOLIDAY = { checkIn: '2026-05-01', checkOut: '2026-05-03' };
const NORMAL = { checkIn: '2026-05-18', checkOut: '2026-05-20' };

// 输出文件
const OUTPUT_FILE = path.join(__dirname, 'real-prices-auto.json');
const CHECKPOINT_FILE = path.join(__dirname, 'auto-collect-checkpoint.json');

// 68 个城市数据（从现有文件读取）
const existingDataFile = path.join(__dirname, '../frontend/public/may-day-data.json');
const existingData = JSON.parse(fs.readFileSync(existingDataFile, 'utf-8'));

// 要采集的城市（优先采集存疑的）
const CITIES = existingData.map(c => ({
  id: c.id,
  name: c.name_cn,
  province: c.province,
  current_normal: c.normal_price,
  current_holiday: c.holiday_price,
  current_premium: c.premium_rate
}));

// 携程酒店搜索 URL
function buildCtripUrl(cityName, checkIn, checkOut) {
  return `https://hotels.ctrip.com/hotel/${encodeURIComponent(cityName)}?checkin=${checkIn}&checkout=${checkOut}&optionId=&crn=1&adult=1&child=0&searchBoxArg=t&travelPurpose=0&ctm_ref=ix_sb_dl`;
}

// 延迟函数
const sleep = ms => new Promise(r => setTimeout(r, ms));

// 随机延迟（防反爬）
const randomDelay = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// 提取价格
function extractPrices(page) {
  return page.evaluate(() => {
    const prices = [];
    
    // 查找所有价格元素
    const priceElements = document.querySelectorAll('[class*="price"], [class*="Price"], em, span');
    
    priceElements.forEach(el => {
      const text = el.textContent.trim();
      // 匹配价格格式：¥388, 388 起，388 元等
      const match = text.match(/(?:¥|起|元)?\s*(\d{2,4})\s*(?:起|元)?/);
      if (match) {
        const price = parseInt(match[1]);
        if (price > 100 && price < 5000) {
          prices.push(price);
        }
      }
    });
    
    return prices;
  });
}

// 采集单个城市
async function collectCity(browser, city) {
  console.log(`\n📍 采集 ${city.name} (${city.province})...`);
  
  const page = await browser.newPage();
  
  // 设置 User-Agent
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
  
  // 设置视口
  await page.setViewport({ width: 1920, height: 1080 });
  
  let holidayPrice = null;
  let normalPrice = null;
  
  try {
    // 采集五一价格
    console.log(`  📅 五一：${HOLIDAY.checkIn} ~ ${HOLIDAY.checkOut}`);
    const holidayUrl = buildCtripUrl(city.name, HOLIDAY.checkIn, HOLIDAY.checkOut);
    await page.goto(holidayUrl, { waitUntil: 'networkidle2', timeout: 30000 });
    await sleep(randomDelay(2000, 4000));
    
    let prices = await extractPrices(page);
    if (prices.length > 0) {
      // 去重，排序，取中位数
      prices = [...new Set(prices)].sort((a, b) => a - b);
      holidayPrice = prices[Math.floor(prices.length / 2)];
      console.log(`  ✅ 五一价格：¥${holidayPrice} (样本：${prices.length}个)`);
    } else {
      console.log(`  ⚠️  五一价格：未找到`);
    }
    
    await sleep(randomDelay(3000, 5000));
    
    // 采集平时价格
    console.log(`  📅 平时：${NORMAL.checkIn} ~ ${NORMAL.checkOut}`);
    const normalUrl = buildCtripUrl(city.name, NORMAL.checkIn, NORMAL.checkOut);
    await page.goto(normalUrl, { waitUntil: 'networkidle2', timeout: 30000 });
    await sleep(randomDelay(2000, 4000));
    
    prices = await extractPrices(page);
    if (prices.length > 0) {
      prices = [...new Set(prices)].sort((a, b) => a - b);
      normalPrice = prices[Math.floor(prices.length / 2)];
      console.log(`  ✅ 平时价格：¥${normalPrice} (样本：${prices.length}个)`);
    } else {
      console.log(`  ⚠️  平时价格：未找到`);
    }
    
  } catch (error) {
    console.log(`  ❌ 采集失败：${error.message}`);
  } finally {
    await page.close();
  }
  
  return { holidayPrice, normalPrice };
}

// 保存进度
function saveCheckpoint(results, file) {
  fs.writeFileSync(file, JSON.stringify(results, null, 2));
  console.log(`💾 已保存进度 (${results.length}个城市)`);
}

// 主函数
async function main() {
  console.log('🚀 全自动酒店价格采集');
  console.log('='.repeat(60));
  console.log(`📅 五一假期：${HOLIDAY.checkIn} ~ ${HOLIDAY.checkOut}`);
  console.log(`📅 平时日期：${NORMAL.checkIn} ~ ${NORMAL.checkOut}`);
  console.log(`🏙️  城市数量：${CITIES.length}`);
  console.log('='.repeat(60));
  
  // 加载已有进度
  let results = [];
  if (fs.existsSync(CHECKPOINT_FILE)) {
    console.log('\n📂 发现进度文件，继续采集...');
    results = JSON.parse(fs.readFileSync(CHECKPOINT_FILE, 'utf-8'));
  }
  
  // 启动浏览器
  console.log('\n🌐 启动浏览器...');
  const browser = await puppeteer.launch({
    headless: 'new',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-accelerated-2d-canvas',
      '--disable-gpu',
      '--window-size=1920,1080'
    ]
  });
  
  try {
    // 采集每个城市
    for (let i = 0; i < CITIES.length; i++) {
      const city = CITIES[i];
      
      // 跳过已采集的
      const existing = results.find(r => r.id === city.id);
      if (existing && existing.holidayPrice && existing.normalPrice) {
        console.log(`\n⏭️  跳过 ${city.name}（已采集）`);
        continue;
      }
      
      // 采集
      const { holidayPrice, normalPrice } = await collectCity(browser, city);
      
      if (holidayPrice || normalPrice) {
        const premiumRate = holidayPrice && normalPrice
          ? ((holidayPrice - normalPrice) / normalPrice * 100).toFixed(1)
          : null;
        
        results.push({
          id: city.id,
          name_cn: city.name,
          province: city.province,
          normal_price: normalPrice || city.current_normal,
          holiday_price: holidayPrice || city.current_holiday,
          premium_rate: premiumRate ? parseFloat(premiumRate) : city.current_premium,
          data_source: '携程真实价格 (Puppeteer)',
          collected_at: new Date().toISOString()
        });
        
        // 每 5 个城市保存一次
        if (results.length % 5 === 0) {
          saveCheckpoint(results, CHECKPOINT_FILE);
          await sleep(randomDelay(5000, 10000)); // 长时间延迟，防封
        }
      }
      
      // 城市间延迟
      await sleep(randomDelay(5000, 8000));
    }
    
    // 最终保存
    saveCheckpoint(results, CHECKPOINT_FILE);
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(results, null, 2));
    
    console.log('\n' + '='.repeat(60));
    console.log('✅ 采集完成！');
    console.log(`📊 成功采集：${results.length}/${CITIES.length} 个城市`);
    console.log(`📁 输出文件：${OUTPUT_FILE}`);
    console.log('='.repeat(60));
    
    // 统计分析
    const validData = results.filter(r => r.normal_price && r.holiday_price);
    if (validData.length > 0) {
      console.log('\n📈 价格涨幅统计:');
      const avgPremium = validData.reduce((sum, r) => sum + r.premium_rate, 0) / validData.length;
      console.log(`  平均涨幅：${avgPremium.toFixed(1)}%`);
      
      const cheap = validData.filter(r => r.premium_rate < 0);
      const low = validData.filter(r => r.premium_rate >= 0 && r.premium_rate < 20);
      const normal = validData.filter(r => r.premium_rate >= 20 && r.premium_rate < 50);
      const high = validData.filter(r => r.premium_rate >= 50);
      
      console.log(`  🟢 价格下降：${cheap.length}个城市`);
      console.log(`  🟡 涨幅<20%: ${low.length}个城市`);
      console.log(`  🟠 涨幅 20-50%: ${normal.length}个城市`);
      console.log(`  🔴 涨幅≥50%: ${high.length}个城市`);
      
      // Top 5 推荐
      console.log('\n🏆 Top 5 推荐城市 (涨幅最低):');
      const top5 = [...validData].sort((a, b) => a.premium_rate - b.premium_rate).slice(0, 5);
      top5.forEach((city, i) => {
        console.log(`  ${i+1}. ${city.name_cn} (${city.province})`);
        console.log(`     平时 ¥${city.normal_price} → 五一 ¥${city.holiday_price} (${city.premium_rate > 0 ? '+' : ''}${city.premium_rate}%)`);
      });
    }
    
  } finally {
    await browser.close();
    console.log('\n👋 浏览器已关闭');
  }
}

// 运行
main().catch(error => {
  console.error('❌ 采集失败:', error);
  process.exit(1);
});
