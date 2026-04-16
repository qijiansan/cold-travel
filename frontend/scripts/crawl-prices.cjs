#!/usr/bin/env node
/**
 * 携程酒店价格爬虫 - 完整版本
 * 
 * 用法:
 *   node scripts/crawl-prices.js              # 从头开始爬
 *   node scripts/crawl-prices.js --resume     # 从上次中断处继续
 *   node scripts/crawl-prices.js --test 北京   # 测试单个城市
 * 
 * 特性:
 * - 支持断点续爬（自动保存进度到 crawl-progress.json）
 * - 随机延迟，避免被封
 * - 支持中国城市 + 海外城市
 * - 结果自动保存为 JSON + SQL
 */

const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// ==================== 配置 ====================

const CONFIG = {
  // 爬取间隔（毫秒）- 随机范围，慢速避免被封
  delayMin: 20000,
  delayMax: 45000,
  // 请求超时
  timeout: 40000,
  // 最大重试
  maxRetries: 3,
  // 每爬几个城市保存一次进度
  saveInterval: 3,
  // 目标日期
  checkin: '2026-05-01',
  checkout: '2026-05-02',
  holiday: '五一',
  year: 2026,
};

// ==================== 城市 ID 映射（携程） ====================
// 携程酒店搜索 URL 格式: https://hotels.ctrip.com/hotel/{cityId}
// 或关键词搜索: https://hotels.ctrip.com/hotel/keyword/{cityName}

const CTRIP_CITY_IDS = {
  // 一线城市
  '北京': 'beijing1',
  '上海': 'shanghai2',
  '广州': 'guangzhou32',
  '深圳': 'shenzhen30',
  // 新一线/省会
  '成都': 'chengdu28',
  '重庆': 'chongqing4',
  '西安': 'xian10',
  '杭州': 'hangzhou17',
  '南京': 'nanjing12',
  '武汉': 'wuhan29',
  '天津': 'tianjin3',
  '苏州': 'suzhou14',
  '长沙': 'changsha186',
  '郑州': 'zhengzhou13',
  '青岛': 'qingdao10',
  '大连': 'dalian11',
  '厦门': 'xiamen25',
  '昆明': 'kunming26',
  '沈阳': 'shenyang34',
  '哈尔滨': 'haerbin35',
  '济南': 'jinan9',
  '长春': 'changchun33',
  '福州': 'fuzhou27',
  '石家庄': 'shijiazhuang7',
  '合肥': 'hefei23',
  '南昌': 'nanchang24',
  '太原': 'taiyuan8',
  '贵阳': 'guiyang22',
  '南宁': 'nanning31',
  '呼和浩特': 'huhehaote42',
  '乌鲁木齐': 'wulumuqi38',
  '兰州': 'lanzhou39',
  '西宁': 'xining40',
  '拉萨': 'lasa41',
  '海口': 'haikou36',
  '银川': 'yinchuan43',
  // 热门旅游城市
  '三亚': 'sanya37',
  '丽江': 'lijiang18',
  '大理': 'dali19',
  '桂林': 'guilin20',
  '张家界': 'zhangjiajie46',
  '黄山': 'huangshan45',
  '敦煌': 'dunhuang47',
  '阳朔': 'yangshuo50',
  '香格里拉': 'xianggelila53',
  '腾冲': 'tengchong48',
  '武夷山': 'wuyishan49',
  '凤凰': 'fenghuang51',
  '喀什': 'kashgar52',
  '莫干山': 'moganshan55',
  '宏村': 'hongcun56',
  '呼伦贝尔': 'hulunbeier54',
};

// ==================== 文件路径 ====================

const ROOT = path.join(__dirname, '..');
const PROGRESS_FILE = path.join(ROOT, 'crawl-progress.json');
const RESULTS_FILE = path.join(ROOT, 'scraped-results.json');
const SQL_FILE = path.join(ROOT, 'scraped-results.sql');

// ==================== 全局状态 ====================

let progress = {
  total: 0,
  crawled: 0,
  success: 0,
  failed: 0,
  cities: [], // { id, name, country, status: 'pending'|'success'|'failed', price: null, error: null }
  results: [], // 成功的价格数据
  startedAt: null,
  updatedAt: null,
};

