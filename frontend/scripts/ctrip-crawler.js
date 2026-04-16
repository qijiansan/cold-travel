/**
 * 携程酒店价格爬虫
 * 
 * 用法：
 *   node scripts/ctrip-crawler.js              # 从头开始爬取
 *   node scripts/ctrip-crawler.js --resume     # 从断点继续
 *   node scripts/ctrip-crawler.js --test 北京   # 测试单个城市
 * 
 * 爬取结果保存到 scraped_prices.json
 * 进度保存到 crawl_progress.json（支持断点续爬）
 */

const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

// ==================== 配置 ====================

const CONFIG = {
  // 爬取间隔（毫秒），随机范围，模拟人工
  delayMin: 5000,
  delayMax: 15000,
  // 请求超时
  timeout: 30000,
  // 重试次数
  maxRetries: 3,
  // 每爬 N 个城市保存一次进度
  saveInterval: 5,
  // 目标入住日期
  checkin: '2026-05-01',
  checkout: '2026-05-02',
  holiday: '五一',
  year: 2026,
};

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
  'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
  'Accept-Encoding': 'gzip, deflate, br',
  'Connection': 'keep-alive',
  'Referer': 'https://www.ctrip.com/',
};

// ==================== 文件路径 ====================

const BASE_DIR = path.join(__dirname, '..');
const PROGRESS_FILE = path.join(BASE_DIR, 'crawl_progress.json');
const RESULTS_FILE = path.join(BASE_DIR, 'scraped_prices.json');
const SQL_FILE = path.join(BASE_DIR, 'scraped_prices.sql');
const CITIES_FILE = path.join(BASE_DIR, 'cities_to_crawl.json');

// ==================== 城市数据 ====================

// 已导出的城市列表（需要先从数据库导出）
let allCities = [];
let progress = { total: 0, completed: 0, success: 0, failed: 0, results: [], errors: [] };

// ==================== 工具函数 ====================

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function randomDelay() {
  return CONFIG.delayMin + Math.random() * (CONFIG.delayMax - CONFIG.delayMin);
}

function log(msg, emoji = 'ℹ️') {
  const time = new Date().toLocaleTimeString('zh-CN', { hour12: false });
  console.log(`${emoji} [${time}] ${msg}`);
}

function loadProgress() {
  if (fs.existsSync(PROGRESS_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(PROGRESS_FILE, 'utf-8'));
    } catch (e) {
      return null;
    }
  }
  return null;
}

function saveProgress() {
  fs.writeFileSync(PROGRESS_FILE, JSON.stringify(progress, null, 2));
}

function saveResults() {
  // 保存 JSON
  fs.writeFileSync(RESULTS_FILE, JSON.stringify(progress.results, null, 2));
  
  // 生成 SQL
  generateSQL();
}

function generateSQL() {
  let sql = `-- 携程酒店价格数据 (${CONFIG.holiday} ${CONFIG.year})\n`;
  sql += `-- 爬取时间: ${new Date().toISOString()}\n\n`;
  
  const now = Date.now();
  const expiresAt = now + 90 * 24 * 60 * 60 * 1000; // 90 天过期
  
  for (const r of progress.results) {
    if (r.priceData) {
      sql += `-- ${r.cityName}: ¥${r.priceData.min} ~ ¥${r.priceData.max} (中位 ¥${r.priceData.median})\n`;
      sql += `INSERT OR REPLACE INTO price_cache (id, city_id, holiday_name, holiday_year, hotel_price, currency, source, cached_at, expires_at, created_at, updated_at)\n`;
      sql += `VALUES ('${r.id}', '${r.cityId}', '${CONFIG.holiday}', ${CONFIG.year}, ${r.priceData.median}, 'CNY', 'ctrip', ${now}, ${expiresAt}, ${now}, ${now});\n\n`;
    }
  }
  
  fs.writeFileSync(SQL_FILE, sql);
}

// ==================== HTTP 请求 ====================

function httpGet(url) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    
    const req = protocol.get(url, {
      headers: HEADERS,
      timeout: CONFIG.timeout,
    }, (res) => {
      // 处理重定向
      if (res.statusCode === 301 || res.statusCode === 302) {
        resolve(httpGet(res.headers.location));
        return;
      }
      
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({ statusCode: res.statusCode, data });
      });
    });
    
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
  });
}

async function fetchWithRetry(url, retries = CONFIG.maxRetries) {
  try {
    return await httpGet(url);
  } catch (err) {
    if (retries > 0) {
      log(`请求失败: ${err.message}, 剩余重试 ${retries - 1} 次`, '⚠️');
      await sleep(3000);
      return fetchWithRetry(url, retries - 1);
    }
    throw err;
  }
}

// ==================== 价格爬取 ====================

/**
 * 携程酒店搜索页面结构:
 * https://hotels.ctrip.com/hotel/beijing1
 * 
 * 价格数据通常在页面中的 JSON 数据块中
 * 我们需要提取酒店的最低价格
 */
