/**
 * 修复 D1 数据库中文乱码
 * 从 collect_all_cities.mjs 提取 UTF-8 正确的城市数据
 * 更新 D1 cities 表的 name_cn, country, province 字段
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectDir = path.join(__dirname, '..');

// 1. 从 collect_all_cities.mjs 提取中国城市数据（UTF-8 编码正确）
const collectScript = fs.readFileSync(
  path.join(__dirname, 'collect_all_cities.mjs'),
  'utf-8'
);

// 提取 CITIES 数组
const citiesMatch = collectScript.match(/const CITIES = \[([\s\S]*?)\];\n/);
if (!citiesMatch) {
  console.error('无法解析 CITIES 数组');
  process.exit(1);
}

const cities = [];
const cityRegex = /\{name_cn:'([^']+)',name_en:'([^']+)',province:'([^']+)',lat:([\d.-]+),lon:([\d.-]+),tier:'([^']+)'\}/g;
let m;
while ((m = cityRegex.exec(citiesMatch[1])) !== null) {
  cities.push({
    name_cn: m[1],
    name_en: m[2],
    province: m[3],
    lat: parseFloat(m[4]),
    lon: parseFloat(m[5]),
  });
}
console.log(`✅ 提取 ${cities.length} 个中国城市数据`);

// 2. 获取 D1 中的所有城市
console.log('📡 获取数据库城市列表...');
const listResult = execSync(
  'npx wrangler d1 execute cold-travel-db --command "SELECT id, name_en FROM cities" --remote --json',
  { cwd: projectDir, encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe'] }
);

let dbCities;
try {
  const parsed = JSON.parse(listResult);
  dbCities = parsed[0]?.results || [];
} catch (e) {
  console.error('解析失败:', listResult.substring(0, 500));
  process.exit(1);
}
console.log(`📊 数据库中有 ${dbCities.length} 个城市`);

// 3. 建立 name_en → 城市数据的映射
const cityMap = new Map();
cities.forEach(c => {
  cityMap.set(c.name_en.toLowerCase(), {
    name_cn: c.name_cn,
    province: c.province,
    country: '中国',
    lat: c.lat,
    lon: c.lon
  });
});

// 4. 生成 UPDATE SQL
const updates = [];
let fixed = 0;
let skipped = 0;

for (const dbCity of dbCities) {
  const key = dbCity.name_en?.toLowerCase().trim();
  if (!key) continue;
  
  const data = cityMap.get(key);
  if (data) {
    const nameCn = data.name_cn.replace(/'/g, "''");
    const country = data.country.replace(/'/g, "''");
    const province = data.province.replace(/'/g, "''");
    updates.push(
      `UPDATE cities SET name_cn='${nameCn}', country='${country}', province='${province}', latitude=${data.lat}, longitude=${data.lon} WHERE id='${dbCity.id}';`
    );
    fixed++;
  } else {
    skipped++;
    if (skipped <= 5) {
      console.log(`  ⚠️ 未匹配: ${dbCity.name_en} (${dbCity.id})`);
    }
  }
}

console.log(`\n📝 需修复: ${fixed} 个, 跳过: ${skipped} 个`);

// 5. 分批执行（每批 50 条）
const BATCH_SIZE = 50;
for (let i = 0; i < updates.length; i += BATCH_SIZE) {
  const batch = updates.slice(i, i + BATCH_SIZE);
  const batchNum = Math.floor(i / BATCH_SIZE) + 1;
  const totalBatches = Math.ceil(updates.length / BATCH_SIZE);
  
  const sqlFile = path.join(__dirname, `fix_batch_${batchNum}.sql`);
  fs.writeFileSync(sqlFile, batch.join('\n'), 'utf-8');
  
  console.log(`\n🔄 执行批次 ${batchNum}/${totalBatches} (${batch.length} 条)...`);
  try {
    execSync(
      `npx wrangler d1 execute cold-travel-db --file "${sqlFile}" --remote`,
      { cwd: projectDir, encoding: 'utf-8', stdio: 'inherit' }
    );
  } catch (e) {
    console.error(`❌ 批次 ${batchNum} 失败:`, e.message);
  }
}

console.log('\n✅ 数据库中文乱码修复完成！');