// ==================== 工具函数 ====================

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function randomDelay() {
  return CONFIG.delayMin + Math.random() * (CONFIG.delayMax - CONFIG.delayMin);
}

function log(msg, emoji = '📌') {
  const time = new Date().toLocaleTimeString();
  console.log(`${emoji} [${time}] ${msg}`);
}

function saveProgress() {
  progress.updatedAt = new Date().toISOString();
  fs.writeFileSync(PROGRESS_FILE, JSON.stringify(progress, null, 2), 'utf-8');
}

function loadProgress() {
  if (fs.existsSync(PROGRESS_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(PROGRESS_FILE, 'utf-8'));
    } catch {
      return null;
    }
  }
  return null;
}

function generateSQL() {
  let sql = `-- 携程酒店价格数据 (${CONFIG.holiday} ${CONFIG.year})\n`;
  sql += `-- 爬取时间: ${new Date().toISOString()}\n`;
  sql += `-- 入住: ${CONFIG.checkin}, 退房: ${CONFIG.checkout}\n\n`;
  
  const now = Date.now();
  const expiresAt = now + 180 * 24 * 60 * 60 * 1000; // 180 天过期
  
  for (const r of progress.results) {
    if (r.price) {
      sql += `-- ${r.cityName} (${r.country}): 最低¥${r.price.min}, 中位¥${r.price.median}, 最高¥${r.price.max}\n`;
      sql += `UPDATE price_cache SET hotel_price = ${r.price.median}, source = 'ctrip', cached_at = ${now}, expires_at = ${expiresAt}, updated_at = ${now} WHERE city_id = '${r.cityId}';\n\n`;
    }
  }
  
  fs.writeFileSync(SQL_FILE, sql, 'utf-8');
}

// ==================== HTTP 请求 ====================

async function fetchPage(url) {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
      },
      signal: AbortSignal.timeout(CONFIG.timeout),
    });
    
    const data = await response.text();
    return { statusCode: response.status, data };
  } catch (err) {
    if (err.name === 'TimeoutError') {
      throw new Error('Timeout');
    }
    throw err;
  }
}

async function fetchWithRetry(url, retries = CONFIG.maxRetries) {
  try {
    return await fetchPage(url);
  } catch (err) {
    if (retries > 0) {
      log(`请求失败: ${err.message}, 剩余 ${retries - 1} 次重试`, '⚠️');
      await sleep(5000);
      return fetchWithRetry(url, retries - 1);
    }
    throw err;
  }
}

// ==================== 价格提取 ====================

/**
 * 从携程酒店搜索页提取价格数据
 * 
 * 携程页面中价格数据通常在:
 * 1. HTML 中的 ¥XXX 文本
 * 2. script 标签中的 JSON 数据
 * 3. data-* 属性中
 */
function extractPrices(html, cityName) {
  const prices = [];
  
  // 方法 1: 匹配 ¥XXX 格式的价格
  const priceRegex = /¥\s*([\d,]+)/g;
  let match;
  while ((match = priceRegex.exec(html)) !== null) {
    const priceStr = match[1].replace(/,/g, '');
    const price = parseInt(priceStr, 10);
    // 过滤合理价格范围 (50 - 50000 元)
    if (price >= 50 && price <= 50000) {
      prices.push(price);
    }
  }
  
  // 方法 2: 匹配 "最低¥XXX" 格式
  const minPriceRegex = /最低[\s\S]*?¥\s*([\d,]+)/g;
  while ((match = minPriceRegex.exec(html)) !== null) {
    const price = parseInt(match[1].replace(/,/g, ''), 10);
    if (price >= 50 && price <= 50000 && !prices.includes(price)) {
      prices.push(price);
    }
  }
  
  // 方法 3: 匹配 JSON 中的 price 字段
  const jsonPriceRegex = /"price":\s*(\d+)/g;
  while ((match = jsonPriceRegex.exec(html)) !== null) {
    const price = parseInt(match[1], 10);
    if (price >= 50 && price <= 50000 && !prices.includes(price)) {
      prices.push(price);
    }
  }
  
  if (prices.length === 0) {
    return null;
  }
  
  // 去重并排序
  const unique = [...new Set(prices)].sort((a, b) => a - b);
  
  // 去掉极值（最高和最低 5%）
  const trimCount = Math.max(1, Math.floor(unique.length * 0.05));
  const trimmed = unique.slice(trimCount, unique.length - trimCount);
  
  if (trimmed.length === 0) {
    return {
      min: unique[0],
      max: unique[unique.length - 1],
      median: unique[Math.floor(unique.length / 2)],
      count: unique.length,
      samples: unique.slice(0, 20),
    };
  }
  
  return {
    min: trimmed[0],
    max: trimmed[trimmed.length - 1],
    median: trimmed[Math.floor(trimmed.length / 2)],
    avg: Math.round(trimmed.reduce((a, b) => a + b, 0) / trimmed.length),
    count: unique.length,
    samples: trimmed.slice(0, 20),
  };
}

