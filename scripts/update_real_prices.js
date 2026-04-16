/**
 * 用真实 Booking 爬虫价格数据更新数据库
 * 数据源：china_prices_batch_1~6.json（191 条记录，53 个唯一城市）
 */
const fs = require('fs');
const path = require('path');

const DATA_DIR = 'E:\\project\\cold-travel\\data-collector';

// 读取所有批次价格数据
const allPrices = [];
for (let i = 1; i <= 6; i++) {
  const file = path.join(DATA_DIR, `china_prices_batch_${i}.json`);
  const data = JSON.parse(fs.readFileSync(file, 'utf-8'));
  allPrices.push(...data);
}

console.log(`共读取 ${allPrices.length} 条价格记录`);

// 按城市名建立映射
const priceMap = new Map();
for (const p of allPrices) {
  if (p.city_cn) {
    priceMap.set(p.city_cn, p);
  }
}

console.log(`去重后 ${priceMap.size} 个唯一城市`);

// 生成 UPDATE SQL
const updates = [];
for (const [cityName, priceData] of priceMap) {
  const avgHotel = priceData.normal?.avg ?? 'NULL';
  const coldScore = priceData.cold_score ?? 'NULL';

  updates.push(
    `UPDATE cities SET ` +
    `avg_hotel_price = ${avgHotel}, ` +
    `cold_score = ${coldScore}, ` +
    `updated_at = strftime('%s', 'now') * 1000 ` +
    `WHERE name_cn = '${cityName.replace(/'/g, "''")}';`
  );
}

console.log(`将更新 ${updates.length} 个城市的真实价格数据`);

// 写入 SQL 文件
const sql = `-- 用真实 Booking 爬虫价格数据更新数据库
-- 数据源：china_prices_batch_1~6.json（191 条记录）
-- 生成时间：${new Date().toISOString()}

${updates.join('\n')}
`;

const outputPath = path.join('E:\\project\\cold-travel\\scripts', 'update_real_prices.sql');
fs.writeFileSync(outputPath, sql, 'utf-8');

console.log(`\n✅ 已生成 SQL: ${outputPath}`);
