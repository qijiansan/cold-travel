// ============================================================
// Cold Travel 数据采集主脚本
// ============================================================

// 加载 .env 文件
import 'dotenv/config';

import { config, countryBudgetLevel, countrySafetyLevel, countryVisaInfo } from './config';
import seedCities from './seed-cities.json';

interface CityData {
  id: string;
  name: string;
  name_en: string;
  country: string;
  province: string;
  latitude: number;
  longitude: number;
  description: string;
  tags: string[];
  reason: { summary: string; highlights: string[] };
  best_time: { months: number[]; reason: string };
  budget_level: string;
  safety_level: string;
  visa_info: { type: string; difficulty: string; notes: string };
  cover_image: string;
  gallery: string[];
  view_count: number;
  favorite_count: number;
  is_featured: number;
}

// ============================================================
// 重试包装器
// ============================================================
async function withRetry<T>(fn: () => Promise<T>, retries = config.maxRetries): Promise<T> {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === retries - 1) throw error;
      console.log(`  ⚠️  重试 ${i + 1}/${retries}...`);
      await sleep(config.retryDelay);
    }
  }
  throw new Error('unreachable');
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ============================================================
// GeoNames 搜索 - 获取坐标和地理信息
// ============================================================
async function searchGeoNames(keyword: string): Promise<{ lat: number; lng: number; countryName: string; adminName?: string } | null> {
  const url = `http://api.geonames.org/searchJSON?q=${encodeURIComponent(keyword)}&maxRows=1&username=${config.geonamesUsername}&lang=zh`;
  
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`GeoNames API error: ${resp.status}`);
  
  const data = await resp.json() as any;
  if (!data.geonames || data.geonames.length === 0) {
    console.log(`  ⚠️  GeoNames 未找到结果: ${keyword}`);
    return null;
  }
  
  const result = data.geonames[0];
  return {
    lat: parseFloat(result.lat),
    lng: parseFloat(result.lng),
    countryName: result.countryName || '',
    adminName: result.adminName1 || undefined,
  };
}

// ============================================================
// Wikipedia 摘要 - 获取城市描述
// ============================================================
async function getWikipediaSummary(cityEn: string): Promise<{ extract: string; thumbnail?: string } | null> {
  // 先尝试中文
  const zhUrl = `https://zh.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cityEn)}`;
  let resp = await fetchWithTimeout(zhUrl, 5000);
  
  if (resp && resp.ok) {
    const data = await resp.json() as any;
    if (data.extract && data.extract.length > 20) {
      return {
        extract: data.extract,
        thumbnail: data.thumbnail?.source,
      };
    }
  }
  
  // 回退到英文
  const enUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cityEn)}`;
  resp = await fetchWithTimeout(enUrl, 5000);
  if (!resp || !resp.ok) return null;
  
  const data = await resp.json() as any;
  if (!data.extract || data.extract.length < 20) return null;
  
  return {
    extract: data.extract,
    thumbnail: data.thumbnail?.source,
  };
}

async function fetchWithTimeout(url: string, timeoutMs: number): Promise<Response | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const resp = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    return resp;
  } catch {
    return null;
  }
}

// ============================================================
// Unsplash 搜索 - 获取城市图片
// ============================================================
async function searchUnsplash(keyword: string, perPage = 5): Promise<string[]> {
  const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(keyword)}&per_page=${perPage}&orientation=landscape`;
  
  const resp = await fetch(url, {
    headers: {
      'Authorization': `Client-ID ${config.unsplashAccessKey}`,
    },
  });
  
  if (!resp.ok) {
    console.log(`  ⚠️  Unsplash API error: ${resp.status}`);
    return [];
  }
  
  const data = await resp.json() as any;
  if (!data.results || data.results.length === 0) return [];
  
  return data.results.map((r: any) => r.urls.regular);
}