async function scrapeCityPrice(city) {
  const { name_cn, name_en, country, province } = city;
  
  log(`正在爬取: ${country} - ${province} - ${name_cn}`, '🔍');
  
  // 尝试多种 URL 格式
  const urls = [];
  
  if (country === '中国') {
    // 国内城市使用城市 ID 格式
    // 携程城市 ID 规则: https://hotels.ctrip.com/hotel/{cityid}
    // 常见城市 ID 映射
    const cityId = getCtripCityId(name_cn);
    if (cityId) {
      urls.push(`https://hotels.ctrip.com/hotel/${cityId}`);
    }
    // 备用: 关键词搜索
    urls.push(`https://hotels.ctrip.com/hotel/keyword/${encodeURIComponent(name_cn)}`);
  } else {
    // 国外城市使用关键词搜索
    urls.push(`https://hotels.ctrip.com/hotel/keyword/${encodeURIComponent(name_cn)}`);
    urls.push(`https://hotels.ctrip.com/hotel/keyword/${encodeURIComponent(name_en)}`);
  }
  
  for (const url of urls) {
    try {
      const { statusCode, data } = await fetchWithRetry(url);
      
      if (statusCode === 200 && data && data.length > 1000) {
        const prices = extractPrices(data, name_cn);
        if (prices && prices.length > 0) {
          return {
            success: true,
            cityName: name_cn,
            cityId: city.id,
            prices,
            url,
          };
        }
      }
    } catch (err) {
      log(`URL 失败: ${url.split('/').pop()} - ${err.message}`, '⚠️');
    }
  }
  
  return {
    success: false,
    cityName: name_cn,
    cityId: city.id,
    error: '所有 URL 均未获取到价格数据',
  };
}

/**
 * 携程城市 ID 映射（国内城市）
 * 来源: 携程酒店 URL 规则
 */
function getCtripCityId(cityName) {
  const cityMap = {
    '北京': 'beijing1',
    '上海': 'shanghai2',
    '广州': 'guangzhou32',
    '深圳': 'shenzhen30',
    '成都': 'chengdu28',
    '重庆': 'chongqing4',
    '西安': 'xian10',
    '杭州': 'hangzhou17',
    '南京': 'nanjing12',
    '苏州': 'suzhou14',
    '天津': 'tianjin3',
    '武汉': 'wuhan29',
    '长沙': 'changsha186',
    '郑州': 'zhengzhou13',
    '青岛': 'qingdao10',
    '大连': 'dalian11',
    '厦门': 'xiamen25',
    '昆明': 'kunming26',
    '丽江': 'lijiang18',
    '大理': 'dali19',
    '桂林': 'guilin20',
    '贵阳': 'guiyang22',
    '拉萨': 'lasa41',
    '乌鲁木齐': 'wulumuqi38',
    '哈尔滨': 'haerbin35',
    '长春': 'changchun33',
    '沈阳': 'shenyang34',
    '济南': 'jinan9',
    '太原': 'taiyuan8',
    '石家庄': 'shijiazhuang7',
    '合肥': 'hefei23',
    '南昌': 'nanchang24',
    '福州': 'fuzhou27',
    '南宁': 'nanning31',
    '海口': 'haikou36',
    '三亚': 'sanya37',
    '兰州': 'lanzhou39',
    '西宁': 'xining40',
    '呼和浩特': 'huhehaote42',
    '银川': 'yinchuan43',
    '泉州': 'quanzhou44',
    '黄山': 'huangshan45',
    '张家界': 'zhangjiajie46',
    '敦煌': 'dunhuang47',
    '腾冲': 'tengchong48',
    '武夷山': 'wuyishan49',
    '阳朔': 'yangshuo50',
    '凤凰': 'fenghuang51',
    '喀什': 'kashgar52',
    '香格里拉': 'xianggelila53',
    '呼伦贝尔': 'hulunbeier54',
    '莫干山': 'moganshan55',
    '宏村': 'hongcun56',
  };
  return cityMap[cityName];
}

/**
 * 从 HTML 中提取价格数据
 * 
 * 策略：
 * 1. 查找 JSON-LD 结构化数据
 * 2. 查找页面中的价格数字 (¥ 符号)
 * 3. 查找 script 标签中的价格数据
 */
function extractPrices(html, cityName) {
  const prices = [];
  
  // 策略 1: 匹配 ¥XXX 格式的价格
  const priceRegex = /¥\s*([\d,]+)/g;
  let match;
  while ((match = priceRegex.exec(html)) !== null) {
    const price = parseInt(match[1].replace(/,/g, ''), 10);
    // 过滤合理价格范围 (50 - 50000 元)
    if (price >= 50 && price <= 50000) {
      prices.push(price);
    }
  }
  
  // 策略 2: 匹配 "最低价格" 或 "起" 附近的价格
  const minPriceRegex = /最低.*?(\d{3,5})/g;
  while ((match = minPriceRegex.exec(html)) !== null) {
    const price = parseInt(match[1], 10);
    if (price >= 50 && price <= 50000 && !prices.includes(price)) {
      prices.push(price);
    }
  }
  
  if (prices.length === 0) {
    log(`${cityName}: 未找到价格数据`, '❌');
    return null;
  }
  
  // 去重并排序
  const unique = [...new Set(prices)].sort((a, b) => a - b);
  
  // 计算统计值
  const min = unique[0];
  const max = unique[unique.length - 1];
  const median = unique[Math.floor(unique.length / 2)];
  const avg = Math.round(unique.reduce((a, b) => a + b, 0) / unique.length);
  
  log(`${cityName}: 找到 ${unique.length} 个价格`, '✅');
  log(`  最低: ¥${min}, 中位: ¥${median}, 最高: ¥${max}, 平均: ¥${avg}`, '📊');
  
  return {
    min,
    max,
    median,
    avg,
    count: unique.length,
    samples: unique.slice(0, 20), // 保存前 20 个样本
  };
}

