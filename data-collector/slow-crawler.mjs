// ============================================================
// 慢速爬虫 - 携程酒店真实价格采集
// 策略：长时间间隔 + 随机延迟 + 断点续爬
// ============================================================

import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// 配置
const CONFIG = {
  // 日期
  holidayCheckIn: '2026-05-01',
  holidayCheckOut: '2026-05-03',
  normalCheckIn: '2026-05-18',
  normalCheckOut: '2026-05-20',
  
  // 延迟设置（毫秒）
  minDelay: 15000,  // 最小间隔 15 秒
  maxDelay: 30000,  // 最大间隔 30 秒
  pageLoadTimeout: 60000,
  
  // 输出文件
  outputFile: 'ctrip-real-prices.json',
  checkpointFile: 'crawler-checkpoint.json',
  logFile: 'crawler.log'
};

// 城市列表（优先爬取存疑的）
const CITIES = [
  { id: 'pingyao', name: '平遥', province: '山西省', priority: 1 },
  { id: 'anshun', name: '安顺', province: '贵州省', priority: 1 },
  { id: 'changchun', name: '长春', province: '吉林省', priority: 1 },
  { id: 'arxan', name: '阿尔山', province: '内蒙古自治区', priority: 1 },
  { id: 'hohhot', name: '呼和浩特', province: '内蒙古自治区', priority: 1 },
  { id: 'hulunbuir', name: '呼伦贝尔', province: '内蒙古自治区', priority: 1 },
  { id: 'yinchuan', name: '银川', province: '宁夏回族自治区', priority: 1 },
  { id: 'xining', name: '西宁', province: '青海省', priority: 1 },
  { id: 'lijiang', name: '丽江', province: '云南省', priority: 1 },
  { id: 'dali', name: '大理', province: '云南省', priority: 1 },
  { id: 'sanya', name: '三亚', province: '海南省', priority: 1 },
  { id: 'guilin', name: '桂林', province: '广西壮族自治区', priority: 1 },
  { id: 'yangshuo', name: '阳朔', province: '广西壮族自治区', priority: 1 },
  { id: 'beijing', name: '北京', province: '北京市', priority: 2 },
  { id: 'shanghai', name: '上海', province: '上海市', priority: 2 },
  { id: 'xian', name: '西安', province: '陕西省', priority: 2 },
  { id: 'chengdu', name: '成都', province: '四川省', priority: 2 },
  { id: 'chongqing', name: '重庆', province: '重庆市', priority: 2 },
  { id: 'hangzhou', name: '杭州', province: '浙江省', priority: 2 },
  { id: 'nanjing', name: '南京', province: '江苏省', priority: 2 },
  { id: 'kunming', name: '昆明', province: '云南省', priority: 2 },
  { id: 'guiyang', name: '贵阳', province: '贵州省', priority: 2 },
  { id: 'harbin', name: '哈尔滨', province: '黑龙江省', priority: 2 },
  { id: 'xiamen', name: '厦门', province: '福建省', priority: 2 },
  { id: 'qingdao', name: '青岛', province: '山东省', priority: 2 },
  { id: 'dalian', name: '大连', province: '辽宁省', priority: 2 },
  { id: 'zhuhai', name: '珠海', province: '广东省', priority: 2 },
  { id: 'guangzhou', name: '广州', province: '广东省', priority: 2 },
  { id: 'shenzhen', name: '深圳', province: '广东省', priority: 2 },
  { id: 'wuhan', name: '武汉', province: '湖北省', priority: 2 },
  { id: 'changsha', name: '长沙', province: '湖南省', priority: 2 },
  { id: 'zhengzhou', name: '郑州', province: '河南省', priority: 2 },
  { id: 'luoyang', name: '洛阳', province: '河南省', priority: 2 },
  { id: 'shenyang', name: '沈阳', province: '辽宁省', priority: 2 },
  { id: 'taiyuan', name: '太原', province: '山西省', priority: 2 },
  { id: 'datong', name: '大同', province: '山西省', priority: 2 },
  { id: 'tianjin', name: '天津', province: '天津市', priority: 2 },
  { id: 'shijiazhuang', name: '石家庄', province: '河北省', priority: 2 },
  { id: 'hefei', name: '合肥', province: '安徽省', priority: 2 },
  { id: 'huangshan', name: '黄山', province: '安徽省', priority: 2 },
  { id: 'nanchang', name: '南昌', province: '江西省', priority: 2 },
  { id: 'wuyuan', name: '婺源', province: '江西省', priority: 2 },
  { id: 'fuzhou', name: '福州', province: '福建省', priority: 2 },
  { id: 'nanning', name: '南宁', province: '广西壮族自治区', priority: 2 },
  { id: 'beihai', name: '北海', province: '广西壮族自治区', priority: 2 },
  { id: 'lanzhou', name: '兰州', province: '甘肃省', priority: 2 },
  { id: 'dunhuang', name: '敦煌', province: '甘肃省', priority: 2 },
  { id: 'urumqi', name: '乌鲁木齐', province: '新疆维吾尔自治区', priority: 2 },
  { id: 'lhasa', name: '拉萨', province: '西藏自治区', priority: 2 },
  { id: 'linzhi', name: '林芝', province: '西藏自治区', priority: 2 },
  { id: 'zhangjiajie', name: '张家界', province: '湖南省', priority: 2 },
  { id: 'jiuzhaigou', name: '九寨沟', province: '四川省', priority: 2 },
  { id: 'suzhou', name: '苏州', province: '江苏省', priority: 2 },
  { id: 'wenzhou', name: '温州', province: '浙江省', priority: 3 },
  { id: 'ningbo', name: '宁波', province: '浙江省', priority: 3 },
  { id: 'jinan', name: '济南', province: '山东省', priority: 3 },
  { id: 'kaifeng', name: '开封', province: '河南省', priority: 3 },
  { id: 'qufu', name: '曲阜', province: '山东省', priority: 3 },
  { id: 'taian', name: '泰安', province: '山东省', priority: 3 },
  { id: 'jingdezhen', name: '景德镇', province: '江西省', priority: 3 },
  { id: 'hongcun', name: '宏村', province: '安徽省', priority: 3 },
  { id: 'zhongwei', name: '中卫', province: '宁夏回族自治区', priority: 3 },
  { id: 'jiayuguan', name: '嘉峪关', province: '甘肃省', priority: 3 },
  { id: 'zhangye', name: '张掖', province: '甘肃省', priority: 3 },
  { id: 'qinghailake', name: '青海湖', province: '青海省', priority: 3 },
  { id: 'kashgar', name: '喀什', province: '新疆维吾尔自治区', priority: 3 },
  { id: 'turpan', name: '吐鲁番', province: '新疆维吾尔自治区', priority: 3 },
  { id: 'karamay', name: '喀纳斯', province: '新疆维吾尔自治区', priority: 3 },
  { id: 'tengchong', name: '腾冲', province: '云南省', priority: 3 },
  { id: 'xishuangbanna', name: '西双版纳', province: '云南省', priority: 3 },
  { id: 'yanji', name: '延吉', province: '吉林省', priority: 3 }
];

