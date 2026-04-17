// ============================================================
// 百度迁徙数据对比验证
// 验证城市热度估算模型的准确性
// ============================================================
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// 我的估算数据（按热度排序）
const myEstimates = [
  { rank: 1, city: '重庆', heat: 152 },
  { rank: 2, city: '北京', heat: 151 },
  { rank: 3, city: '成都', heat: 131 },
  { rank: 4, city: '杭州', heat: 130 },
  { rank: 5, city: '上海', heat: 125 },
  { rank: 6, city: '西安', heat: 98 },
  { rank: 7, city: '厦门', heat: 98 },
  { rank: 8, city: '南京', heat: 88 },
  { rank: 9, city: '广州', heat: 86 },
  { rank: 10, city: '武汉', heat: 85 },
  { rank: 11, city: '苏州', heat: 78 },
  { rank: 12, city: '长沙', heat: 75 },
  { rank: 13, city: '青岛', heat: 72 },
  { rank: 14, city: '天津', heat: 70 },
  { rank: 15, city: '郑州', heat: 68 },
  { rank: 16, city: '昆明', heat: 65 },
  { rank: 17, city: '三亚', heat: 135 },
  { rank: 18, city: '大理', heat: 60 },
  { rank: 19, city: '丽江', heat: 58 },
  { rank: 20, city: '贵阳', heat: 36 },
];

// 百度迁徙实时数据（需要手动填写）
// 访问 https://qianxi.baidu.com/ 查看实时排名
const baiduQianxi = [
  // TODO: 请填写真实数据
  // 格式：{ rank: 排名，city: '城市名', heat: 热度值（如果有）}
  { rank: 1, city: '', heat: null },
  { rank: 2, city: '', heat: null },
  { rank: 3, city: '', heat: null },
  { rank: 4, city: '', heat: null },
  { rank: 5, city: '', heat: null },
  { rank: 6, city: '', heat: null },
  { rank: 7, city: '', heat: null },
  { rank: 8, city: '', heat: null },
  { rank: 9, city: '', heat: null },
  { rank: 10, city: '', heat: null },
];

// 计算偏差
function calculateDeviation(myData, baiduData) {
  const results = [];
  
  myData.forEach((myCity, index) => {
    const baiduCity = baiduData.find(b => b.city === myCity.city);
    
    if (baiduCity) {
      const rankDiff = Math.abs(myCity.rank - baiduCity.rank);
      const deviationRate = (rankDiff / baiduCity.rank * 100).toFixed(1);
      
      let accuracy;
      if (parseFloat(deviationRate) < 20) accuracy = '✅ 准确';
      else if (parseFloat(deviationRate) < 40) accuracy = '⚠️ 可接受';
      else if (parseFloat(deviationRate) < 60) accuracy = '❌ 偏差较大';
      else accuracy = '❌ 严重偏差';
      
      results.push({
        city: myCity.city,
        myRank: myCity.rank,
        baiduRank: baiduCity.rank,
        rankDiff: rankDiff,
        deviationRate: deviationRate + '%',
        accuracy: accuracy,
      });
    } else {
      results.push({
        city: myCity.city,
        myRank: myCity.rank,
        baiduRank: '未上榜',
        rankDiff: '-',
        deviationRate: '-',
        accuracy: '⏳ 待验证',
      });
    }
  });
  
  return results;
}