// ==================== 主流程 ====================

async function crawlAll(resume = false) {
  // 加载城市列表
  if (!fs.existsSync(CITIES_FILE)) {
    log(`城市列表不存在，先从数据库导出...`, '📦');
    // 导出城市列表
    await exportCities();
  }
  
  allCities = JSON.parse(fs.readFileSync(CITIES_FILE, 'utf-8'));
  log(`加载 ${allCities.length} 个城市`, '📦');
  
  // 加载进度
  if (resume && fs.existsSync(PROGRESS_FILE)) {
    progress = loadProgress();
    log(`恢复进度: ${progress.completed}/${progress.total}`, '🔄');
  } else {
    progress = {
      total: allCities.length,
      completed: 0,
      success: 0,
      failed: 0,
      results: [],
      errors: [],
      startedAt: new Date().toISOString(),
    };
  }
  
  // 找出未爬取的城市
  const crawledIds = new Set(progress.results.map(r => r.cityId));
  const pending = allCities.filter(c => !crawledIds.has(c.id));
  
  log(`待爬取: ${pending.length} 个城市`, '📋');
  log(`预计时间: ${Math.ceil(pending.length * 10 / 60)} 分钟`, '⏱️');
  
  // 逐个爬取
  for (let i = 0; i < pending.length; i++) {
    const city = pending[i];
    const current = i + 1;
    const total = pending.length;
    
    log(`[${current}/${total}] 正在爬取: ${city.country} - ${city.name_cn}`, '🔍');
    
    try {
      const result = await scrapeCityPrice(city);
      
      if (result.success) {
        progress.results.push(result);
        progress.success++;
      } else {
        progress.errors.push(result);
        progress.failed++;
      }
      progress.completed++;
      
      // 定期保存
      if (current % CONFIG.saveInterval === 0) {
        saveProgress();
        saveResults();
        log(`进度已保存 (${progress.completed}/${progress.total})`, '💾');
      }
    } catch (err) {
      log(`${city.name_cn} 爬取失败: ${err.message}`, '❌');
      progress.errors.push({
        cityId: city.id,
        cityName: city.name_cn,
        error: err.message,
      });
      progress.failed++;
      progress.completed++;
    }
    
    // 随机延迟
    if (i < pending.length - 1) {
      const delay = randomDelay();
      await sleep(delay);
    }
  }
  
  // 最终保存
  saveProgress();
  saveResults();
  
  // 输出报告
  log('========== 爬取完成 ==========', '🎉');
  log(`总计: ${progress.total} 个城市`, '📊');
  log(`成功: ${progress.success}`, '✅');
  log(`失败: ${progress.failed}`, '❌');
  log(`结果文件: ${RESULTS_FILE}`, '📁');
  log(`SQL 文件: ${SQL_FILE}`, '📁');
}

async function exportCities() {
  // 这里需要调用 wrangler 导出城市列表
  // 暂时使用手动方式
  log('请手动运行以下命令导出城市列表:', '📦');
  log('npx wrangler d1 execute cold-travel-db --remote --command "SELECT id, name_cn, name_en, country, province FROM cities ORDER BY country, name_cn;" --json > cities_to_crawl.json', '💻');
  
  // 或者使用已有的数据
  if (fs.existsSync('cities_to_crawl.json')) {
    allCities = JSON.parse(fs.readFileSync('cities_to_crawl.json', 'utf-8'));
    fs.writeFileSync(CITIES_FILE, JSON.stringify(allCities, null, 2));
    log(`已使用现有城市列表: ${allCities.length} 个城市`, '✅');
  } else {
    throw new Error('城市列表不存在，请先导出');
  }
}

// ==================== 测试模式 ====================

async function testCity(cityName) {
  log(`测试模式: ${cityName}`, '🧪');
  
  const testCity = {
    id: 'test',
    name_cn: cityName,
    name_en: '',
    country: '中国',
    province: '',
  };
  
  const result = await scrapeCityPrice(testCity);
  console.log('\n测试结果:');
  console.log(JSON.stringify(result, null, 2));
}

// ==================== 命令行入口 ====================

async function main() {
  const args = process.argv.slice(2);
  
  if (args[0] === '--test' && args[1]) {
    await testCity(args[1]);
  } else if (args[0] === '--resume') {
    await crawlAll(true);
  } else {
    await crawlAll(false);
  }
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
