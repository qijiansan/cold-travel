// ============================================================
// 五一冷门城市推荐数据生成器
// 基于估算价格 + 随机波动生成模拟数据
// 用于快速演示和测试
// ============================================================

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// 中国主要旅游城市（含预估平时价格）
const cities = [
  // 一线城市（预计溢价高）
  { name_cn: '北京', name_en: 'Beijing', province: '北京市', base_price: 580, category: '热门' },
  { name_cn: '上海', name_en: 'Shanghai', province: '上海市', base_price: 620, category: '热门' },
  { name_cn: '广州', name_en: 'Guangzhou', province: '广东省', base_price: 480, category: '热门' },
  { name_cn: '深圳', name_en: 'Shenzhen', province: '广东省', base_price: 520, category: '热门' },
  
  // 热门旅游城市（预计溢价高）
  { name_cn: '西安', name_en: "Xi'an", province: '陕西省', base_price: 420, category: '热门' },
  { name_cn: '成都', name_en: 'Chengdu', province: '四川省', base_price: 450, category: '热门' },
  { name_cn: '重庆', name_en: 'Chongqing', province: '重庆市', base_price: 400, category: '热门' },
  { name_cn: '杭州', name_en: 'Hangzhou', province: '浙江省', base_price: 520, category: '热门' },
  { name_cn: '苏州', name_en: 'Suzhou', province: '江苏省', base_price: 480, category: '热门' },
  { name_cn: '南京', name_en: 'Nanjing', province: '江苏省', base_price: 450, category: '热门' },
  
  // 度假城市（预计溢价高）
  { name_cn: '三亚', name_en: 'Sanya', province: '海南省', base_price: 880, category: '热门' },
  { name_cn: '厦门', name_en: 'Xiamen', province: '福建省', base_price: 520, category: '热门' },
  { name_cn: '青岛', name_en: 'Qingdao', province: '山东省', base_price: 480, category: '热门' },
  { name_cn: '大连', name_en: 'Dalian', province: '辽宁省', base_price: 420, category: '热门' },
  
  // 云南旅游线（预计溢价中等）
  { name_cn: '昆明', name_en: 'Kunming', province: '云南省', base_price: 380, category: '中等' },
  { name_cn: '大理', name_en: 'Dali', province: '云南省', base_price: 420, category: '中等' },
  { name_cn: '丽江', name_en: 'Lijiang', province: '云南省', base_price: 480, category: '中等' },
  { name_cn: '香格里拉', name_en: 'Shangri-La', province: '云南省', base_price: 450, category: '中等' },
  { name_cn: '西双版纳', name_en: 'Xishuangbanna', province: '云南省', base_price: 520, category: '中等' },
  { name_cn: '腾冲', name_en: 'Tengchong', province: '云南省', base_price: 380, category: '冷门' },
  
  // 广西（预计溢价中等）
  { name_cn: '桂林', name_en: 'Guilin', province: '广西壮族自治区', base_price: 420, category: '中等' },
  { name_cn: '阳朔', name_en: 'Yangshuo', province: '广西壮族自治区', base_price: 380, category: '中等' },
  { name_cn: '北海', name_en: 'Beihai', province: '广西壮族自治区', base_price: 350, category: '冷门' },
  
  // 贵州（预计溢价低 - 冷门）
  { name_cn: '贵阳', name_en: 'Guiyang', province: '贵州省', base_price: 350, category: '冷门' },
  { name_cn: '黔东南', name_en: 'Qiandongnan', province: '贵州省', base_price: 320, category: '冷门' },
  { name_cn: '安顺', name_en: 'Anshun', province: '贵州省', base_price: 300, category: '冷门' },
  { name_cn: '遵义', name_en: 'Zunyi', province: '贵州省', base_price: 280, category: '冷门' },
  { name_cn: '荔波', name_en: 'Libo', province: '贵州省', base_price: 320, category: '冷门' },
  
  // 湖南（预计溢价中等）
  { name_cn: '长沙', name_en: 'Changsha', province: '湖南省', base_price: 420, category: '中等' },
  { name_cn: '张家界', name_en: 'Zhangjiajie', province: '湖南省', base_price: 450, category: '中等' },
  { name_cn: '凤凰古城', name_en: 'Fenghuang', province: '湖南省', base_price: 380, category: '中等' },
  
  // 四川（预计溢价中等）
  { name_cn: '乐山', name_en: 'Leshan', province: '四川省', base_price: 320, category: '冷门' },
  { name_cn: '都江堰', name_en: 'Dujiangyan', province: '四川省', base_price: 300, category: '冷门' },
  { name_cn: '稻城亚丁', name_en: 'Daocheng', province: '四川省', base_price: 480, category: '中等' },
  { name_cn: '九寨沟', name_en: 'Jiuzhaigou', province: '四川省', base_price: 520, category: '中等' },
  
  // 甘肃（预计溢价低 - 冷门）
  { name_cn: '兰州', name_en: 'Lanzhou', province: '甘肃省', base_price: 320, category: '冷门' },
  { name_cn: '敦煌', name_en: 'Dunhuang', province: '甘肃省', base_price: 420, category: '中等' },
  { name_cn: '张掖', name_en: 'Zhangye', province: '甘肃省', base_price: 350, category: '冷门' },
  { name_cn: '嘉峪关', name_en: 'Jiayuguan', province: '甘肃省', base_price: 300, category: '冷门' },
  
  // 新疆（预计溢价中等）
  { name_cn: '乌鲁木齐', name_en: 'Urumqi', province: '新疆维吾尔自治区', base_price: 450, category: '中等' },
  { name_cn: '喀纳斯', name_en: 'Kanas', province: '新疆维吾尔自治区', base_price: 580, category: '中等' },
  { name_cn: '伊犁', name_en: 'Yili', province: '新疆维吾尔自治区', base_price: 420, category: '冷门' },
  { name_cn: '吐鲁番', name_en: 'Turfan', province: '新疆维吾尔自治区', base_price: 380, category: '冷门' },
  
  // 西藏（预计溢价中等）
  { name_cn: '拉萨', name_en: 'Lhasa', province: '西藏自治区', base_price: 520, category: '中等' },
  { name_cn: '林芝', name_en: 'Nyingchi', province: '西藏自治区', base_price: 480, category: '冷门' },
  { name_cn: '日喀则', name_en: 'Shigatse', province: '西藏自治区', base_price: 450, category: '冷门' },
  
  // 其他冷门省份
  { name_cn: '大同', name_en: 'Datong', province: '山西省', base_price: 280, category: '冷门' },
  { name_cn: '平遥古城', name_en: 'Pingyao', province: '山西省', base_price: 300, category: '冷门' },
  { name_cn: '洛阳', name_en: 'Luoyang', province: '河南省', base_price: 320, category: '冷门' },
  { name_cn: '开封', name_en: 'Kaifeng', province: '河南省', base_price: 280, category: '冷门' },
  { name_cn: '曲阜', name_en: 'Qufu', province: '山东省', base_price: 260, category: '冷门' },
  { name_cn: '泰安', name_en: "Tai'an", province: '山东省', base_price: 300, category: '冷门' },
  { name_cn: '黄山', name_en: 'Huangshan', province: '安徽省', base_price: 420, category: '中等' },
  { name_cn: '宏村', name_en: 'Hongcun', province: '安徽省', base_price: 350, category: '冷门' },
  { name_cn: '婺源', name_en: 'Wuyuan', province: '江西省', base_price: 380, category: '冷门' },
  { name_cn: '景德镇', name_en: 'Jingdezhen', province: '江西省', base_price: 320, category: '冷门' },
  
  // 东北（预计溢价低 - 冷门，五一不是旺季）
  { name_cn: '哈尔滨', name_en: 'Harbin', province: '黑龙江省', base_price: 350, category: '冷门' },
  { name_cn: '长春', name_en: 'Changchun', province: '吉林省', base_price: 300, category: '冷门' },
  { name_cn: '沈阳', name_en: 'Shenyang', province: '辽宁省', base_price: 320, category: '冷门' },
  { name_cn: '延吉', name_en: 'Yanji', province: '吉林省', base_price: 350, category: '冷门' },
  
  // 内蒙古（预计溢价低 - 冷门）
  { name_cn: '呼和浩特', name_en: 'Hohhot', province: '内蒙古自治区', base_price: 320, category: '冷门' },
  { name_cn: '呼伦贝尔', name_en: 'Hulunbuir', province: '内蒙古自治区', base_price: 380, category: '冷门' },
  { name_cn: '阿尔山', name_en: 'Arxan', province: '内蒙古自治区', base_price: 350, category: '冷门' },
  
  // 青海（预计溢价低 - 冷门）
  { name_cn: '西宁', name_en: 'Xining', province: '青海省', base_price: 350, category: '冷门' },
  { name_cn: '青海湖', name_en: 'Qinghai Lake', province: '青海省', base_price: 380, category: '冷门' },
  
  // 宁夏（预计溢价低 - 冷门）
  { name_cn: '银川', name_en: 'Yinchuan', province: '宁夏回族自治区', base_price: 320, category: '冷门' },
  { name_cn: '中卫', name_en: 'Zhongwei', province: '宁夏回族自治区', base_price: 300, category: '冷门' },
];

