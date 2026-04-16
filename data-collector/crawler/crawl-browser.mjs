// 携程酒店价格采集 - 通过浏览器控制
// 先采前 30 个城市测试
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..');

const NORMAL = 'checkin=2026-05-18&checkout=2026-05-20';
const HOLIDAY = 'checkin=2026-05-01&checkout=2026-05-03';

// 优先采集城市（有 cityId 的热门城市）
const PRIORITY_CITIES = [
  {name_cn:'哈尔滨',cityId:5,province:'黑龙江省'},
  {name_cn:'天津',cityId:5,province:'天津市'},
  {name_cn:'重庆',cityId:6,province:'重庆市'},
  {name_cn:'石家庄',cityId:25,province:'河北省'},
  {name_cn:'太原',cityId:26,province:'山西省'},
  {name_cn:'呼和浩特',cityId:35,province:'内蒙古'},
  {name_cn:'沈阳',cityId:23,province:'辽宁省'},
  {name_cn:'大连',cityId:14,province:'辽宁省'},
  {name_cn:'长春',cityId:24,province:'吉林省'},
  {name_cn:'延边',cityId:77,province:'吉林省'},
  {name_cn:'南京',cityId:7,province:'江苏省'},
  {name_cn:'苏州',cityId:8,province:'江苏省'},
  {name_cn:'宁波',cityId:40,province:'浙江省'},
  {name_cn:'温州',cityId:38,province:'浙江省'},
  {name_cn:'合肥',cityId:27,province:'安徽省'},
  {name_cn:'黄山',cityId:65,province:'安徽省'},
  {name_cn:'福州',cityId:29,province:'福建省'},
  {name_cn:'南昌',cityId:28,province:'江西省'},
  {name_cn:'济南',cityId:17,province:'山东省'},
  {name_cn:'青岛',cityId:13,province:'山东省'},
  {name_cn:'烟台',cityId:44,province:'山东省'},
  {name_cn:'威海',cityId:82,province:'山东省'},
  {name_cn:'郑州',cityId:16,province:'河南省'},
  {name_cn:'洛阳',cityId:66,province:'河南省'},
  {name_cn:'开封',cityId:67,province:'河南省'},
  {name_cn:'武汉',cityId:9,province:'湖北省'},
  {name_cn:'长沙',cityId:18,province:'湖南省'},
  {name_cn:'张家界',cityId:73,province:'湖南省'},
  {name_cn:'广州',cityId:3,province:'广东省'},
  {name_cn:'深圳',cityId:4,province:'广东省'},
  {name_cn:'珠海',cityId:41,province:'广东省'},
  {name_cn:'佛山',cityId:45,province:'广东省'},
  {name_cn:'东莞',cityId:46,province:'广东省'},
  {name_cn:'南宁',cityId:30,province:'广西'},
  {name_cn:'海口',cityId:null,province:'海南省'},
  {name_cn:'三亚',cityId:13,province:'海南省'},
  {name_cn:'成都',cityId:12,province:'四川省'},
  {name_cn:'贵阳',cityId:31,province:'贵州省'},
  {name_cn:'遵义',cityId:89,province:'贵州省'},
  {name_cn:'昆明',cityId:15,province:'云南省'},
  {name_cn:'丽江',cityId:20,province:'云南省'},
  {name_cn:'大理',cityId:21,province:'云南省'},
  {name_cn:'西双版纳',cityId:76,province:'云南省'},
  {name_cn:'拉萨',cityId:37,province:'西藏'},
  {name_cn:'兰州',cityId:32,province:'甘肃省'},
  {name_cn:'西宁',cityId:34,province:'青海省'},
  {name_cn:'银川',cityId:33,province:'宁夏'},
  {name_cn:'乌鲁木齐',cityId:36,province:'新疆'},
  {name_cn:'喀什',cityId:90,province:'新疆'},
  {name_cn:'阿勒泰',cityId:92,province:'新疆'},
];

// 已采集（从 MEMORY 已知）
const SKIP_CITIES = ['北京','上海','成都','杭州','厦门','桂林','丽江','大理','西安','三亚'];

const CHECKPOINT_FILE = path.join(DATA_DIR, 'ctrip_browser_checkpoint.json');
const OUTPUT_FILE = path.join(DATA_DIR, 'hotel_prices_ctrip_full.json');

function loadCheckpoint() {
  if (fs.existsSync(CHECKPOINT_FILE)) {
    return JSON.parse(fs.readFileSync(CHECKPOINT_FILE, 'utf-8'));
  }
  return { completed: [], results: [], successCount: 0, failCount: 0 };
}

function save(data) {
  fs.writeFileSync(CHECKPOINT_FILE, JSON.stringify(data, null, 2));
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(data.results, null, 2));
}

// 已有哈尔滨数据
const existingResults = [
  {name_cn:'哈尔滨',cityId:5,province:'黑龙江省',normalPrice:{min:100,avg:275,max:1343,count:31},holidayPrice:{min:100,avg:327,max:1104,count:27},premiumRate:18.9,coldScore:81.1}
];

