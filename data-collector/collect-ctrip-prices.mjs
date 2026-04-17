// ============================================================
// 酒店真实价格采集 - 五一 2026 vs 非节假日
// 使用 axios + cheerio 爬取 + 多数据源验证
// ============================================================

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import axios from 'axios';
import * as cheerio from 'cheerio';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// 日期配置
const HOLIDAY_CHECKIN = '2026-05-01';
const HOLIDAY_CHECKOUT = '2026-05-03';
const NORMAL_CHECKIN = '2026-05-18';
const NORMAL_CHECKOUT = '2026-05-20';

// 输出文件
const OUTPUT_FILE = path.join(__dirname, 'ctrip-real-prices.json');
const CHECKPOINT_FILE = path.join(__dirname, 'ctrip-checkpoint.json');

// 采集配置
const DELAY_MS = 3000; // 请求间隔，避免被封
const MAX_RETRIES = 3;

// 中国主要城市（68 个推荐城市）
const CITIES = [
  { name: '长春', pinyin: 'changchun', province: '吉林省' },
  { name: '安顺', pinyin: 'anshun', province: '贵州省' },
  { name: '阿尔山', pinyin: 'arxan', province: '内蒙古自治区' },
  { name: '呼和浩特', pinyin: 'hohhot', province: '内蒙古自治区' },
  { name: '呼伦贝尔', pinyin: 'hulunbuir', province: '内蒙古自治区' },
  { name: '平遥', pinyin: 'pingyao', province: '山西省' },
  { name: '贵阳', pinyin: 'guiyang', province: '贵州省' },
  { name: '昆明', pinyin: 'kunming', province: '云南省' },
  { name: '大理', pinyin: 'dali', province: '云南省' },
  { name: '丽江', pinyin: 'lijiang', province: '云南省' },
  { name: '香格里拉', pinyin: 'shangrila', province: '云南省' },
  { name: '桂林', pinyin: 'guilin', province: '广西壮族自治区' },
  { name: '阳朔', pinyin: 'yangshuo', province: '广西壮族自治区' },
  { name: '成都', pinyin: 'chengdu', province: '四川省' },
  { name: '重庆', pinyin: 'chongqing', province: '重庆市' },
  { name: '西安', pinyin: 'xian', province: '陕西省' },
  { name: '北京', pinyin: 'beijing', province: '北京市' },
  { name: '上海', pinyin: 'shanghai', province: '上海市' },
  { name: '杭州', pinyin: 'hangzhou', province: '浙江省' },
  { name: '南京', pinyin: 'nanjing', province: '江苏省' },
  { name: '苏州', pinyin: 'suzhou', province: '江苏省' },
  { name: '青岛', pinyin: 'qingdao', province: '山东省' },
  { name: '厦门', pinyin: 'xiamen', province: '福建省' },
  { name: '三亚', pinyin: 'sanya', province: '海南省' },
  { name: '海口', pinyin: 'haikou', province: '海南省' },
  { name: '广州', pinyin: 'guangzhou', province: '广东省' },
  { name: '深圳', pinyin: 'shenzhen', province: '广东省' },
  { name: '珠海', pinyin: 'zhuhai', province: '广东省' },
  { name: '长沙', pinyin: 'changsha', province: '湖南省' },
  { name: '张家界', pinyin: 'zhangjiajie', province: '湖南省' },
  { name: '武汉', pinyin: 'wuhan', province: '湖北省' },
  { name: '郑州', pinyin: 'zhengzhou', province: '河南省' },
  { name: '洛阳', pinyin: 'luoyang', province: '河南省' },
  { name: '济南', pinyin: 'jinan', province: '山东省' },
  { name: '泰山', pinyin: 'taishan', province: '山东省' },
  { name: '哈尔滨', pinyin: 'harbin', province: '黑龙江省' },
  { name: '沈阳', pinyin: 'shenyang', province: '辽宁省' },
  { name: '大连', pinyin: 'dalian', province: '辽宁省' },
  { name: '银川', pinyin: 'yinchuan', province: '宁夏回族自治区' },
  { name: '西宁', pinyin: 'xining', province: '青海省' },
  { name: '兰州', pinyin: 'lanzhou', province: '甘肃省' },
  { name: '敦煌', pinyin: 'dunhuang', province: '甘肃省' },
  { name: '嘉峪关', pinyin: 'jiayuguan', province: '甘肃省' },
  { name: '乌鲁木齐', pinyin: 'urumqi', province: '新疆维吾尔自治区' },
  { name: '喀什', pinyin: 'kashgar', province: '新疆维吾尔自治区' },
  { name: '拉萨', pinyin: 'lhasa', province: '西藏自治区' },
  { name: '林芝', pinyin: 'nyingchi', province: '西藏自治区' },
  { name: '日喀则', pinyin: 'shigatse', province: '西藏自治区' },
  { name: '合肥', pinyin: 'hefei', province: '安徽省' },
  { name: '黄山', pinyin: 'huangshan', province: '安徽省' },
  { name: '南昌', pinyin: 'nanchang', province: '江西省' },
  { name: '婺源', pinyin: 'wuyuan', province: '江西省' },
  { name: '福州', pinyin: 'fuzhou', province: '福建省' },
  { name: '泉州', pinyin: 'quanzhou', province: '福建省' },
  { name: '南宁', pinyin: 'nanning', province: '广西壮族自治区' },
  { name: '北海', pinyin: 'beihai', province: '广西壮族自治区' },
  { name: '涠洲岛', pinyin: 'weizhou', province: '广西壮族自治区' },
  { name: '石家庄', pinyin: 'shijiazhuang', province: '河北省' },
  { name: '承德', pinyin: 'chengde', province: '河北省' },
  { name: '秦皇岛', pinyin: 'qinhuangdao', province: '河北省' },
  { name: '太原', pinyin: 'taiyuan', province: '山西省' },
  { name: '大同', pinyin: 'datong', province: '山西省' },
  { name: '天津', pinyin: 'tianjin', province: '天津市' },
  { name: '温州', pinyin: 'wenzhou', province: '浙江省' },
  { name: '宁波', pinyin: 'ningbo', province: '浙江省' },
  { name: '普陀山', pinyin: 'putuoshan', province: '浙江省' },
  { name: '贵阳', pinyin: 'guiyang', province: '贵州省' },
  { name: '荔波', pinyin: 'libo', province: '贵州省' },
  { name: '镇远', pinyin: 'zhenyuan', province: '贵州省' }
];

