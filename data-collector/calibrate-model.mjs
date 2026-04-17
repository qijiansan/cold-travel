// ============================================================
// 模型校准脚本 - 用真实数据修正估算值
// ============================================================

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// 用户提供的真实价格数据（示例）
const REAL_PRICES = {
  // 格式：城市拼音：{ normal: 平时价格，holiday: 五一价格 }
  // 请在这里填写你查询到的真实价格
  pingyao: { normal: null, holiday: null },    // 平遥
  changchun: { normal: null, holiday: null },  // 长春
  anshun: { normal: null, holiday: null },     // 安顺
  arxan: { normal: null, holiday: null },      // 阿尔山
  hohhot: { normal: null, holiday: null }      // 呼和浩特
};

// 读取原始数据
const inputFile = path.join(__dirname, '../frontend/public/may-day-data.json');
const data = JSON.parse(fs.readFileSync(inputFile, 'utf-8'));

console.log('🔧 模型校准工具');
console.log('='.repeat(50));
console.log('');

// 检查是否有真实数据
const hasRealData = Object.values(REAL_PRICES).some(v => v.normal && v.holiday);

if (!hasRealData) {
  console.log('⚠️  请先填写真实价格数据！');
  console.log('');
  console.log('编辑文件：~/cold-travel/data-collector/calibrate-model.mjs');
  console.log('填写 REAL_PRICES 对象中的价格信息');
  console.log('');
  console.log('查询链接已生成：');
  console.log('bash ~/cold-travel/data-collector/quick-verify.sh');
  process.exit(0);
}

// 校准函数
function calibrateCity(cityData, realPrice) {
  if (!realPrice.normal || !realPrice.holiday) {
    return cityData; // 没有真实数据，保持原值
  }
  
  const oldPremium = cityData.premium_rate;
  const newPremium = ((realPrice.holiday - realPrice.normal) / realPrice.normal * 100).toFixed(1);
  
  // 计算校准系数
  const factor = parseFloat(newPremium) / (parseFloat(oldPremium) || 1);
  
  // 更新价格
  return {
    ...cityData,
    normal_price: realPrice.normal,
    holiday_price: realPrice.holiday,
    premium_rate: parseFloat(newPremium),
    cold_score: calculateColdScore(parseFloat(newPremium), cityData.base_heat),
    recommend_level: calculateRecommendLevel(parseFloat(newPremium)),
    recommend_reason: getRecommendReason(parseFloat(newPremium)),
    data_source: '真实价格校准',
    calibrated_at: new Date().toISOString()
  };
}

// 重新计算冷门分数
function calculateColdScore(premiumRate, baseHeat) {
  // 基础分：100 - 溢价率
  let score = 100 - premiumRate;
  
  // 价格下降加分
  if (premiumRate < 0) {
    score += Math.abs(premiumRate) * 2;
  }
  
  // 涨幅过高减分
  if (premiumRate > 50) {
    score -= (premiumRate - 50);
  }
  
  return Math.round(Math.max(0, Math.min(150, score)));
}

// 重新计算推荐等级
function calculateRecommendLevel(premiumRate) {
  if (premiumRate < 0) return 5;      // 降价：5 星
  if (premiumRate < 20) return 5;     // 涨幅<20%: 5 星
  if (premiumRate < 50) return 4;     // 涨幅<50%: 4 星
  if (premiumRate < 100) return 3;    // 涨幅<100%: 3 星
  if (premiumRate < 150) return 2;    // 涨幅<150%: 2 星
  return 1;                            // 涨幅≥150%: 1 星
}

// 生成推荐理由
function getRecommendReason(premiumRate) {
  if (premiumRate < 0) {
    return `超值！五一比平时便宜 ${Math.abs(premiumRate).toFixed(1)}%`;
  }
  if (premiumRate < 20) {
    return `推荐！涨幅仅 ${premiumRate.toFixed(1)}%，低于平均水平`;
  }
  if (premiumRate < 50) {
    return `一般！涨幅 ${premiumRate.toFixed(1)}%，属于正常范围`;
  }
  if (premiumRate < 100) {
    return `较贵！涨幅 ${premiumRate.toFixed(1)}%，建议考虑其他城市`;
  }
  return `超贵！涨幅 ${premiumRate.toFixed(1)}%，强烈不推荐`;
}

// 校准数据
let calibratedCount = 0;
const calibratedData = data.map(city => {
  const realPrice = REAL_PRICES[city.id];
  if (realPrice && (realPrice.normal || realPrice.holiday)) {
    calibratedCount++;
    return calibrateCity(city, realPrice);
  }
  return city;
});

// 保存结果
const outputFile = path.join(__dirname, '../frontend/public/may-day-data-calibrated.json');
fs.writeFileSync(outputFile, JSON.stringify(calibratedData, null, 2));

console.log(`✅ 校准完成！`);
console.log(`📊 校准城市数：${calibratedCount}`);
console.log(`📁 输出文件：${outputFile}`);
console.log('');

// 显示校准结果
console.log('📈 校准后的 Top 5 推荐:');
const sorted = calibratedData.sort((a, b) => b.cold_score - a.cold_score).slice(0, 5);
sorted.forEach((city, i) => {
  console.log(`  ${i+1}. ${city.name_cn} (${city.province})`);
  console.log(`     平时 ¥${city.normal_price} → 五一 ¥${city.holiday_price} (${city.premium_rate > 0 ? '+' : ''}${city.premium_rate}%)`);
  console.log(`     冷门分数：${city.cold_score} | 推荐：${'⭐'.repeat(city.recommend_level)}`);
});

console.log('');
console.log('下一步:');
console.log('1. 检查校准结果是否正确');
console.log('2. 如果正确，替换原文件:');
console.log(`   cp ${outputFile} ${inputFile}`);
console.log('3. 重新构建并部署前端');