// 生成验证报告
function generateReport(deviations) {
  console.log('📊 百度迁徙数据验证报告\n');
  console.log('='.repeat(80));
  console.log('');
  
  console.log('| 城市 | 我的排名 | 百度排名 | 排名差 | 偏差率 | 验证结果 |');
  console.log('|------|---------|---------|--------|--------|----------|');
  
  deviations.forEach(d => {
    console.log(`| ${d.city} | ${d.myRank} | ${d.baiduRank} | ${d.rankDiff} | ${d.deviationRate} | ${d.accuracy} |`);
  });
  
  console.log('');
  console.log('='.repeat(80));
  console.log('');
  
  // 统计
  const total = deviations.length;
  const accurate = deviations.filter(d => d.accuracy === '✅ 准确').length;
  const acceptable = deviations.filter(d => d.accuracy === '⚠️ 可接受').length;
  const large = deviations.filter(d => d.accuracy.includes('❌')).length;
  const pending = deviations.filter(d => d.accuracy === '⏳ 待验证').length;
  
  console.log('📈 统计:');
  console.log(`  总城市数：${total}`);
  console.log(`  ✅ 准确：${accurate} (${(accurate/total*100).toFixed(1)}%)`);
  console.log(`  ⚠️ 可接受：${acceptable} (${(acceptable/total*100).toFixed(1)}%)`);
  console.log(`  ❌ 偏差较大：${large} (${(large/total*100).toFixed(1)}%)`);
  console.log(`  ⏳ 待验证：${pending} (${(pending/total*100).toFixed(1)}%)`);
  console.log('');
  
  // 结论
  const accuracyRate = ((accurate + acceptable) / total * 100).toFixed(1);
  console.log('🎯 结论:');
  
  if (parseFloat(accuracyRate) >= 80) {
    console.log('  ✅ 模型准确率高，可以直接使用估算数据！');
  } else if (parseFloat(accuracyRate) >= 60) {
    console.log('  ⚠️ 模型基本可靠，建议标注误差范围后使用。');
  } else {
    console.log('  ❌ 模型偏差较大，需要调整系数后重新生成数据。');
  }
  
  console.log('');
}

// 主函数
function main() {
  // 检查是否已填写百度数据
  const hasBaiduData = baiduQianxi.some(b => b.city !== '');
  
  if (!hasBaiduData) {
    console.log('📋 百度迁徙数据验证工具\n');
    console.log('请按以下步骤操作:\n');
    console.log('1. 访问 https://qianxi.baidu.com/');
    console.log('2. 查看"迁入规模 Top 城市"排名');
    console.log('3. 记录前 10-20 名城市名称');
    console.log('4. 编辑本文件，填写 baiduQianxi 数组');
    console.log('5. 重新运行：node compare-baidu-qianxi.mjs\n');
    console.log('='.repeat(80));
    console.log('');
    console.log('当前估算的 Top 10 城市:');
    myEstimates.slice(0, 10).forEach((c, i) => {
      console.log(`  ${i + 1}. ${c.city} (热度：${c.heat})`);
    });
    console.log('');
    console.log('请填写百度迁徙的真实排名进行对比！\n');
  } else {
    const deviations = calculateDeviation(myEstimates, baiduQianxi);
    generateReport(deviations);
    
    // 保存报告
    const reportFile = path.join(__dirname, 'baidu-verification-result.md');
    const report = `# 百度迁徙数据验证结果\n\n**验证时间**: ${new Date().toISOString()}\n\n## 对比结果\n\n| 城市 | 我的排名 | 百度排名 | 排名差 | 偏差率 | 验证结果 |\n|------|---------|---------|--------|--------|----------|\n` + 
    deviations.map(d => `| ${d.city} | ${d.myRank} | ${d.baiduRank} | ${d.rankDiff} | ${d.deviationRate} | ${d.accuracy} |`).join('\n') +
    `\n\n## 统计\n\n- 总城市数：${deviations.length}\n` +
    `- ✅ 准确：${deviations.filter(d => d.accuracy === '✅ 准确').length}\n` +
    `- ⚠️ 可接受：${deviations.filter(d => d.accuracy === '⚠️ 可接受').length}\n` +
    `- ❌ 偏差较大：${deviations.filter(d => d.accuracy.includes('❌')).length}\n`;
    
    fs.writeFileSync(reportFile, report, 'utf-8');
    console.log(`📄 详细报告已保存：${reportFile}`);
  }
}

main();