// ============================================================
// AI 生成推荐理由和标签（基于城市名称和国家）
// ============================================================
function generateReasonAndTags(city: typeof seedCities[0], description: string): { tags: string[]; reason: { summary: string; highlights: string[] } } {
  const country = city.country;
  const name = city.name;
  
  // 基于国家生成标签
  const tagMap: Record<string, string[]> = {
    '中国': ['秘境', '文化', '自然', '小众'],
    '老挝': ['小众', '文化', '佛教', '东南亚'],
    '越南': ['古镇', '文化', '东南亚', '美食'],
    '泰国': ['文化', '佛教', '东南亚', '美食'],
    '缅甸': ['佛教', '历史', '小众', '摄影'],
    '印度尼西亚': ['海岛', '自然', '东南亚', '潜水'],
    '马来西亚': ['潜水', '自然', '东南亚', '海岛'],
    '法国': ['小镇', '文化', '欧洲', '美食'],
    '奥地利': ['小镇', '湖泊', '欧洲', '摄影'],
    '意大利': ['海岸', '小镇', '欧洲', '美食'],
    '葡萄牙': ['城堡', '小镇', '欧洲', '浪漫'],
    '德国': ['古镇', '中世纪', '欧洲', '文化'],
    '摩洛哥': ['小镇', '摄影', '非洲', '文化'],
    '坦桑尼亚': ['海岛', '潜水', '非洲', '自然'],
    '南非': ['自然', '城市', '非洲', '葡萄酒'],
    '埃及': ['历史', '文化', '非洲', '古迹'],
    '秘鲁': ['历史', '文化', '南美', '印加'],
    '哥伦比亚': ['历史', '海岸', '南美', '文化'],
    '玻利维亚': ['自然', '摄影', '南美', '奇观'],
    '新西兰': ['自然', '冒险', '大洋洲', '湖泊'],
    '法属波利尼西亚': ['海岛', '度假', '大洋洲', '奢华'],
    '斐济': ['海岛', '潜水', '大洋洲', '度假'],
    '挪威': ['自然', '峡湾', '欧洲', '北欧'],
    '阿根廷': ['极地', '探险', '南美', '自然'],
    '柬埔寨': ['历史', '文化', '东南亚', '佛教'],
    '尼泊尔': ['徒步', '自然', '南亚', '佛教'],
    '格鲁吉亚': ['历史', '文化', '欧洲', '葡萄酒'],
    '塞尔维亚': ['历史', '文化', '欧洲', '小众'],
    '土耳其': ['历史', '文化', '中东', '美食'],
    '希腊': ['海岛', '历史', '欧洲', '浪漫'],
    '西班牙': ['历史', '文化', '欧洲', '美食'],
    '智利': ['自然', '探险', '南美', '沙漠'],
    '墨西哥': ['历史', '文化', '北美洲', '美食'],
  };
  
  const tags = tagMap[country] || ['小众', '文化', '自然'];
  
  // 从描述中提取亮点（简单截取前 100 字作为 summary）
  const summary = description.length > 50 ? description.substring(0, 50) + '...' : description;
  
  return {
    tags,
    reason: {
      summary: summary || `探索${name}的独特魅力`,
      highlights: [`${name}必去景点`, '当地特色美食', '文化体验'],
    },
  };
}

// ============================================================
// 最佳旅行时间（基于国家估算）
// ============================================================
function getBestTime(country: string): { months: number[]; reason: string } {
  const bestTimeMap: Record<string, { months: number[]; reason: string }> = {
    '老挝': { months: [11, 12, 1, 2], reason: '凉季，气温舒适，雨水少' },
    '越南': { months: [2, 3, 4, 5], reason: '旱季，气温适中，适合旅行' },
    '泰国': { months: [11, 12, 1, 2], reason: '凉季，气温 20-30 度，最舒适' },
    '缅甸': { months: [11, 12, 1, 2], reason: '凉季，气温适宜，能见度高' },
    '印度尼西亚': { months: [5, 6, 7, 8, 9], reason: '旱季，适合潜水和户外活动' },
    '马来西亚': { months: [3, 4, 5, 6, 7, 8], reason: '旱季，海水清澈，适合潜水' },
    '法国': { months: [6, 7, 8, 9], reason: '夏季气候宜人，日照时间长' },
    '奥地利': { months: [5, 6, 7, 8, 9], reason: '夏季湖水湛蓝，天气晴朗' },
    '意大利': { months: [5, 6, 9, 10], reason: '避开暑期人流，天气依然舒适' },
    '葡萄牙': { months: [4, 5, 6, 9, 10], reason: '春秋两季气温舒适，避开暑期' },
    '德国': { months: [5, 6, 7, 8, 9], reason: '夏季气候宜人' },
    '摩洛哥': { months: [3, 4, 5, 9, 10, 11], reason: '春秋两季气温舒适，避开酷暑' },
    '坦桑尼亚': { months: [6, 7, 8, 9, 12, 1], reason: '旱季，海水清澈，适合潜水' },
    '南非': { months: [11, 12, 1, 2, 3], reason: '南半球夏季，气候温暖' },
    '埃及': { months: [10, 11, 12, 1, 2], reason: '冬季气温适宜，避开酷暑' },
    '秘鲁': { months: [5, 6, 7, 8, 9], reason: '旱季，适合徒步和参观遗址' },
    '哥伦比亚': { months: [12, 1, 2, 3], reason: '旱季，阳光充足' },
    '玻利维亚': { months: [5, 6, 7, 8, 9], reason: '旱季，天气晴朗，适合旅行' },
    '新西兰': { months: [12, 1, 2, 3], reason: '南半球夏季，户外活动最佳季节' },
    '法属波利尼西亚': { months: [5, 6, 7, 8, 9, 10], reason: '旱季，海水清澈，气候舒适' },
    '斐济': { months: [5, 6, 7, 8, 9, 10], reason: '旱季，海水清澈' },
    '挪威': { months: [6, 7, 8], reason: '北欧夏季短暂但最美，气温舒适' },
    '阿根廷': { months: [11, 12, 1, 2, 3], reason: '南半球夏季，气候温暖' },
    '柬埔寨': { months: [11, 12, 1, 2], reason: '凉季，气温舒适，雨水少' },
    '尼泊尔': { months: [3, 4, 5, 10, 11], reason: '春秋两季，避开雨季和严寒' },
    '格鲁吉亚': { months: [5, 6, 7, 8, 9], reason: '夏季气候宜人，适合户外' },
    '塞尔维亚': { months: [5, 6, 7, 8, 9], reason: '夏季温暖，适合城市探索' },
    '土耳其': { months: [4, 5, 6, 9, 10], reason: '春秋两季气温舒适' },
    '希腊': { months: [5, 6, 9, 10], reason: '避开暑期人流，天气依然舒适' },
    '西班牙': { months: [4, 5, 6, 9, 10], reason: '春秋两季气温舒适' },
    '智利': { months: [11, 12, 1, 2, 3], reason: '南半球夏季，气候温暖' },
    '墨西哥': { months: [11, 12, 1, 2, 3], reason: '旱季，气温舒适' },
  };
  
  return bestTimeMap[country] || { months: [3, 4, 5, 9, 10], reason: '春秋两季气候适宜' };
}