// ==================== 爬取单个城市 ====================

async function scrapeCity(city) {
  const { id, name, country, pinyin } = city;
  
  log(`正在爬取: ${country} - ${name}`, '🔍');
  
  // 构建 URL
  const urls = [];
  
  if (pinyin) {
    // 有携程城市 ID 的优先
    urls.push(`https://hotels.ctrip.com/hotel/${pinyin}?checkin=${CONFIG.checkin}&checkout=${CONFIG.checkout}`);
  }
  
  // 关键词搜索（通用）- 使用 query 参数
  urls.push(`https://hotels.ctrip.com/hotel/list?city=${encodeURIComponent(name)}`);
  // 备用: domestic 搜索
  urls.push(`https://hotels.ctrip.com/domestic/list?city=${encodeURIComponent(name)}&checkin=${CONFIG.checkin}&checkout=${CONFIG.checkout}`);
  
  // 英文搜索（海外城市）
  if (country !== '中国' && city.nameEn) {
    urls.push(`https://hotels.ctrip.com/international/list?city=${encodeURIComponent(city.nameEn)}&checkin=${CONFIG.checkin}&checkout=${CONFIG.checkout}`);
  }
  
  for (const url of urls) {
    try {
      const { statusCode, data } = await fetchWithRetry(url);
      
      if (statusCode === 200 && data && data.length > 1000) {
        const priceData = extractPrices(data, name);
        if (priceData) {
          log(`${name}: 找到 ${priceData.count} 个价格，中位 ¥${priceData.median}`, '✅');
          return {
            cityId: id,
            cityName: name,
            country,
            price: priceData,
            url,
            crawledAt: new Date().toISOString(),
          };
        }
      }
    } catch (err) {
      log(`请求失败: ${url.substring(0, 60)}... - ${err.message}`, '⚠️');
    }
  }
  
  log(`${name}: 所有 URL 均未获取到有效价格`, '❌');
  return {
    cityId: id,
    cityName: name,
    country,
    price: null,
    error: 'No valid prices found',
    crawledAt: new Date().toISOString(),
  };
}

// ==================== 城市列表获取 ====================

function getCitiesFromDB() {
  log('正在从 D1 数据库获取城市列表...', '📦');
  
  try {
    const result = execSync(
      `npx wrangler d1 execute cold-travel-db --remote --command "SELECT id, name_cn, name_en, country, province FROM cities ORDER BY country, name_cn;" --json`,
      { encoding: 'utf-8', cwd: ROOT, stdio: ['pipe', 'pipe', 'pipe'] }
    );
    
    // 解析 wrangler JSON 输出
    const parsed = JSON.parse(result);
    const cities = parsed[0]?.results || [];
    
    log(`从数据库获取 ${cities.length} 个城市`, '📦');
    
    // 转换为爬虫格式
    return cities.map(c => ({
      id: c.id,
      name: c.name_cn,
      nameEn: c.name_en,
      country: c.country,
      province: c.province,
      pinyin: CTRIP_CITY_IDS[c.name_cn] || null,
    }));
  } catch (err) {
    log(`数据库查询失败: ${err.message}`, '❌');
    // 回退到本地文件
    if (fs.existsSync(path.join(ROOT, 'cities_mapping.json'))) {
      log('使用本地 cities_mapping.json', '📦');
      const local = JSON.parse(fs.readFileSync(path.join(ROOT, 'cities_mapping.json'), 'utf-8'));
      return local.map(c => ({
        id: c.id || `city_${c.name_cn}`,
        name: c.name_cn,
        nameEn: c.name_en || '',
        country: c.country || '中国',
        province: c.province || '',
        pinyin: CTRIP_CITY_IDS[c.name_cn] || null,
      }));
    }
    throw new Error('无法获取城市列表');
  }
}