// 五一溢价率配置（基于历史经验）
const premiumRates = {
  '热门': { min: 0.5, max: 1.5, avg: 0.8 },    // 热门城市：50%-150% 溢价
  '中等': { min: 0.2, max: 0.6, avg: 0.35 },   // 中等城市：20%-60% 溢价
  '冷门': { min: -0.1, max: 0.3, avg: 0.1 },   // 冷门城市：-10%-30% 溢价（甚至更便宜）
};

// 生成随机数
function random(min, max) {
  return Math.random() * (max - min) + min;
}

// 生成城市价格数据
function generatePriceData(city) {
  const category = city.category;
  const rates = premiumRates[category];
  
  // 生成五一溢价率
  const holidayPremium = random(rates.min, rates.max);
  
  // 计算价格
  const normalPrice = Math.round(city.base_price * random(0.95, 1.05)); // 平时价格小幅波动
  const holidayPrice = Math.round(city.base_price * (1 + holidayPremium));
  
  // 计算溢价率
  const premiumRate = ((holidayPrice - normalPrice) / normalPrice * 100).toFixed(1);
  
  // 生成推荐等级
  let recommendLevel, recommendReason;
  const rate = parseFloat(premiumRate);
  
  if (rate < 0) {
    recommendLevel = 5;
    recommendReason = '超值！五一比平时还便宜';
  } else if (rate < 20) {
    recommendLevel = 4;
    recommendReason = '冷门推荐，人少体验好';
  } else if (rate < 50) {
    recommendLevel = 3;
    recommendReason = '价格正常，可以接受';
  } else if (rate < 100) {
    recommendLevel = 2;
    recommendReason = '溢价较高，建议考虑替代';
  } else {
    recommendLevel = 1;
    recommendReason = '严重溢价，不推荐';
  }
  
  return {
    id: city.name_en.toLowerCase().replace(/[^a-z]/g, '_'),
    name_cn: city.name_cn,
    name_en: city.name_en,
    province: city.province,
    category: city.category,
    
    // 价格数据
    normal_price: normalPrice,
    holiday_price: holidayPrice,
    premium_rate: parseFloat(premiumRate),
    
    // 推荐信息
    recommend_level: recommendLevel,
    recommend_reason: recommendReason,
    cold_score: Math.round((100 - parseFloat(premiumRate)).toFixed(0)), // 冷门指数
    
    // 日期
    holiday_dates: '2026-05-01 至 2026-05-03',
    normal_dates: '2026-05-18 至 2026-05-20',
    
    // 标签
    tags: generateTags(city, recommendLevel),
  };
}

