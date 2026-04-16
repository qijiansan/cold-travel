const fs = require('fs');
const allCities = JSON.parse(fs.readFileSync('china_to_collect.json', 'utf8'));
const checkpoint = JSON.parse(fs.readFileSync('real-prices-day1-china-checkpoint.json', 'utf8'));

// 已采集的城市名列表
const collectedNames = checkpoint.collectedCities.map(c => c.name_cn);

// 找出未采集的城市
const uncollected = allCities.filter(c => !collectedNames.includes(c.name_cn));

console.log('总城市数:', allCities.length);
console.log('已采集:', collectedNames.length);
console.log('未采集:', uncollected.length);
console.log('');
console.log('未采集城市前20个:');
uncollected.slice(0, 20).forEach(c => console.log('-', c.name_cn, c.province));
console.log('');
console.log('建议测试抓取的5个城市:');
uncollected.slice(0, 5).forEach(c => console.log('-', c.name_cn, c.province, 'tier:', c.tier));

// 保存未采集城市列表
fs.writeFileSync('uncollected-cities.json', JSON.stringify(uncollected, null, 2));
console.log('');
console.log('已保存未采集城市列表到 uncollected-cities.json');