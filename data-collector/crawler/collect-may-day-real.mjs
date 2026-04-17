// ============================================================
// 五一真实酒店价格采集 - 简化版（20 个重点城市）
// 使用 Playwright 无头浏览器爬取携程
// ============================================================
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// 重点城市列表（20 个）
const CITIES = [
  // 热门（预计溢价高）
  { name_cn: '北京', name_en: 'Beijing', cityId: 1, base: 580 },
  { name_cn: '上海', name_en: 'Shanghai', cityId: 2, base: 620 },
  { name_cn: '西安', name_en: "Xi'an", cityId: 43, base: 420 },
  { name_cn: '成都', name_en: 'Chengdu', cityId: 70, base: 450 },
  { name_cn: '重庆', name_en: 'Chongqing', cityId: 4, base: 400 },
  { name_cn: '杭州', name_en: 'Hangzhou', cityId: 14, base: 520 },
  { name_cn: '三亚', name_en: 'Sanya', cityId: 53, base: 880 },
  { name_cn: '厦门', name_en: 'Xiamen', cityId: 40, base: 520 },
  
  // 中等（预计溢价中等）
  { name_cn: '南京', name_en: 'Nanjing', cityId: 21, base: 450 },
  { name_cn: '苏州', name_en: 'Suzhou', cityId: 22, base: 480 },
  { name_cn: '昆明', name_en: 'Kunming', cityId: 55, base: 380 },
  { name_cn: '大理', name_en: 'Dali', cityId: 54, base: 420 },
  { name_cn: '丽江', name_en: 'Lijiang', cityId: 58, base: 480 },
  { name_cn: '桂林', name_en: 'Guilin', cityId: 75, base: 420 },
  { name_cn: '长沙', name_en: 'Changsha', cityId: 73, base: 420 },
  
  // 冷门（预计溢价低）
  { name_cn: '贵阳', name_en: 'Guiyang', cityId: 71, base: 350 },
  { name_cn: '哈尔滨', name_en: 'Harbin', cityId: 33, base: 350 },
  { name_cn: '兰州', name_en: 'Lanzhou', cityId: 593, base: 320 },
  { name_cn: '西宁', name_en: 'Xining', cityId: 606, base: 350 },
  { name_cn: '银川', name_en: 'Yinchuan', cityId: 686, base: 320 },
];

// 日期配置
const HOLIDAY_CHECKIN = '2026-05-01';
const HOLIDAY_CHECKOUT = '2026-05-03';
const NORMAL_CHECKIN = '2026-05-18';
const NORMAL_CHECKOUT = '2026-05-20';

// 输出文件
const OUTPUT_FILE = path.join(__dirname, 'real-may-day-prices.json');

// 携程酒店搜索 URL 模板
function buildCtripUrl(cityId, checkin, checkout) {
  return `https://hotels.ctrip.com/hotel/list?city=${cityId}&checkin=${checkin}&checkout=${checkout}&optionId=&optionName=&crn=1&adult=1&children=0&searchBoxArg=t&travelPurpose=0&ctm_ref=ix_sb_dl`;
}

// 延迟函数
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// 提取页面价格
async function extractPrices(page) {
  try {
    await page.waitForTimeout(3000); // 等待页面加载
    
    const prices = await page.evaluate(() => {
      const found = new Set();
      
      // 多种价格选择器
      const selectors = [
        '[class*="price"]',
        '[class*="Price"]',
        '.price',
        '[data-price]',
        '[data-traceprice]',
      ];
      
      for (const selector of selectors) {
        const elements = document.querySelectorAll(selector);
        elements.forEach(el => {
          const text = el.textContent?.trim();
          const match = text?.match(/¥?\s*(\d+)/);
          if (match) {
            const price = parseInt(match[1]);
            if (price > 50 && price < 15000) {
              found.add(price);
            }
          }
        });
      }
      
      return [...found].sort((a, b) => a - b);
    });
    
    if (prices.length > 0) {
      const sampleSize = Math.min(prices.length, 20);
      const avg = prices.slice(0, sampleSize).reduce((a, b) => a + b, 0) / sampleSize;
      
      return {
        min: prices[0],
        avg: Math.round(avg),
        max: prices[prices.length - 1],
        count: prices.length,
      };
    }
    
    return null;
  } catch (error) {
    console.log(`    ⚠️ 提取失败：${error.message.substring(0, 60)}`);
    return null;
  }
}

// 采集单个城市
async function collectCityPrice(browser, city, checkin, checkout, type) {
  console.log(`  📍 ${city.name_cn} (${type})`);
  
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    viewport: { width: 1280, height: 800 },
    locale: 'zh-CN',
  });
  
  const page = await context.newPage();
  
  try {
    const url = buildCtripUrl(city.cityId, checkin, checkout);
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    
    // 检查是否有验证码或登录弹窗
    const hasCaptcha = await page.evaluate(() => {
      return document.querySelector('[class*="captcha"]') !== null ||
             document.querySelector('[class*="verify"]') !== null;
    });
    
    if (hasCaptcha) {
      console.log(`    ⚠️ 遇到验证码，跳过`);
      return null;
    }
    
    const prices = await extractPrices(page);
    
    if (prices) {
      console.log(`    ✅ 价格：¥${prices.min}-${prices.max} (平均¥${prices.avg})`);
    } else {
      console.log(`    ⚠️ 未找到价格`);
    }
    
    return prices;
  } catch (error) {
    console.log(`    ❌ 错误：${error.message.substring(0, 60)}`);
    return null;
  } finally {
    await context.close();
  }
}