async function extractPrices() {
  const result = await browser.evaluate(() => {
    const found = new Set();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    let node;
    while (node = walker.nextNode()) {
      const text = node.textContent;
      const matches = text.match(/¥\s*([\d,]+)/g);
      if (matches) {
        matches.forEach(m => {
          const num = parseInt(m.replace(/[¥,\s]/g, ''));
          if (num > 50 && num < 20000) found.add(num);
        });
      }
    }
    return [...found].sort((a, b) => a - b);
  });
  return result;
}

async function main() {
  const cp = loadCheckpoint();
  const completedSet = new Set(cp.completed);
  const results = cp.results.length > 0 ? cp.results : existingResults;
  const completedFromResults = new Set(results.map(r => r.name_cn));
  
  for (const c of completedFromResults) completedSet.add(c);
  for (const c of SKIP_CITIES) completedSet.add(c);
  
  const citiesToCrawl = PRIORITY_CITIES.filter(c => !completedSet.has(c.name_cn));
  
  console.log(`优先城市：${PRIORITY_CITIES.length}`);
  console.log(`已采集/跳过：${completedSet.size}`);
  console.log(`待采集：${citiesToCrawl.length}`);
  console.log('');
  
  for (let i = 0; i < citiesToCrawl.length; i++) {
    const city = citiesToCrawl[i];
    console.log(`\n[${i + 1}/${citiesToCrawl.length}] ${city.name_cn} (${city.province})`);
    console.log('-'.repeat(50));
    
    const cityId = city.cityId || city.name_cn;
    const normalUrl = `https://hotels.ctrip.com/hotels/list?city=${cityId}&${NORMAL}&v2_mod=83&v2_version=E`;
    const holidayUrl = `https://hotels.ctrip.com/hotels/list?city=${cityId}&${HOLIDAY}&v2_mod=83&v2_version=E`;
    
    try {
      // 非节假日
      console.log(`  📅 非节假日...`);
      await browser.navigate({ url: normalUrl });
      await new Promise(r => setTimeout(r, 8000));
      
      let normalPrices = await extractPrices();
      
      let normalData = null;
      if (normalPrices.length > 3) {
        const top20 = normalPrices.slice(0, 20);
        const avg = Math.round(top20.reduce((a, b) => a + b, 0) / top20.length);
        normalData = { min: normalPrices[0], avg, max: normalPrices[normalPrices.length - 1], count: normalPrices.length };
        console.log(`  💰 均价¥${normalData.avg} (${normalData.count}个)`);
      } else {
        console.log(`  ⚠️ 价格不足 (${normalPrices.length})，等 5 秒重试...`);
        await new Promise(r => setTimeout(r, 5000));
        normalPrices = await extractPrices();
        if (normalPrices.length > 3) {
          const top20 = normalPrices.slice(0, 20);
          const avg = Math.round(top20.reduce((a, b) => a + b, 0) / top20.length);
          normalData = { min: normalPrices[0], avg, max: normalPrices[normalPrices.length - 1], count: normalPrices.length };
          console.log(`  💰 均价¥${normalData.avg} (${normalData.count}个)`);
        } else {
          console.log(`  ❌ 无价格数据`);
        }
      }
      
      if (!normalData) {
        console.log(`  ⏳ 30 秒后继续...`);
        await new Promise(r => setTimeout(r, 30000));
        continue;
      }
      
      await new Promise(r => setTimeout(r, 3000));
      
      // 节假日
      console.log(`  📅 节假日...`);
      await browser.navigate({ url: holidayUrl });
      await new Promise(r => setTimeout(r, 8000));
      
      const holidayPrices = await extractPrices();
      
      let holidayData = null;
      let premiumRate = 0;
      let coldScore = 100;
      
      if (holidayPrices.length > 3) {
        const top20 = holidayPrices.slice(0, 20);
        const avg = Math.round(top20.reduce((a, b) => a + b, 0) / top20.length);
        holidayData = { min: holidayPrices[0], avg, max: holidayPrices[holidayPrices.length - 1], count: holidayPrices.length };
        console.log(`  💰 均价¥${holidayData.avg} (${holidayData.count}个)`);
        
        premiumRate = parseFloat((((holidayData.avg - normalData.avg) / normalData.avg) * 100).toFixed(1));
        coldScore = parseFloat(Math.max(0, Math.min(100, 100 - premiumRate)).toFixed(1));
      } else {
        console.log(`  ⚠️ 节假日价格不足`);
      }
      
      console.log(`  📊 溢价${premiumRate}% | Cold ${coldScore}`);
      
      results.push({
        name_cn: city.name_cn,
        cityId: city.cityId,
        province: city.province,
        normalPrice: normalData,
        holidayPrice: holidayData,
        premiumRate,
        coldScore,
      });
      
      completedSet.add(city.name_cn);
      save({ completed: [...completedSet], results, successCount: results.length, failCount: 0 });
      console.log(`  ✅ 已保存`);
      
    } catch (e) {
      console.log(`  ❌ 错误: ${e.message}`);
    }
    
    // 间隔 30-45 秒
    if (i < citiesToCrawl.length - 1) {
      const wait = 30000 + Math.random() * 15000;
      console.log(`\n⏳ 等 ${Math.round(wait / 1000)}秒...`);
      await new Promise(r => setTimeout(r, wait));
    }
  }
  
  console.log('\n' + '='.repeat(50));
  console.log('🎉 完成！');
  console.log(`共采集 ${results.length} 个城市`);
}

main().catch(console.error);