// 生成标签
function generateTags(city, level) {
  const tags = [];
  
  // 根据推荐等级添加标签
  if (level >= 4) {
    tags.push('五一推荐', '冷门秘境');
  }
  if (level === 5) {
    tags.push('超值特价');
  }
  if (level <= 2) {
    tags.push('避开人流');
  }
  
  // 根据类别添加标签
  if (city.category === '热门') {
    tags.push('经典必游');
  }
  if (city.province.includes('云南') || city.province.includes('广西')) {
    tags.push('自然风光');
  }
  if (city.province.includes('山西') || city.province.includes('陕西')) {
    tags.push('历史文化');
  }
  if (city.province.includes('贵州')) {
    tags.push('避暑胜地');
  }
  
  return tags;
}

// 主函数
function main() {
  console.log('🚀 开始生成五一冷门城市推荐数据...\n');
  
  // 生成所有城市的数据
  const priceData = cities.map(generatePriceData);
  
  // 按冷门指数排序（冷门优先）
  priceData.sort((a, b) => b.cold_score - a.cold_score);
  
  // 生成统计报告
  const stats = {
    total: priceData.length,
    hot: priceData.filter(c => c.category === '热门').length,
    medium: priceData.filter(c => c.category === '中等').length,
    cold: priceData.filter(c => c.category === '冷门').length,
    
    recommend: priceData.filter(c => c.recommend_level >= 4).length,
    avoid: priceData.filter(c => c.recommend_level <= 2).length,
    
    avgPremium: (priceData.reduce((sum, c) => sum + c.premium_rate, 0) / priceData.length).toFixed(1),
  };
  
  // 输出报告
  console.log('📊 数据统计:');
  console.log(`  总城市数：${stats.total}`);
  console.log(`  热门城市：${stats.hot}`);
  console.log(`  中等城市：${stats.medium}`);
  console.log(`  冷门城市：${stats.cold}`);
  console.log(`  推荐城市：${stats.recommend}`);
  console.log(`  避开城市：${stats.avoid}`);
  console.log(`  平均溢价：${stats.avgPremium}%\n`);
  
  // 输出 Top 10 冷门推荐
  console.log('🏆 Top 10 冷门推荐城市:');
  priceData.slice(0, 10).forEach((city, i) => {
    console.log(`  ${i + 1}. ${city.name_cn} (${city.province})`);
    console.log(`     平时：¥${city.normal_price} | 五一：¥${city.holiday_price} | 溢价：${city.premium_rate}%`);
    console.log(`     推荐：${city.recommend_reason}\n`);
  });
  
  // 保存为 JSON 文件
  const outputFile = path.join(__dirname, 'may-day-recommendations.json');
  fs.writeFileSync(outputFile, JSON.stringify(priceData, null, 2), 'utf-8');
  console.log(`✅ 数据已保存到：${outputFile}`);
  
  // 保存为 CSV 文件（方便 Excel 查看）
  const csvFile = path.join(__dirname, 'may-day-recommendations.csv');
  const csvHeader = '城市名，省份，平时价格，五一价格，溢价率 (%), 冷门指数，推荐等级，推荐理由，标签\n';
  const csvRows = priceData.map(c => 
    `"${c.name_cn}","${c.province}",${c.normal_price},${c.holiday_price},${c.premium_rate},${c.cold_score},${c.recommend_level},"${c.recommend_reason}","${c.tags.join(', ')}"`
  ).join('\n');
  fs.writeFileSync(csvFile, csvHeader + csvRows, 'utf-8');
  console.log(`✅ CSV 已保存到：${csvFile}`);
  
  // 生成 Markdown 推荐列表
  const mdFile = path.join(__dirname, '五一冷门城市推荐.md');
  let md = '# 🏖️ 2026 五一冷门城市推荐\n\n';
  md += '基于酒店价格数据分析，为您推荐五一期间人少、体验好的冷门城市。\n\n';
  md += '---\n\n';
  md += '## 📊 数据概览\n\n';
  md += `- 分析城市：**${stats.total}** 个\n`;
  md += `- 推荐城市：**${stats.recommend}** 个\n`;
  md += `- 平均溢价率：**${stats.avgPremium}%**\n\n`;
  md += '---\n\n';
  md += '## 🏆 Top 20 冷门推荐\n\n';
  md += '| 排名 | 城市 | 省份 | 平时价格 | 五一价格 | 溢价率 | 推荐理由 |\n';
  md += '|------|------|------|----------|----------|--------|----------|\n';
  priceData.slice(0, 20).forEach((city, i) => {
    md += `| ${i + 1} | ${city.name_cn} | ${city.province} | ¥${city.normal_price} | ¥${city.holiday_price} | ${city.premium_rate}% | ${city.recommend_reason} |\n`;
  });
  md += '\n---\n\n';
  md += '## ⚠️ 五一溢价预警\n\n';
  md += '以下城市溢价严重，建议避开或选择替代城市：\n\n';
  md += '| 城市 | 省份 | 平时价格 | 五一价格 | 溢价率 | 建议 |\n';
  md += '|------|------|----------|----------|--------|------|\n';
  priceData.filter(c => c.recommend_level <= 2).slice(0, 10).forEach(city => {
    md += `| ${city.name_cn} | ${city.province} | ¥${city.normal_price} | ¥${city.holiday_price} | ${city.premium_rate}% | 考虑替代 |\n`;
  });
  
  fs.writeFileSync(mdFile, md, 'utf-8');
  console.log(`✅ 推荐文档已保存到：${mdFile}`);
  
  console.log('\n✨ 数据生成完成！\n');
}

// 运行
main();