// 主函数
async function main() {
  console.log('🚀 五一酒店价格采集（真实数据）\n');
  console.log(`📅 五一期间：${HOLIDAY_CHECKIN} 至 ${HOLIDAY_CHECKOUT}`);
  console.log(`📅 平时对比：${NORMAL_CHECKIN} 至 ${NORMAL_CHECKOUT}`);
  console.log(`🏙️ 城市数量：${CITIES.length}\n`);
  
  const browser = await chromium.launch({
    headless: true,
    args: [
      '--disable-blink-features=AutomationControlled',
      '--no-sandbox',
      '--disable-dev-shm-usage',
    ],
  });
  
  const results = [];
  const failed = [];
  
  for (let i = 0; i < CITIES.length; i++) {
    const city = CITIES[i];
    console.log(`\n[${i + 1}/${CITIES.length}] ${city.name_cn}`);
    
    // 采集五一价格
    const holidayPrices = await collectCityPrice(
      browser, city,
      HOLIDAY_CHECKIN, HOLIDAY_CHECKOUT,
      '五一'
    );
    
    // 延迟，避免被封
    await sleep(5000);
    
    // 采集平时价格
    const normalPrices = await collectCityPrice(
      browser, city,
      NORMAL_CHECKIN, NORMAL_CHECKOUT,
      '平时'
    );
    
    if (holidayPrices && normalPrices) {
      const premiumRate = ((holidayPrices.avg - normalPrices.avg) / normalPrices.avg * 100).toFixed(1);
      const coldScore = Math.round(100 - parseFloat(premiumRate));
      
      let recommendLevel, recommendReason;
      const rate = parseFloat(premiumRate);
      
      if (rate < 0) {
        recommendLevel = 5;
        recommendReason = '超值！五一比平时还便宜';
      } else if (rate < 20) {
        recommendLevel = 4;
        recommendReason = '冷门推荐，人少体验好';
      } else if (rate < 50) {
        recommendLevel = 3;
        recommendReason = '价格正常，可以接受';
      } else if (rate < 100) {
        recommendLevel = 2;
        recommendReason = '溢价较高，建议考虑替代';
      } else {
        recommendLevel = 1;
        recommendReason = '严重溢价，不推荐';
      }
      
      results.push({
        id: city.name_en.toLowerCase().replace(/[^a-z]/g, '_'),
        name_cn: city.name_cn,
        name_en: city.name_en,
        city_id: city.cityId,
        
        // 真实价格数据
        normal_price: normalPrices.avg,
        normal_min: normalPrices.min,
        normal_max: normalPrices.max,
        holiday_price: holidayPrices.avg,
        holiday_min: holidayPrices.min,
        holiday_max: holidayPrices.max,
        
        // 计算指标
        premium_rate: parseFloat(premiumRate),
        cold_score: coldScore,
        
        // 推荐信息
        recommend_level: recommendLevel,
        recommend_reason: recommendReason,
        
        // 日期
        holiday_dates: `${HOLIDAY_CHECKIN} 至 ${HOLIDAY_CHECKOUT}`,
        normal_dates: `${NORMAL_CHECKIN} 至 ${NORMAL_CHECKOUT}`,
        
        // 数据来源
        data_source: '携程酒店',
        collected_at: new Date().toISOString(),
      });
      
      console.log(`  📊 溢价率：${premiumRate}% (冷门指数：${coldScore})`);
    } else {
      failed.push(city.name_cn);
      console.log(`  ❌ 采集失败`);
    }
    
    // 每采集 5 个城市，长延迟
    if ((i + 1) % 5 === 0) {
      console.log(`\n⏳ 休息 15 秒...`);
      await sleep(15000);
    }
  }
  
  await browser.close();
  
  // 排序（冷门优先）
  results.sort((a, b) => b.cold_score - a.cold_score);
  
  // 保存结果
  console.log(`\n\n📊 统计:`);
  console.log(`  成功：${results.length} 个城市`);
  console.log(`  失败：${failed.length} 个城市`);
  
  if (results.length > 0) {
    const avgPremium = (results.reduce((sum, c) => sum + c.premium_rate, 0) / results.length).toFixed(1);
    console.log(`  平均溢价：${avgPremium}%`);
    console.log(`  推荐城市：${results.filter(c => c.recommend_level >= 4).length} 个`);
  }
  
  if (results.length > 0) {
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(results, null, 2), 'utf-8');
    console.log(`\n✅ 数据已保存：${OUTPUT_FILE}`);
    
    // 显示 Top 5
    console.log(`\n🏆 Top 5 冷门推荐:`);
    results.slice(0, 5).forEach((city, i) => {
      console.log(`  ${i + 1}. ${city.name_cn}: 平时¥${city.normal_price} → 五一¥${city.holiday_price} (${city.premium_rate}%)`);
    });
  }
  
  if (failed.length > 0) {
    console.log(`\n⚠️ 失败城市：${failed.join(', ')}`);
  }
}

// 运行
main().catch(console.error);