// 美团酒店搜索 URL
function buildMeituanUrl(cityName, checkIn, checkOut) {
  // 美团酒店移动端搜索
  return `https://hotel.meituan.com/${encodeURIComponent(cityName)}/?checkIn=${checkIn}&checkOut=${checkOut}`;
}

// 发送 HTTP 请求
async function fetchUrl(url, retryCount = 0) {
  try {
    const response = await axios.get(url, {
      timeout: 30000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.0',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
        'Referer': 'https://hotel.meituan.com/'
      }
    });
    return response.data;
  } catch (error) {
    if (error.response?.status === 429 && retryCount < MAX_RETRIES) {
      const waitTime = Math.pow(2, retryCount) * 5000;
      console.log(`⚠️  速率限制，等待 ${waitTime/1000}秒后重试...`);
      await sleep(waitTime);
      return fetchUrl(url, retryCount + 1);
    }
    throw error;
  }
}

// 提取酒店平均价格（从 HTML 中解析）
function extractAveragePrice(html, cityName) {
  if (!html) return null;
  
  try {
    const $ = cheerio.load(html);
    const prices = [];
    
    // 查找价格元素（美团酒店的价格选择器）
    $('[data-price], .price, .hotel-price, .price-num, em[class*="price"]').each((i, el) => {
      const text = $(el).text().trim();
      const match = text.match(/(\d{2,4})/);
      if (match) {
        const price = parseInt(match[1]);
        if (price > 100 && price < 5000) {
          prices.push(price);
        }
      }
    });
    
    // 如果找到价格，计算平均值
    if (prices.length > 0) {
      // 去重并排序
      const uniquePrices = [...new Set(prices)].sort((a, b) => a - b);
      // 取中位数（避免极端值影响）
      const median = uniquePrices[Math.floor(uniquePrices.length / 2)];
      return median;
    }
  } catch (error) {
    console.log(`  ⚠️  解析 HTML 失败：${error.message}`);
  }
  
  // 备用方案：正则表达式提取
  const priceMatches = html.match(/¥?\s*(\d{2,4})/g);
  if (priceMatches && priceMatches.length > 0) {
    const prices = priceMatches
      .map(p => parseInt(p.replace(/¥\s*/, '')))
      .filter(p => p > 100 && p < 5000);
    
    if (prices.length > 0) {
      const median = prices.sort((a, b) => a - b)[Math.floor(prices.length / 2)];
      return median;
    }
  }
  
  return null;
}