// ============================================================
// 单城市采集
// ============================================================
async function collectCity(city: typeof seedCities[0]): Promise<CityData | null> {
  console.log(`\n📍 采集: ${city.name} (${city.name_en})`);
  
  try {
    // 1. 使用硬编码坐标（不再依赖 GeoNames）
    console.log('  🌍 坐标: ', city.lat, city.lng);
    
    // 2. Wikipedia 获取描述（国内不通，直接跳过）
    console.log('  📖 描述...');
    const description = `${city.name}是${city.country}${city.province ? city.province + '的' : ''}一座城市，值得探索其独特魅力。`;
    
    // 3. Unsplash 获取图片
    console.log('  📷 Unsplash...');
    const images = await withRetry(() => searchUnsplash(city.search_keyword));
    
    // 4. 生成标签和推荐理由
    const { tags, reason } = generateReasonAndTags(city, description);
    
    // 5. 获取最佳时间和签证信息
    const best_time = getBestTime(city.country);
    const budget_level = countryBudgetLevel[city.country] || 'medium';
    const safety_level = countrySafetyLevel[city.country] || 'moderate';
    const visa_info = countryVisaInfo[city.country] || { type: '签证', difficulty: '中等', notes: '请查询最新签证政策' };
    
    // 6. 生成 ID
    const countryCode = city.country.substring(0, 2).toLowerCase();
    const randomNum = Math.floor(Math.random() * 900 + 100);
    const id = `city_${countryCode}_${randomNum}`;
    
    const cityData: CityData = {
      id,
      name: city.name,
      name_en: city.name_en,
      country: city.country,
      province: city.province || '',
      latitude: city.lat,
      longitude: city.lng,
      description,
      tags,
      reason,
      best_time,
      budget_level,
      safety_level,
      visa_info,
      cover_image: images[0] || '',
      gallery: images.slice(0, 4),
      view_count: 0,
      favorite_count: 0,
      is_featured: Math.random() > 0.5 ? 1 : 0,
    };
    
    console.log(`  ✅ 完成 - ${description.substring(0, 30)}...`);
    return cityData;
  } catch (error) {
    console.log(`  ❌ 采集失败: ${error}`);
    return null;
  }
}

// ============================================================
// 生成 SQL
// ============================================================
function generateSQL(cities: CityData[]): string {
  const lines = cities.map(city => {
    const values = [
      `'${city.id}'`,
      `'${city.name.replace(/'/g, "''")}'`,
      `'${city.name_en.replace(/'/g, "''")}'`,
      `'${city.country.replace(/'/g, "''")}'`,
      city.province ? `'${city.province.replace(/'/g, "''")}'` : 'NULL',
      city.latitude.toString(),
      city.longitude.toString(),
      'NULL',  // timezone
      `'${city.description.replace(/'/g, "''")}'`,
      `'${JSON.stringify(city.best_time).replace(/'/g, "''")}'`,
      `'${JSON.stringify(city.tags).replace(/'/g, "''")}'`,
      city.cover_image ? `'${city.cover_image}'` : 'NULL',
      city.gallery.length > 0 ? `'${JSON.stringify(city.gallery).replace(/'/g, "''")}'` : 'NULL',
      Math.round(city.heatLevel).toString(),  // heat_score
      city.view_count.toString(),
      city.favorite_count.toString(),
      city.is_featured.toString(),
      `strftime('%s', 'now') * 1000`,
      `strftime('%s', 'now') * 1000`,
    ];
    
    return `INSERT OR IGNORE INTO cities (id, name_cn, name_en, country, province, latitude, longitude, timezone, description, best_season, tags, image_url, image_gallery, heat_score, view_count, favorite_count, is_featured, created_at, updated_at) VALUES\n(${values.join(', ')});`;
  });
  
  return lines.join('\n\n');
}

