// 更新前端数据脚本
// 将爬取的酒店价格数据写入 frontend/src/data/cityData.ts

import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const frontendDataPath = join(__dirname, '../frontend/src/data/cityData.ts');

/**
 * 读取爬取的酒店价格数据
 */
function loadCrawledData() {
  const crawlerDataPath = join(__dirname, 'hotel-prices.json');
  const content = readFileSync(crawlerDataPath, 'utf-8');
  return JSON.parse(content);
}

/**
 * 根据价格数据生成 reason 字段
 */
function generateReason(priceData) {
  const { baselineAvg, holidayAvg, priceIncrease, heatLevel } = priceData;
  
  // 根据均价判断酒店价格等级
  let hotelPrice = 'medium';
  if (baselineAvg < 200) hotelPrice = 'low';
  else if (baselineAvg > 500) hotelPrice = 'high';
  
  // 节假日价格作为 flightPrice 的参考（假设交通也会同步涨跌）
  let flightPrice = 'medium';
  if (priceIncrease < -10) flightPrice = 'low';
  else if (priceIncrease > 30) flightPrice = 'high';
  
  // 根据热度判断拥挤程度
  let crowdLevel = 'medium';
  if (heatLevel <= 2) crowdLevel = 'low';
  else if (heatLevel >= 4) crowdLevel = 'high';
  
  return {
    hotelPrice,
    flightPrice,
    crowdLevel,
    sceneryScore: Math.floor(Math.random() * 3) + 7, // 7-9 随机（暂时保持模拟）
    cultureScore: Math.floor(Math.random() * 3) + 6, // 6-8 随机
    foodScore: Math.floor(Math.random() * 3) + 6, // 6-8 随机
    accessibility: heatLevel <= 2 ? 'hard' : (heatLevel >= 4 ? 'easy' : 'medium')
  };
}

/**
 * 更新 cityData.ts 文件
 */
function updateCityData(crawledData) {
  console.log('📝 开始更新前端数据...\n');
  
  // 读取原始文件
  let content = readFileSync(frontendDataPath, 'utf-8');
  
  // 创建数据映射
  const dataMap = new Map(crawledData.map(d => [d.id, d]));
  
  // 更新每个城市的数据
  let updateCount = 0;
  
  crawledData.forEach(data => {
    const reason = generateReason(data);
    
    // 构建新的 reason 对象字符串
    const reasonStr = `{ hotelPrice: '${reason.hotelPrice}', flightPrice: '${reason.flightPrice}', crowdLevel: '${reason.crowdLevel}', sceneryScore: ${reason.sceneryScore}, cultureScore: ${reason.cultureScore}, foodScore: ${reason.foodScore}, accessibility: '${reason.accessibility}' }`;
    
    // 查找并替换该城市的 reason 字段
    // 匹配模式：id: '{data.id}', ... reason: {...}
    const cityPattern = new RegExp(
      `(\\{\\s*id:\\s*'${data.id}',[^}]*?)reason:\\s*\\{[^}]*\\}`,
      's'
    );
    
    const match = content.match(cityPattern);
    if (match) {
      const oldReason = match[0];
      const newCity = `${match[1]}reason: ${reasonStr}`;
      content = content.replace(oldReason, newCity);
      updateCount++;
      console.log(`  ✅ 更新 ${data.name}: 基线¥${data.baselineAvg} → 节假日¥${data.holidayAvg} (+${data.priceIncrease}%)`);
    } else {
      console.log(`  ⚠️ 未找到城市 ${data.name} (ID: ${data.id})`);
    }
  });
  
  // 写回文件
  writeFileSync(frontendDataPath, content, 'utf-8');
  
  console.log(`\n✅ 更新完成！共更新 ${updateCount} 个城市`);
  console.log(`📁 文件已保存：${frontendDataPath}`);
}

/**
 * 生成数据报告
 */
function generateReport(crawledData) {
  const report = {
    generatedAt: new Date().toISOString(),
    totalCities: crawledData.length,
    priceStats: {
      minBaseline: Math.min(...crawledData.map(d => d.baselineAvg)),
      maxBaseline: Math.max(...crawledData.map(d => d.baselineAvg)),
      avgBaseline: Math.round(crawledData.reduce((sum, d) => sum + d.baselineAvg, 0) / crawledData.length),
      minHoliday: Math.min(...crawledData.map(d => d.holidayAvg)),
      maxHoliday: Math.max(...crawledData.map(d => d.holidayAvg)),
      avgHoliday: Math.round(crawledData.reduce((sum, d) => sum + d.holidayAvg, 0) / crawledData.length),
    },
    heatDistribution: {
      1: crawledData.filter(d => d.heatLevel === 1).length,
      2: crawledData.filter(d => d.heatLevel === 2).length,
      3: crawledData.filter(d => d.heatLevel === 3).length,
      4: crawledData.filter(d => d.heatLevel === 4).length,
      5: crawledData.filter(d => d.heatLevel === 5).length,
    },
    topIncreases: crawledData
      .sort((a, b) => b.priceIncrease - a.priceIncrease)
      .slice(0, 10)
      .map(d => ({ name: d.name, increase: d.priceIncrease })),
    topDecreases: crawledData
      .sort((a, b) => a.priceIncrease - b.priceIncrease)
      .slice(0, 10)
      .map(d => ({ name: d.name, increase: d.priceIncrease })),
  };
  
  const reportPath = join(__dirname, 'report.json');
  writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf-8');
  
  console.log(`\n📊 数据报告已保存：${reportPath}`);
  console.log('\n=== 数据摘要 ===');
  console.log(`全国基线均价：¥${report.priceStats.avgBaseline}`);
  console.log(`全国节假日均价：¥${report.priceStats.avgHoliday}`);
  console.log(`平均涨幅：${((report.priceStats.avgHoliday / report.priceStats.avgBaseline - 1) * 100).toFixed(1)}%`);
  console.log('\n涨幅 Top 5 热门城市:');
  report.topIncreases.slice(0, 5).forEach((c, i) => {
    console.log(`  ${i + 1}. ${c.name}: +${c.increase}%`);
  });
  console.log('\n跌幅 Top 5 冷门城市:');
  report.topDecreases.slice(0, 5).forEach((c, i) => {
    console.log(`  ${i + 1}. ${c.name}: ${c.increase > 0 ? '+' : ''}${c.increase}%`);
  });
}

/**
 * 主函数
 */
function main() {
  try {
    const crawledData = loadCrawledData();
    console.log(`✅ 加载爬取数据：${crawledData.length} 个城市\n`);
    
    updateCityData(crawledData);
    generateReport(crawledData);
    
    console.log('\n🎉 全部完成！');
  } catch (error) {
    console.error('❌ 更新失败:', error.message);
    console.error('请确保先运行 npm run crawl 生成 hotel-prices.json');
    process.exit(1);
  }
}

main();
