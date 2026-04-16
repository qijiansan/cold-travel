const fs = require('fs');
let code = fs.readFileSync('collect-day1-china.mjs','utf8');

// 修复 searchHotels 返回的价格（2晚总价 → 每晚均价）
const oldReturn = `return {
    count: prices.length,
    min: Math.round(prices[0]),
    avg: Math.round(avgPrice),
    max: Math.round(prices[prices.length - 1]),
  };`;

const newReturn = `// Booking.com 返回的是入住总价格（2晚），转为每晚均价
  const nights = 2;
  return {
    count: prices.length,
    min: Math.round(prices[0] / nights),
    avg: Math.round(avgPrice / nights),
    max: Math.round(prices[prices.length - 1] / nights),
  };`;

if (code.includes(oldReturn)) {
  code = code.replace(oldReturn, newReturn);
  fs.writeFileSync('collect-day1-china.mjs', code);
  console.log('✅ 修复采集脚本：价格已改为每晚均价（总价 ÷ 2）');
} else {
  console.log('⚠️ 未找到目标代码块，可能已修复或格式不同');
  // 尝试查找并替换
  const pattern = /return \{[\s\S]*?Math\.round\(avgPrice\)[\s\S]*?\};/;
  const match = code.match(pattern);
  if (match) {
    console.log('找到的代码:', match[0]);
  }
}