// ============================================================
// 主函数
// ============================================================
async function main() {
  console.log('🚀 Cold Travel 数据采集开始');
  console.log(`📋 总城市数: ${seedCities.length} 个`);
  console.log(`⚙️  批次大小: ${config.batchSize}`);
  console.log(`⏱️  请求间隔: ${config.delayBetweenRequests}ms`);
  
  // 先测试 Unsplash 连接
  console.log('\n🔍 测试 Unsplash 连接...');
  try {
    const testUrl = `https://api.unsplash.com/search/photos?query=test&per_page=1`;
    const testResp = await fetch(testUrl, {
      headers: { 'Authorization': `Client-ID ${config.unsplashAccessKey}` },
    });
    if (testResp.ok) {
      console.log('✅ Unsplash 连接成功');
    } else {
      console.log(`❌ Unsplash 连接失败: ${testResp.status}`);
      return;
    }
  } catch (e) {
    console.log(`❌ Unsplash 连接失败: ${e}`);
    return;
  }
  
  // 测试模式：只采集前 3 个
  const testMode = process.argv.includes('--test');
  
  // 加载已有结果（避免重复采集）
  const fs = await import('fs');
  const path = await import('path');
  const jsonPath = path.join(__dirname, config.outputFile.replace('.sql', '.json'));
  let results: CityData[] = [];
  if (fs.existsSync(jsonPath)) {
    try {
      results = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
      console.log(`📂 已有 ${results.length} 个城市数据，将追加新数据`);
    } catch {
      results = [];
    }
  }
  
  // 过滤掉已采集的城市
  const existingNames = new Set(results.map(r => r.name_en));
  const citiesToProcess = seedCities.filter(c => !existingNames.has(c.name_en));
  
  if (testMode) {
    console.log('🧪 测试模式：只处理前 3 个新城市');
    citiesToProcess.splice(3);
  }
  if (citiesToProcess.length === 0) {
    console.log('✅ 所有城市已采集完毕，无需重复');
    const sql = generateSQL(results);
    const outputPath = path.join(__dirname, config.outputFile);
    fs.writeFileSync(outputPath, sql, 'utf-8');
    console.log(`💾 SQL 已更新: ${outputPath}`);
    return;
  }
  
  console.log(`📋 待采集: ${citiesToProcess.length} 个城市`);
  
  const errors: string[] = [];
  
  // 分批采集
  for (let i = 0; i < citiesToProcess.length; i += config.batchSize) {
    const batch = citiesToProcess.slice(i, i + config.batchSize);
    console.log(`\n📦 批次 ${Math.floor(i / config.batchSize) + 1}/${Math.ceil(citiesToProcess.length / config.batchSize)}`);
    
    for (const city of batch) {
      const data = await collectCity(city);
      if (data) {
        results.push(data);
      } else {
        errors.push(city.name);
      }
      // 请求间隔
      await sleep(config.delayBetweenRequests);
    }
  }
  
  // 输出结果
  console.log(`\n\n📊 采集完成!`);
  console.log(`✅ 成功: ${results.length} 个城市`);
  console.log(`❌ 失败: ${errors.length} 个城市`);
  if (errors.length > 0) {
    console.log(`失败城市: ${errors.join(', ')}`);
  }
  
  if (results.length === 0) {
    console.log('\n⚠️  没有采集到任何数据，请检查 API Key 和网络连接');
    return;
  }
  
  // 生成 SQL 文件
  const sql = generateSQL(results);
  const outputPath = path.join(__dirname, config.outputFile);
  fs.writeFileSync(outputPath, sql, 'utf-8');
  console.log(`\n💾 SQL 已保存到: ${outputPath}`);
  
  // 也生成 JSON 文件（方便调试）
  fs.writeFileSync(jsonPath, JSON.stringify(results, null, 2), 'utf-8');
  console.log(`💾 JSON 已保存到: ${jsonPath}`);
}

main().catch(console.error);