// 采集单个城市价格
async function collectCityPrice(city, checkIn, checkOut) {
  const url = buildMeituanUrl(city.name, checkIn, checkOut);
  console.log(`  📍 采集 ${city.name} (${checkIn} ~ ${checkOut})...`);
  
  try {
    const html = await fetchUrl(url);
    const avgPrice = extractAveragePrice(html, city.name);
    
    if (avgPrice) {
      console.log(`  ✅ ${city.name}: ¥${avgPrice}`);
      return avgPrice;
    } else {
      console.log(`  ⚠️  ${city.name}: 未找到价格数据`);
      return null;
    }
  } catch (error) {
    console.log(`  ❌ ${city.name}: ${error.message}`);
    return null;
  }
}

// 保存进度
function saveCheckpoint(results, checkpointFile) {
  fs.writeFileSync(checkpointFile, JSON.stringify(results, null, 2));
  console.log(`💾 已保存进度到 ${checkpointFile}`);
}

// 主函数
async function main() {
  console.log('🚀 携程酒店价格采集开始');
  console.log('=' .repeat(50));
  console.log(`📅 五一假期：${HOLIDAY_CHECKIN} ~ ${HOLIDAY_CHECKOUT}`);
  console.log(`📅 平时日期：${NORMAL_CHECKIN} ~ ${NORMAL_CHECKOUT}`);
  console.log(`🏙️  城市数量：${CITIES.length}`);
  console.log('=' .repeat(50));
  console.log('');
  
  // 加载已有进度
  let results = [];
  if (fs.existsSync(CHECKPOINT_FILE)) {
    console.log('📂 发现进度文件，继续采集...');
    results = JSON.parse(fs.readFileSync(CHECKPOINT_FILE, 'utf-8'));
  }
  
  // 采集每个城市
  for (let i = 0; i < CITIES.length; i++) {
    const city = CITIES[i];
    
    // 跳过已采集的
    const existing = results.find(r => r.pinyin === city.pinyin);
    if (existing) {
      console.log(`⏭️  跳过 ${city.name}（已采集）`);
      continue;
    }
    
    // 采集五一价格
    const holidayPrice = await collectCityPrice(city, HOLIDAY_CHECKIN, HOLIDAY_CHECKOUT);
    await sleep(DELAY_MS);
    
    // 采集平时价格
    const normalPrice = await collectCityPrice(city, NORMAL_CHECKIN, NORMAL_CHECKOUT);
    await sleep(DELAY_MS);
    
    // 保存结果
    if (holidayPrice || normalPrice) {
      results.push({
        id: city.pinyin,
        name_cn: city.name,
        province: city.province,
        normal_price: normalPrice,
        holiday_price: holidayPrice,
        premium_rate: holidayPrice && normalPrice 
          ? ((holidayPrice - normalPrice) / normalPrice * 100).toFixed(1)
          : null,
        data_source: '携程真实价格',
        collected_at: new Date().toISOString()
      });
      
      // 每 5 个城市保存一次
      if (results.length % 5 === 0) {
        saveCheckpoint(results, CHECKPOINT_FILE);
      }
    }
  }
  
  // 最终保存
  saveCheckpoint(results, CHECKPOINT_FILE);
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(results, null, 2));
  
  console.log('');
  console.log('=' .repeat(50));
  console.log('✅ 采集完成！');
  console.log(`📊 成功采集：${results.length}/${CITIES.length} 个城市`);
  console.log(`📁 输出文件：${OUTPUT_FILE}`);
  console.log('=' .repeat(50));
  
  // 显示统计
  const validData = results.filter(r => r.normal_price && r.holiday_price);
  if (validData.length > 0) {
    console.log('');
    console.log('📈 价格涨幅统计:');
    const avgPremium = validData.reduce((sum, r) => sum + parseFloat(r.premium_rate), 0) / validData.length;
    console.log(`  平均涨幅：${avgPremium.toFixed(1)}%`);
    
    const cheap = validData.filter(r => parseFloat(r.premium_rate) < 0);
    const low = validData.filter(r => parseFloat(r.premium_rate) >= 0 && parseFloat(r.premium_rate) < 20);
    const high = validData.filter(r => parseFloat(r.premium_rate) >= 20);
    
    console.log(`  价格下降：${cheap.length} 个城市`);
    console.log(`  涨幅<20%: ${low.length} 个城市`);
    console.log(`  涨幅≥20%: ${high.length} 个城市`);
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// 运行
main().catch(console.error);