// 携程酒店搜索 URL
function buildUrl(cityName, checkIn, checkOut) {
  return `https://hotels.ctrip.com/hotel/${encodeURIComponent(cityName)}?checkin=${checkIn}&checkout=${checkOut}&optionId=&crn=1&adult=2&child=0`;
}

// 随机延迟
const randomDelay = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const sleep = ms => new Promise(r => setTimeout(r, ms));

// 日志
function log(message) {
  const timestamp = new Date().toISOString();
  const line = `[${timestamp}] ${message}`;
  console.log(line);
  fs.appendFileSync(path.join(__dirname, CONFIG.logFile), line + '\n');
}

// 提取价格
async function extractPrices(page) {
  try {
    // 等待价格元素加载
    await page.waitForSelector('[class*="price"], [class*="Price"]', { timeout: 10000 }).catch(() => {});
    await sleep(3000); // 额外等待
    
    const prices = await page.evaluate(() => {
      const priceElements = document.querySelectorAll('[class*="price"], [class*="Price"], .price-num, em[class*="money"]');
      const prices = [];
      
      priceElements.forEach(el => {
        const text = el.textContent.trim();
        // 更严格的价格匹配
        const match = text.match(/(?:¥|CNY|￥)?\s*(\d{2,3})\s*(?:起|元|晚)?/i);
        if (match) {
          const price = parseInt(match[1]);
          // 排除 1999 这种占位符
          if (price >= 100 && price <= 2000 && price !== 1999) {
            prices.push(price);
          }
        }
      });
      
      return prices;
    });
    
    // 去重，排序，取中位数
    const unique = [...new Set(prices)].sort((a, b) => a - b);
    if (unique.length === 0) return null;
    
    const median = unique[Math.floor(unique.length / 2)];
    return { median, count: unique.length, all: unique.slice(0, 10) };
  } catch (error) {
    log(`  提取价格失败：${error.message}`);
    return null;
  }
}

