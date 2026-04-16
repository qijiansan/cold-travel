/**
 * 用 Booking 爬虫真实价格数据更新 D1 数据库
 * 
 * 工作流程：
 * 1. 从 D1 获取所有中国城市的 name_cn -> id 映射
 * 2. 读取所有 china_prices_batch_*.json 真实爬虫数据
 * 3. 按城市名匹配，生成 UPDATE SQL
 * 4. 同时输出未匹配的城市（需要手动确认城市名差异）
 * 
 * 用法：node apply-real-prices.cjs
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const PROJECT_DIR = 'E:\\project\\cold-travel\\frontend';
const DATA_DIR = 'E:\\project\\cold-travel\\data-collector';

// ============================================================
// 1. 从 D1 获取城市映射
// ============================================================
function getCityMapping() {
  console.log('📋 正在从 D1 获取城市映射...');
  
  try {
    const result = execSync(
      `npx wrangler d1 execute cold-travel-db --remote --json --command "SELECT id, name_cn, country FROM cities WHERE country = '中国';"`,
      { cwd: PROJECT_DIR, encoding: 'utf8', maxBuffer: 50 * 1024 * 1024 }
    );
    
    const parsed = JSON.parse(result);
    const mapping = {};
    
    if (parsed[0] && parsed[0].results) {
      for (const row of parsed[0].results) {
        mapping[row.name_cn] = row.id;
      }
    }
    
    console.log(`✅ 获取到 ${Object.keys(mapping).length} 个中国城市`);
    return mapping;
  } catch (err) {
    console.error('❌ 获取城市映射失败:', err.message);
    return {};
  }
}

// ============================================================
// 2. 读取所有爬虫价格数据
// ============================================================
function loadPriceData() {
  console.log('\n📂 正在读取爬虫价格数据...');
  
  const allPrices = [];
  const files = [];
  
  // 查找所有批次文件
  for (let i = 1; i <= 20; i++) {
    const file = path.join(DATA_DIR, `china_prices_batch_${i}.json`);
    if (fs.existsSync(file)) {
      files.push(file);
    }
  }
  
  if (files.length === 0) {
    console.error('❌ 未找到任何 china_prices_batch_*.json 文件');
    return [];
  }
  
  for (const file of files) {
    try {
      const data = JSON.parse(fs.readFileSync(file, 'utf-8'));
      const count = Array.isArray(data) ? data.length : 0;
      console.log(`  📄 ${path.basename(file)}: ${count} 条记录`);
      if (Array.isArray(data)) {
        allPrices.push(...data);
      }
    } catch (err) {
      console.error(`  ⚠️ 读取 ${file} 失败: ${err.message}`);
    }
  }
  
  console.log(`✅ 共读取 ${allPrices.length} 条价格记录`);
  return allPrices;
}

// ============================================================
// 3. 按城市名去重（取最新/最全的数据）
// ============================================================
function deduplicateByCity(prices) {
  const cityMap = new Map();
  
  for (const p of prices) {
    if (!p.city_cn) continue;
    
    const existing = cityMap.get(p.city_cn);
    // 如果有更多酒店数据，则更新
    if (!existing || (p.hotel_count || 0) > (existing.hotel_count || 0)) {
      cityMap.set(p.city_cn, p);
    }
  }
  
  console.log(`📊 去重后 ${cityMap.size} 个唯一城市`);
  return cityMap;
}

// ============================================================
// 4. 生成 UPDATE SQL
// ============================================================
function generateSQL(cityMapping, priceMap) {
  let matchedCount = 0;
  let notFound = [];
  let updates = [];
  let debugInfo = [];
  
  for (const [cityName, priceData] of priceMap) {
    const cityId = cityMapping[cityName];
    const avgPrice = priceData.normal?.avg ?? null;
    const holidayPrice = priceData.holiday?.avg ?? null;
    const coldScore = priceData.cold_score ?? null;
    const premiumRate = priceData.premium_rate ?? null;
    
    if (cityId) {
      matchedCount++;
      debugInfo.push({
        city: cityName,
        id: cityId,
        normal: avgPrice,
        holiday: holidayPrice,
        premium: premiumRate,
        cold: coldScore
      });
      
      // 构建 UPDATE 语句
      const setClauses = [];
      
      if (avgPrice !== null) {
        setClauses.push(`avg_hotel_price = ${avgPrice}`);
      }
      if (coldScore !== null) {
        setClauses.push(`cold_score = ${coldScore}`);
      }
      
      if (setClauses.length > 0) {
        setClauses.push(`updated_at = strftime('%s', 'now') * 1000`);
        
        const sql = `-- ${cityName}: ¥${avgPrice}/晚 (节假日 ¥${holidayPrice ?? '?'}, 溢价 ${premiumRate ?? '?'})`;
        updates.push(sql);
        updates.push(`UPDATE cities SET ${setClauses.join(', ')} WHERE id = '${cityId}';`);
        updates.push('');
      }
    } else {
      notFound.push(cityName);
    }
  }
  
  // 打印匹配详情
  console.log('\n📊 匹配详情:');
  for (const info of debugInfo) {
    console.log(`  ✅ ${info.city} → ${info.id}: ¥${info.normal}/晚 (节假日 ¥${info.holiday ?? '?'}, 溢价 ${info.premium ?? '?'}, cold ${info.cold ?? '?'})`);
  }
  
  console.log(`\n📈 结果: ${matchedCount} 个城市匹配成功, ${notFound.length} 个未找到`);
  
  if (notFound.length > 0) {
    console.log('\n⚠️  未匹配的城市（城市名不一致）:');
    for (const name of notFound) {
      console.log(`  ❌ ${name}`);
    }
  }
  
  return updates;
}

// ============================================================
// 5. 主函数
// ============================================================
async function main() {
  console.log('🚀 用真实 Booking 爬虫数据更新数据库\n');
  
  // 获取城市映射
  const cityMapping = getCityMapping();
  
  // 加载价格数据
  const prices = loadPriceData();
  if (prices.length === 0) {
    console.error('❌ 没有价格数据可处理');
    return;
  }
  
  // 去重
  const priceMap = deduplicateByCity(prices);
  
  // 生成 SQL
  const updates = generateSQL(cityMapping, priceMap);
  
  if (updates.length === 0) {
    console.error('❌ 没有生成任何 UPDATE 语句');
    return;
  }
  
  // 写入 SQL 文件
  const header = `-- 用 Booking 爬虫真实价格数据更新数据库
-- 数据源：china_prices_batch_*.json
-- 生成时间：${new Date().toISOString()}
-- 更新字段：avg_hotel_price, cold_score
-- 
-- 执行方式：
-- npx wrangler d1 execute cold-travel-db --remote --file=update_real_prices_final.sql

BEGIN TRANSACTION;

`;
  
  const footer = `\nCOMMIT;`;
  const sql = header + updates.join('\n') + footer;
  
  const outputPath = path.join(DATA_DIR, 'update_real_prices_final.sql');
  fs.writeFileSync(outputPath, sql, 'utf-8');
  
  console.log(`\n💾 SQL 已保存到: ${outputPath}`);
  console.log(`\n📝 执行命令:`);
  console.log(`   npx wrangler d1 execute cold-travel-db --remote --file=${outputPath}`);
}

main().catch(err => {
  console.error('❌ 脚本执行失败:', err);
  process.exit(1);
});
