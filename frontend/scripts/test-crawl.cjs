#!/usr/bin/env node
/**
 * 快速测试几个城市
 */
const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const CONFIG = {
  timeout: 30000,
  checkin: '2026-05-01',
  checkout: '2026-05-02',
};

// 携程城市 ID
const CTRIP_CITY_IDS = {
  '北京': 'beijing1',
  '上海': 'shanghai2',
  '成都': 'chengdu28',
  '西安': 'xian10',
  '杭州': 'hangzhou17',
  '重庆': 'chongqing4',
  '南京': 'nanjing12',
  '广州': 'guangzhou32',
  '深圳': 'shenzhen30',
  '苏州': 'suzhou14',
  '腾冲': 'tengchong48',
  '雨崩': null,
  '肇兴': null,
  '镇远': null,
  '荔波': null,
  '凤凰': 'fenghuang51',
  '芙蓉镇': null,
  '阳朔': 'yangshuo50',
  '涠洲岛': null,
  '东山岛': null,
  '拉萨': 'lasa41',
  '林芝': null,
  '香格里拉': 'xianggelila53',
  '丽江': 'lijiang18',
  '大理': 'dali19',
  '喀什': 'kashgar52',
  '伊犁': null,
  '乌鲁木齐': 'wulumuqi38',
  '敦煌': 'dunhuang47',
  '张掖': null,
  '西宁': 'xining40',
  '桂林': 'guilin20',
  '贵阳': 'guiyang22',
  '黔东南': null,
  '张家界': 'zhangjiajie46',
  '厦门': 'xiamen25',
  '泉州': null,
  '武夷山': 'wuyishan49',
  '黄山': 'huangshan45',
  '宏村': 'hongcun56',
};

// 测试城市列表 - 不同类型的代表
const testCities = [
  { name: '北京', pinyin: 'beijing1', type: '一线城市' },
  { name: '丽江', pinyin: 'lijiang18', type: '热门旅游城市' },
  { name: '腾冲', pinyin: 'tengchong48', type: '冷门旅游城市' },
  { name: '雨崩', pinyin: null, type: '极冷门/村镇' },
  { name: '肇兴', pinyin: null, type: '极冷门/村镇' },
];

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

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
    if (err.name === 'TimeoutError') throw new Error('Timeout');
    throw err;
  }
}

function extractPrices(html, cityName) {
  const prices = [];
  
  // 方法 1: 匹配 ¥XXX
  const priceRegex = /¥\s*([\d,]+)/g;
  let match;
  while ((match = priceRegex.exec(html)) !== null) {
    const price = parseInt(match[1].replace(/,/g, ''), 10);
    if (price >= 50 && price <= 50000) prices.push(price);
  }
  
  // 方法 2: 匹配 JSON price 字段
  const jsonPriceRegex = /"price":\s*(\d+)/g;
  while ((match = jsonPriceRegex.exec(html)) !== null) {
    const price = parseInt(match[1], 10);
    if (price >= 50 && price <= 50000 && !prices.includes(price)) prices.push(price);
  }
  
  if (prices.length === 0) return null;
  
  const unique = [...new Set(prices)].sort((a, b) => a - b);
  const trimCount = Math.max(1, Math.floor(unique.length * 0.05));
  const trimmed = unique.slice(trimCount, unique.length - trimCount);
  
  if (trimmed.length === 0) {
    return {
      min: unique[0], max: unique[unique.length - 1],
      median: unique[Math.floor(unique.length / 2)], count: unique.length,
    };
  }
  
  return {
    min: trimmed[0], max: trimmed[trimmed.length - 1],
    median: trimmed[Math.floor(trimmed.length / 2)],
    avg: Math.round(trimmed.reduce((a, b) => a + b, 0) / trimmed.length),
    count: unique.length,
  };
}

async function scrapeCity(city) {
  const { name, pinyin } = city;
  const urls = [];
  
  if (pinyin) {
    urls.push(`https://hotels.ctrip.com/hotel/${pinyin}`);
  }
  urls.push(`https://hotels.ctrip.com/hotel/list?city=${name}`);
  
  for (const url of urls) {
    try {
      const { statusCode, data } = await fetchPage(url);
      if (statusCode === 200 && data && data.length > 1000) {
        const priceData = extractPrices(data, name);
        if (priceData) {
          return { success: true, cityName: name, price: priceData, url };
        }
      }
    } catch (err) {
      console.log(`  ⚠️ 请求失败: ${err.message}`);
    }
  }
  
  return { success: false, cityName: name, error: 'No valid prices found' };
}

async function main() {
  console.log('🧪 测试爬取 5 个城市\n');
  console.log('='.repeat(60));
  
  for (let i = 0; i < testCities.length; i++) {
    const city = testCities[i];
    console.log(`\n[${i + 1}/${testCities.length}] ${city.type} - ${city.name}`);
    console.log('-'.repeat(40));
    
    try {
      const result = await scrapeCity(city);
      
      if (result.success) {
        console.log(`  ✅ 成功!`);
        console.log(`  最低: ¥${result.price.min}`);
        console.log(`  中位: ¥${result.price.median}`);
        console.log(`  最高: ¥${result.price.max}`);
        console.log(`  平均: ¥${result.price.avg}`);
        console.log(`  价格数: ${result.price.count}`);
      } else {
        console.log(`  ❌ 失败: ${result.error}`);
        console.log(`  ⛔ 终止测试！`);
        process.exit(1);
      }
    } catch (err) {
      console.log(`  ❌ 异常: ${err.message}`);
      console.log(`  ⛔ 终止测试！`);
      process.exit(1);
    }
    
    // 延迟 5 秒
    if (i < testCities.length - 1) {
      console.log('  ⏳ 等待 5s...');
      await sleep(5000);
    }
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('✅ 所有测试城市都成功了！可以开始全量爬取。');
}

main().catch(err => {
  console.error('Fatal:', err);
  process.exit(1);
});
