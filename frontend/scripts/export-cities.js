#!/usr/bin/env node
/**
 * 携程酒店价格爬虫 - 城市列表导出
 * 
 * 用法: node scripts/export-cities.js
 * 
 * 从 D1 数据库导出所有城市到 JSON 文件，供爬虫使用
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const DB_NAME = 'cold-travel-db';
const OUTPUT_FILE = path.join(__dirname, '..', 'cities_to_crawl.json');

console.log('📦 正在从 D1 数据库导出城市列表...\n');

try {
  // 导出所有城市
  const result = execSync(
    `npx wrangler d1 execute ${DB_NAME} --remote --command "SELECT id, name_cn, name_en, country, province FROM cities ORDER BY country, name_cn;" --json`,
    { encoding: 'utf8', cwd: path.join(__dirname, '..') }
  );
  
  // 解析 JSON（wrangler 输出格式）
  const data = JSON.parse(result);
  const cities = data[0]?.results || [];
  
  console.log(`✅ 共导出 ${cities.length} 个城市`);
  
  // 统计国家分布
  const countryCount = {};
  cities.forEach(c => {
    countryCount[c.country] = (countryCount[c.country] || 0) + 1;
  });
  
  console.log('\n📊 国家分布（Top 10）:');
  Object.entries(countryCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .forEach(([country, count]) => {
      console.log(`  ${country}: ${count}`);
    });
  
  // 保存到文件
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(cities, null, 2), 'utf8');
  console.log(`\n💾 已保存到: ${OUTPUT_FILE}`);
  
  // 检查已有价格数据的城市
  console.log('\n🔍 检查已有价格数据的城市...');
  const priceResult = execSync(
    `npx wrangler d1 execute ${DB_NAME} --remote --command "SELECT city_id, holiday_name FROM price_cache WHERE holiday_name='五一';" --json`,
    { encoding: 'utf8', cwd: path.join(__dirname, '..') }
  );
  
  const priceData = JSON.parse(priceResult);
  const existingPrices = priceData[0]?.results || [];
  const existingCityIds = new Set(existingPrices.map(p => p.city_id));
  
  // 标记已有价格的城市
  const citiesWithPrices = cities.filter(c => existingCityIds.has(c.id));
  const citiesWithoutPrices = cities.filter(c => !existingCityIds.has(c.id));
  
  console.log(`  已有价格数据: ${citiesWithPrices.length} 个城市`);
  console.log(`  需要爬取: ${citiesWithoutPrices.length} 个城市`);
  
  // 导出待爬取的城市列表
  const toCrawl = citiesWithoutPrices.map(c => ({
    id: c.id,
    name_cn: c.name_cn,
    name_en: c.name_en,
    country: c.country,
    province: c.province,
    crawled: false,
    error: null,
    priceData: null,
  }));
  
  const crawlFile = path.join(__dirname, '..', 'crawl-progress.json');
  fs.writeFileSync(crawlFile, JSON.stringify({
    totalCities: cities.length,
    toCrawl: toCrawl.length,
    alreadyHave: citiesWithPrices.length,
    targetDate: '2026-05-01',
    holiday: '五一',
    startedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    cities: toCrawl,
  }, null, 2), 'utf8');
  
  console.log(`\n💾 爬取进度文件已保存: ${crawlFile}`);
  console.log(`\n🚀 下一步: node scripts/ctrip-crawler.js`);
  
} catch (err) {
  console.error('❌ 导出失败:', err.message);
  process.exit(1);
}