// 采集单个城市
async function collectCity(browser, city) {
  log(`\n📍 ${city.name} (${city.province})`);
  
  const page = await browser.newPage();
  
  try {
    // 设置 User-Agent 和视口
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    await page.setViewport({ width: 1920, height: 1080 });
    
    // 采集五一价格
    log(`  📅 五一：${CONFIG.holidayCheckIn} ~ ${CONFIG.holidayCheckOut}`);
    const holidayUrl = buildUrl(city.name, CONFIG.holidayCheckIn, CONFIG.holidayCheckOut);
    
    await page.goto(holidayUrl, { waitUntil: 'networkidle2', timeout: CONFIG.pageLoadTimeout });
    await sleep(randomDelay(3000, 5000));
    
    const holidayPrices = await extractPrices(page);
    if (holidayPrices) {
      log(`  ✅ 五一：¥${holidayPrices.median} (样本：${holidayPrices.count}个)`);
    } else {
      log(`  ⚠️  五一：未找到价格`);
    }
    
    // 延迟
    await sleep(randomDelay(CONFIG.minDelay, CONFIG.maxDelay));
    
    // 采集平时价格
    log(`  📅 平时：${CONFIG.normalCheckIn} ~ ${CONFIG.normalCheckOut}`);
    const normalUrl = buildUrl(city.name, CONFIG.normalCheckIn, CONFIG.normalCheckOut);
    
    await page.goto(normalUrl, { waitUntil: 'networkidle2', timeout: CONFIG.pageLoadTimeout });
    await sleep(randomDelay(3000, 5000));
    
    const normalPrices = await extractPrices(page);
    if (normalPrices) {
      log(`  ✅ 平时：¥${normalPrices.median} (样本：${normalPrices.count}个)`);
    } else {
      log(`  ⚠️  平时：未找到价格`);
    }
    
    await page.close();
    
    return {
      holidayPrice: holidayPrices?.median,
      normalPrice: normalPrices?.median,
      holidayCount: holidayPrices?.count,
      normalCount: normalPrices?.count
    };
    
  } catch (error) {
    log(`  ❌ 采集失败：${error.message}`);
    await page.close();
    return null;
  }
}

// 保存进度
function saveCheckpoint(results, file) {
  fs.writeFileSync(path.join(__dirname, file), JSON.stringify(results, null, 2));
  log(`💾 已保存进度 (${results.length}个城市)`);
}

// 主函数
async function main() {
  log('🚀 慢速爬虫启动');
  log('='.repeat(60));
  log(`城市总数：${CITIES.length}`);
  log(`延迟设置：${CONFIG.minDelay/1000}-${CONFIG.maxDelay/1000}秒`);
  log(`预计耗时：${(CITIES.length * (CONFIG.minDelay + CONFIG.maxDelay) / 2 / 3600).toFixed(1)}小时`);
  log('='.repeat(60));
  
  // 加载已有进度
  let results = [];
  if (fs.existsSync(path.join(__dirname, CONFIG.checkpointFile))) {
    log('\n📂 发现进度文件，继续采集...');
    results = JSON.parse(fs.readFileSync(path.join(__dirname, CONFIG.checkpointFile), 'utf-8'));
  }
  
  // 启动浏览器
  log('\n🌐 启动浏览器...');
  const browser = await puppeteer.launch({
    headless: 'new',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--window-size=1920,1080'
    ]
  });
  
  try {
    // 按优先级排序
    const sortedCities = [...CITIES].sort((a, b) => a.priority - b.priority);
    
    for (let i = 0; i < sortedCities.length; i++) {
      const city = sortedCities[i];
      
      // 跳过已采集的
      const existing = results.find(r => r.id === city.id);
      if (existing && existing.holidayPrice && existing.normalPrice) {
        log(`\n⏭️  跳过 ${city.name}（已采集）`);
        continue;
      }
      
      // 采集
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
          data_source: '携程真实价格 (慢速爬虫)',
          collected_at: new Date().toISOString(),
          sample_count: { holiday: priceData.holidayCount, normal: priceData.normalCount }
        });
        
        // 每 5 个城市保存一次
        if (results.length % 5 === 0) {
          saveCheckpoint(results, CONFIG.checkpointFile);
          // 长时间休息
          const restTime = randomDelay(30000, 60000);
          log(`💤 休息 ${restTime/1000}秒...`);
          await sleep(restTime);
        }
      }
      
      // 城市间延迟
      await sleep(randomDelay(CONFIG.minDelay, CONFIG.maxDelay));
    }
    
    // 最终保存
    saveCheckpoint(results, CONFIG.checkpointFile);
    fs.writeFileSync(path.join(__dirname, CONFIG.outputFile), JSON.stringify(results, null, 2));
    
    log('\n' + '='.repeat(60));
    log('✅ 采集完成！');
    log(`成功：${results.length}/${CITIES.length}`);
    log(`输出：${CONFIG.outputFile}`);
    log('='.repeat(60));
    
    // 统计
    const valid = results.filter(r => r.normal_price && r.holiday_price);
    if (valid.length > 0) {
      const avgPremium = valid.reduce((s, r) => s + r.premium_rate, 0) / valid.length;
      log(`\n📈 平均涨幅：${avgPremium.toFixed(1)}%`);
      
      log('\n🏆 Top 5 推荐 (涨幅最低):');
      const top5 = [...valid].sort((a, b) => a.premium_rate - b.premium_rate).slice(0, 5);
      top5.forEach((c, i) => {
        log(`  ${i+1}. ${c.name_cn}: ¥${c.normal_price}→¥${c.holiday_price} (${c.premium_rate}%)`);
      });
    }
    
  } finally {
    await browser.close();
    log('\n👋 浏览器已关闭');
  }
}

// 运行
main().catch(error => {
  log('❌ 爬虫失败：' + error);
  process.exit(1);
});
