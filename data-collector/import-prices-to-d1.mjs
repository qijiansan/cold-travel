#!/usr/bin/env node
/**
 * 导入价格数据到 D1 数据库
 * 数据源：
 * 1. real-prices-day1-china.json (Booking API - 39 个城市)
 * 2. hotel_prices_ctrip.json (携程 - 10 个城市)
 */

import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = join(__dirname, '..');

// 读取价格数据文件
const bookingDataPath = join(__dirname, 'real-prices-day1-china.json');
const ctripDataPath = join(__dirname, 'hotel_prices_ctrip.json');

console.log('📊 开始导入价格数据到 D1 数据库...\n');

// 读取 Booking 数据
let bookingData;
try {
  bookingData = JSON.parse(readFileSync(bookingDataPath, 'utf-8'));
  console.log(`✅ Booking 数据：${bookingData.cities?.length || 0} 个城市`);
} catch (err) {
  console.error(`❌ 读取 Booking 数据失败：${err.message}`);
  process.exit(1);
}

// 读取携程数据
let ctripData;
try {
  ctripData = JSON.parse(readFileSync(ctripDataPath, 'utf-8'));
  console.log(`✅ 携程数据：${ctripData.length || 0} 个城市`);
} catch (err) {
  console.error(`❌ 读取携程数据失败：${err.message}`);
  process.exit(1);
}

// 生成 UPDATE SQL 语句
const updateStatements = [];

// 处理 Booking 数据 (使用 normalPrice 作为平均价格)
if (bookingData.cities) {
  bookingData.cities.forEach(city => {
    if (city.normalPrice && city.name_cn) {
      updateStatements.push({
        name_cn: city.name_cn,
        price: city.normalPrice,
        source: 'Booking'
      });
    }
  });
}

// 处理携程数据 (使用 normal.avg 作为平均价格)
if (ctripData && Array.isArray(ctripData)) {
  ctripData.forEach(city => {
    if (city.normal?.avg && city.city) {
      updateStatements.push({
        name_cn: city.city,
        price: city.normal.avg,
        source: 'Ctrip'
      });
    }
  });
}

console.log(`\n📝 共生成 ${updateStatements.length} 条更新语句\n`);

// 执行 SQL 更新
const wranglerCmd = 'npx wrangler d1 execute cold-travel-db --remote';

let successCount = 0;
let failCount = 0;

for (const stmt of updateStatements) {
  const sql = `UPDATE cities SET avg_hotel_price = ${stmt.price}, updated_at = strftime('%s', 'now') * 1000 WHERE name_cn = '${stmt.name_cn}';`;
  
  try {
    execSync(`${wranglerCmd} --command "${sql}"`, {
      cwd: PROJECT_ROOT,
      stdio: 'pipe'
    });
    console.log(`✅ ${stmt.name_cn}: ¥${stmt.price} (${stmt.source})`);
    successCount++;
  } catch (err) {
    console.error(`❌ ${stmt.name_cn}: 更新失败`);
    failCount++;
  }
}

console.log(`\n========================================`);
console.log(`✅ 成功：${successCount} 个城市`);
console.log(`❌ 失败：${failCount} 个城市`);
console.log(`========================================\n`);

if (failCount === 0) {
  console.log('🎉 价格数据导入完成！');
} else {
  console.log('⚠️  部分城市导入失败，请检查日志');
  process.exit(1);
}