// ==================== 主流程 ====================

async function crawl(resume = false) {
  // 获取城市列表
  const allCities = getCitiesFromDB();
  
  if (resume) {
    const saved = loadProgress();
    if (saved && saved.cities?.length > 0) {
      progress = saved;
      log(`恢复进度: ${progress.crawled}/${progress.total}`, '🔄');
    }
  }
  
  // 初始化进度
  if (!progress.startedAt) {
    progress.total = allCities.length;
    progress.startedAt = new Date().toISOString();
    progress.cities = allCities.map(c => ({
      id: c.id,
      name: c.name,
      country: c.country,
      status: 'pending',
      price: null,
      error: null,
    }));
  }
  
  // 找出待爬取的城市
  const pendingCities = allCities.filter(c => {
    const p = progress.cities.find(pc => pc.id === c.id);
    return p && p.status === 'pending';
  });
  
  log(`总计 ${progress.total} 个城市，待爬取 ${pendingCities.length} 个`, '📊');
  log(`预计时间: ${Math.ceil(pendingCities.length * 15 / 60)} 分钟`, '⏱️');
  
  // 逐个爬取
  for (let i = 0; i < pendingCities.length; i++) {
    const city = pendingCities[i];
    const idx = i + 1;
    
    console.log(`\n${'─'.repeat(60)}`);
    console.log(`[${idx}/${pendingCities.length}] ${city.country} - ${city.name}`);
    console.log(`${'─'.repeat(60)}`);
    
    try {
      const result = await scrapeCity(city);
      
      // 更新进度
      const p = progress.cities.find(pc => pc.id === city.id);
      if (result.price) {
        p.status = 'success';
        p.price = result.price;
        progress.success++;
        progress.results.push(result);
      } else {
        p.status = 'failed';
        p.error = result.error;
        progress.failed++;
      }
      progress.crawled++;
      
      // 定期保存
      if (progress.crawled % CONFIG.saveInterval === 0) {
        saveProgress();
        generateSQL();
        log(`进度已保存 (${progress.crawled}/${progress.total})`, '💾');
      }
    } catch (err) {
      log(`${city.name} 爬取出错: ${err.message}`, '❌');
      const p = progress.cities.find(pc => pc.id === city.id);
      p.status = 'failed';
      p.error = err.message;
      progress.failed++;
      progress.crawled++;
    }
    
    // 随机延迟
    if (i < pendingCities.length - 1) {
      const delay = randomDelay();
      log(`等待 ${Math.round(delay / 1000)}s...`, '⏳');
      await sleep(delay);
    }
  }
  
  // 最终保存
  saveProgress();
  generateSQL();
  
  // 输出总结
  console.log(`\n${'═'.repeat(60)}`);
  console.log('🏁 爬取完成！');
  console.log(`${'═'.repeat(60)}`);
  console.log(`  总计: ${progress.total}`);
  console.log(`  成功: ${progress.success}`);
  console.log(`  失败: ${progress.failed}`);
  console.log(`  成功率: ${((progress.success / progress.crawled) * 100).toFixed(1)}%`);
  console.log(`\n  结果文件:`);
  console.log(`  - ${RESULTS_FILE}`);
  console.log(`  - ${SQL_FILE}`);
  console.log(`  - ${PROGRESS_FILE}`);
}

// ==================== 测试模式 ====================

async function testCity(name) {
  log(`测试模式: ${name}`, '🧪');
  
  const city = {
    id: 'test',
    name,
    country: '中国',
    pinyin: CTRIP_CITY_IDS[name] || null,
  };
  
  const result = await scrapeCity(city);
  console.log('\n测试结果:');
  console.log(JSON.stringify(result, null, 2));
}

// ==================== 入口 ====================

async function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--test')) {
    const idx = args.indexOf('--test');
    const name = args[idx + 1];
    if (!name) {
      console.log('用法: node scripts/crawl-prices.js --test 城市名');
      process.exit(1);
    }
    await testCity(name);
  } else if (args.includes('--resume')) {
    await crawl(true);
  } else {
    await crawl(false);
  }
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
