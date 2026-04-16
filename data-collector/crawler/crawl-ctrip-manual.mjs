// 携程酒店爬虫 - 用户登录后模拟人工采集
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..');

const HOLIDAY_CHECKIN = '2026-05-01';
const HOLIDAY_CHECKOUT = '2026-05-03';
const NORMAL_CHECKIN = '2026-05-18';
const NORMAL_CHECKOUT = '2026-05-20';

// 全量城市列表
const ALL_CITIES = [
  {name_cn:'天津',cityId:5},{name_cn:'重庆',cityId:6},{name_cn:'石家庄',cityId:25},
  {name_cn:'唐山',cityId:null},{name_cn:'秦皇岛',cityId:79},{name_cn:'邯郸',cityId:null},
  {name_cn:'邢台',cityId:null},{name_cn:'保定',cityId:null},{name_cn:'张家口',cityId:null},
  {name_cn:'承德',cityId:80},{name_cn:'沧州',cityId:null},{name_cn:'廊坊',cityId:null},
  {name_cn:'衡水',cityId:null},{name_cn:'太原',cityId:26},{name_cn:'大同',cityId:98},
  {name_cn:'阳泉',cityId:null},{name_cn:'长治',cityId:null},{name_cn:'晋城',cityId:null},
  {name_cn:'朔州',cityId:null},{name_cn:'晋中',cityId:null},{name_cn:'运城',cityId:null},
  {name_cn:'忻州',cityId:null},{name_cn:'临汾',cityId:null},{name_cn:'吕梁',cityId:null},
  {name_cn:'呼和浩特',cityId:35},{name_cn:'包头',cityId:null},{name_cn:'乌海',cityId:null},
  {name_cn:'赤峰',cityId:null},{name_cn:'通辽',cityId:null},{name_cn:'鄂尔多斯',cityId:null},
  {name_cn:'呼伦贝尔',cityId:95},{name_cn:'巴彦淖尔',cityId:null},{name_cn:'乌兰察布',cityId:null},
  {name_cn:'兴安盟',cityId:null},{name_cn:'锡林郭勒盟',cityId:null},{name_cn:'阿拉善盟',cityId:null},
  {name_cn:'沈阳',cityId:23},{name_cn:'大连',cityId:14},{name_cn:'鞍山',cityId:null},
  {name_cn:'抚顺',cityId:null},{name_cn:'本溪',cityId:null},{name_cn:'丹东',cityId:78},
  {name_cn:'锦州',cityId:null},{name_cn:'营口',cityId:null},{name_cn:'阜新',cityId:null},
  {name_cn:'辽阳',cityId:null},{name_cn:'盘锦',cityId:null},{name_cn:'铁岭',cityId:null},
  {name_cn:'朝阳',cityId:null},{name_cn:'葫芦岛',cityId:null},
  {name_cn:'长春',cityId:24},{name_cn:'吉林',cityId:null},{name_cn:'四平',cityId:null},
  {name_cn:'辽源',cityId:null},{name_cn:'通化',cityId:null},{name_cn:'白山',cityId:null},
  {name_cn:'松原',cityId:null},{name_cn:'白城',cityId:null},{name_cn:'延边',cityId:77},
  {name_cn:'哈尔滨',cityId:22},{name_cn:'齐齐哈尔',cityId:null},{name_cn:'鸡西',cityId:null},
  {name_cn:'鹤岗',cityId:null},{name_cn:'双鸭山',cityId:null},{name_cn:'大庆',cityId:null},
  {name_cn:'伊春',cityId:null},{name_cn:'佳木斯',cityId:null},{name_cn:'七台河',cityId:null},
  {name_cn:'牡丹江',cityId:null},{name_cn:'黑河',cityId:94},{name_cn:'绥化',cityId:null},
  {name_cn:'大兴安岭',cityId:null},{name_cn:'南京',cityId:7},{name_cn:'无锡',cityId:null},
  {name_cn:'徐州',cityId:null},{name_cn:'常州',cityId:null},{name_cn:'苏州',cityId:8},
  {name_cn:'南通',cityId:null},{name_cn:'连云港',cityId:null},{name_cn:'淮安',cityId:null},
  {name_cn:'盐城',cityId:null},{name_cn:'扬州',cityId:null},{name_cn:'镇江',cityId:null},
  {name_cn:'泰州',cityId:null},{name_cn:'宿迁',cityId:null},
  {name_cn:'宁波',cityId:null},{name_cn:'温州',cityId:38},{name_cn:'嘉兴',cityId:null},
  {name_cn:'湖州',cityId:null},{name_cn:'绍兴',cityId:null},{name_cn:'金华',cityId:null},
  {name_cn:'衢州',cityId:null},{name_cn:'舟山',cityId:null},{name_cn:'台州',cityId:null},
  {name_cn:'丽水',cityId:null},{name_cn:'合肥',cityId:27},{name_cn:'芜湖',cityId:null},
  {name_cn:'蚌埠',cityId:null},{name_cn:'淮南',cityId:null},{name_cn:'马鞍山',cityId:null},
  {name_cn:'淮北',cityId:null},{name_cn:'铜陵',cityId:null},{name_cn:'安庆',cityId:null},
  {name_cn:'黄山',cityId:65},{name_cn:'滁州',cityId:null},{name_cn:'阜阳',cityId:null},
  {name_cn:'宿州',cityId:null},{name_cn:'六安',cityId:null},{name_cn:'亳州',cityId:null},
  {name_cn:'池州',cityId:null},{name_cn:'宣城',cityId:null},
  {name_cn:'福州',cityId:29},{name_cn:'莆田',cityId:null},{name_cn:'三明',cityId:null},
  {name_cn:'泉州',cityId:null},{name_cn:'漳州',cityId:null},{name_cn:'南平',cityId:null},
  {name_cn:'龙岩',cityId:null},{name_cn:'宁德',cityId:null},
  {name_cn:'南昌',cityId:28},{name_cn:'景德镇',cityId:87},{name_cn:'萍乡',cityId:null},
  {name_cn:'九江',cityId:86},{name_cn:'新余',cityId:null},{name_cn:'鹰潭',cityId:null},
  {name_cn:'赣州',cityId:null},{name_cn:'吉安',cityId:null},{name_cn:'宜春',cityId:null},
  {name_cn:'抚州',cityId:null},{name_cn:'上饶',cityId:88},
  {name_cn:'济南',cityId:17},{name_cn:'青岛',cityId:13},{name_cn:'淄博',cityId:null},
  {name_cn:'枣庄',cityId:null},{name_cn:'东营',cityId:null},{name_cn:'烟台',cityId:44},
  {name_cn:'潍坊',cityId:null},{name_cn:'济宁',cityId:null},{name_cn:'泰安',cityId:84},
  {name_cn:'威海',cityId:82},{name_cn:'日照',cityId:83},{name_cn:'临沂',cityId:null},
  {name_cn:'德州',cityId:null},{name_cn:'聊城',cityId:null},{name_cn:'滨州',cityId:null},
  {name_cn:'菏泽',cityId:null},{name_cn:'郑州',cityId:16},{name_cn:'开封',cityId:67},
  {name_cn:'洛阳',cityId:66},{name_cn:'平顶山',cityId:null},{name_cn:'安阳',cityId:null},
  {name_cn:'鹤壁',cityId:null},{name_cn:'新乡',cityId:null},{name_cn:'焦作',cityId:70},
  {name_cn:'濮阳',cityId:null},{name_cn:'许昌',cityId:null},{name_cn:'漯河',cityId:null},
  {name_cn:'三门峡',cityId:null},{name_cn:'南阳',cityId:null},{name_cn:'商丘',cityId:null},
  {name_cn:'信阳',cityId:null},{name_cn:'周口',cityId:null},{name_cn:'驻马店',cityId:null},
  {name_cn:'武汉',cityId:9},{name_cn:'黄石',cityId:null},{name_cn:'十堰',cityId:null},
  {name_cn:'宜昌',cityId:71},{name_cn:'襄阳',cityId:72},{name_cn:'鄂州',cityId:null},
  {name_cn:'荆门',cityId:null},{name_cn:'孝感',cityId:null},{name_cn:'荆州',cityId:null},
  {name_cn:'黄冈',cityId:null},{name_cn:'咸宁',cityId:null},{name_cn:'随州',cityId:null},
  {name_cn:'恩施',cityId:null},{name_cn:'长沙',cityId:18},{name_cn:'株洲',cityId:null},
  {name_cn:'湘潭',cityId:null},{name_cn:'衡阳',cityId:null},{name_cn:'邵阳',cityId:null},
  {name_cn:'岳阳',cityId:null},{name_cn:'常德',cityId:null},{name_cn:'张家界',cityId:73},
  {name_cn:'益阳',cityId:null},{name_cn:'郴州',cityId:null},{name_cn:'永州',cityId:null},
  {name_cn:'怀化',cityId:null},{name_cn:'娄底',cityId:null},{name_cn:'湘西',cityId:null},
  {name_cn:'广州',cityId:3},{name_cn:'深圳',cityId:4},{name_cn:'珠海',cityId:41},
  {name_cn:'汕头',cityId:null},{name_cn:'佛山',cityId:45},{name_cn:'韶关',cityId:null},
  {name_cn:'湛江',cityId:null},{name_cn:'肇庆',cityId:null},{name_cn:'江门',cityId:null},
  {name_cn:'茂名',cityId:null},{name_cn:'惠州',cityId:null},{name_cn:'梅州',cityId:null},
  {name_cn:'汕尾',cityId:null},{name_cn:'河源',cityId:null},{name_cn:'阳江',cityId:null},
  {name_cn:'清远',cityId:null},{name_cn:'东莞',cityId:46},{name_cn:'中山',cityId:null},
  {name_cn:'潮州',cityId:null},{name_cn:'揭阳',cityId:null},{name_cn:'云浮',cityId:null},
  {name_cn:'南宁',cityId:30},{name_cn:'柳州',cityId:null},{name_cn:'梧州',cityId:null},
  {name_cn:'北海',cityId:null},{name_cn:'防城港',cityId:null},{name_cn:'钦州',cityId:null},
  {name_cn:'贵港',cityId:null},{name_cn:'玉林',cityId:null},{name_cn:'百色',cityId:null},
  {name_cn:'贺州',cityId:null},{name_cn:'河池',cityId:null},{name_cn:'来宾',cityId:null},
  {name_cn:'崇左',cityId:null},{name_cn:'海口',cityId:null},{name_cn:'三沙',cityId:null},
  {name_cn:'儋州',cityId:null},{name_cn:'文昌',cityId:null},{name_cn:'琼海',cityId:null},
  {name_cn:'万宁',cityId:null},{name_cn:'自贡',cityId:null},{name_cn:'攀枝花',cityId:null},
  {name_cn:'泸州',cityId:null},{name_cn:'德阳',cityId:null},{name_cn:'绵阳',cityId:null},
  {name_cn:'广元',cityId:null},{name_cn:'遂宁',cityId:null},{name_cn:'内江',cityId:null},
  {name_cn:'乐山',cityId:null},{name_cn:'南充',cityId:null},{name_cn:'眉山',cityId:null},
  {name_cn:'宜宾',cityId:null},{name_cn:'广安',cityId:null},{name_cn:'达州',cityId:null},
  {name_cn:'雅安',cityId:null},{name_cn:'巴中',cityId:null},{name_cn:'资阳',cityId:null},
  {name_cn:'阿坝',cityId:null},{name_cn:'甘孜',cityId:null},{name_cn:'凉山',cityId:null},
  {name_cn:'贵阳',cityId:31},{name_cn:'六盘水',cityId:null},{name_cn:'遵义',cityId:89},
  {name_cn:'安顺',cityId:null},{name_cn:'毕节',cityId:null},{name_cn:'铜仁',cityId:null},
  {name_cn:'黔西南',cityId:null},{name_cn:'黔东南',cityId:null},{name_cn:'黔南',cityId:null},
  {name_cn:'昆明',cityId:15},{name_cn:'曲靖',cityId:null},{name_cn:'玉溪',cityId:null},
  {name_cn:'保山',cityId:null},{name_cn:'昭通',cityId:null},{name_cn:'普洱',cityId:null},
  {name_cn:'临沧',cityId:null},{name_cn:'楚雄',cityId:null},{name_cn:'红河',cityId:null},
  {name_cn:'文山',cityId:null},{name_cn:'西双版纳',cityId:76},{name_cn:'迪庆',cityId:null},
  {name_cn:'怒江',cityId:null},{name_cn:'德宏',cityId:null},{name_cn:'拉萨',cityId:37},
  {name_cn:'日喀则',cityId:null},{name_cn:'昌都',cityId:null},{name_cn:'林芝',cityId:null},
  {name_cn:'山南',cityId:null},{name_cn:'那曲',cityId:null},{name_cn:'阿里',cityId:null},
  {name_cn:'兰州',cityId:32},{name_cn:'嘉峪关',cityId:null},{name_cn:'金昌',cityId:null},
  {name_cn:'白银',cityId:null},{name_cn:'天水',cityId:null},{name_cn:'武威',cityId:null},
  {name_cn:'张掖',cityId:null},{name_cn:'平凉',cityId:null},{name_cn:'酒泉',cityId:null},
  {name_cn:'庆阳',cityId:null},{name_cn:'定西',cityId:null},{name_cn:'陇南',cityId:null},
  {name_cn:'临夏',cityId:null},{name_cn:'甘南',cityId:null},{name_cn:'西宁',cityId:34},
  {name_cn:'海东',cityId:null},{name_cn:'海北',cityId:null},{name_cn:'黄南',cityId:null},
  {name_cn:'海南',cityId:null},{name_cn:'果洛',cityId:null},{name_cn:'玉树',cityId:null},
  {name_cn:'海西',cityId:null},{name_cn:'银川',cityId:33},{name_cn:'石嘴山',cityId:null},
  {name_cn:'吴忠',cityId:null},{name_cn:'固原',cityId:null},{name_cn:'中卫',cityId:null},
  {name_cn:'乌鲁木齐',cityId:36},{name_cn:'克拉玛依',cityId:105},{name_cn:'吐鲁番',cityId:103},
  {name_cn:'哈密',cityId:112},{name_cn:'昌吉',cityId:111},{name_cn:'博尔塔拉',cityId:null},
  {name_cn:'巴音郭楞',cityId:null},{name_cn:'阿克苏',cityId:106},{name_cn:'克孜勒苏',cityId:null},
  {name_cn:'喀什',cityId:90},{name_cn:'和田',cityId:110},{name_cn:'伊犁',cityId:null},
  {name_cn:'塔城',cityId:109},{name_cn:'阿勒泰',cityId:92},
];

// 已采集城市（跳过）
const SKIP_CITIES = ['北京','上海','成都','杭州','厦门','桂林','丽江','大理','西安','三亚'];

const CHECKPOINT_FILE = path.join(DATA_DIR, 'ctrip_crawl_checkpoint.json');
const OUTPUT_FILE = path.join(DATA_DIR, 'hotel_prices_ctrip_full.json');

function loadCheckpoint() {
  if (fs.existsSync(CHECKPOINT_FILE)) {
    return JSON.parse(fs.readFileSync(CHECKPOINT_FILE, 'utf-8'));
  }
  return { completed: [], results: [], successCount: 0, failCount: 0 };
}

function saveCheckpoint(cp) {
  fs.writeFileSync(CHECKPOINT_FILE, JSON.stringify(cp, null, 2));
}

function saveResults(results) {
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(results, null, 2));
}

// 模拟人工随机延迟
function humanDelay(min = 2000, max = 5000) {
  const delay = min + Math.random() * (max - min);
  return new Promise(r => setTimeout(r, delay));
}

// 提取价格
async function extractPrices(page) {
  try {
    await page.waitForTimeout(8000);
    
    const prices = await page.evaluate(() => {
      const found = new Set();
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
      let node;
      while (node = walker.nextNode()) {
        const text = node.textContent;
        const matches = text.match(/¥\s*(\d+)/g);
        if (matches) {
          matches.forEach(m => {
            const num = parseInt(m.replace(/¥/g, ''));
            if (num > 50 && num < 20000) found.add(num);
          });
        }
      }
      return [...found].sort((a, b) => a - b);
    });
    
    return prices;
  } catch {
    return [];
  }
}

async function main() {
  console.log('='.repeat(70));
  console.log('🐴 携程酒店爬虫 - 模拟人工采集');
  console.log('='.repeat(70));
  console.log('请先在浏览器中登录携程账号！');
  console.log('登录后在控制台按回车开始采集...');
  console.log('');
  
  const checkpoint = loadCheckpoint();
  const completedSet = new Set(checkpoint.completed);
  const results = checkpoint.results || [];
  
  const citiesToCrawl = ALL_CITIES.filter(c => {
    if (SKIP_CITIES.includes(c.name_cn)) return false;
    if (completedSet.has(c.name_cn)) return false;
    return true;
  });
  
  console.log(`待采集城市：${citiesToCrawl.length} 个`);
  console.log(`已采集：${checkpoint.completed.length} 个`);
  console.log('');
  
  // 启动浏览器（真实窗口）
  const browser = await chromium.launch({ 
    headless: false,
    args: ['--disable-blink-features=AutomationControlled', '--window-size=1280,900']
  });
  
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    viewport: { width: 1280, height: 900 },
    locale: 'zh-CN',
  });
  
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
    window.chrome = { runtime: {} };
  });
  
  const page = await context.newPage();
  
  // 先打开携程让用户登录
  console.log('🔗 打开携程首页，请手动登录...');
  await page.goto('https://www.ctrip.com/', { waitUntil: 'domcontentloaded', timeout: 20000 });
  console.log('请在浏览器中登录携程账号，登录完成后在此窗口按回车...');
  
  // 等待用户按回车
  await new Promise((resolve) => {
    process.stdin.once('data', () => resolve());
  });
  
  console.log('✅ 开始采集！');
  
  let successCount = checkpoint.successCount || 0;
  let failCount = checkpoint.failCount || 0;
  
  for (let i = 0; i < citiesToCrawl.length; i++) {
    const city = citiesToCrawl[i];
    console.log(`\n[${i + 1}/${citiesToCrawl.length}] ${city.name_cn} (${city.province || ''})`);
    console.log('-'.repeat(60));
    
    // 构造 URL
    let url;
    if (city.cityId) {
      url = `https://hotels.ctrip.com/hotels/list?city=${city.cityId}&checkin=2026-05-18&checkout=2026-05-20`;
    } else {
      // 没有 cityId 的用搜索
      url = `https://hotels.ctrip.com/hotels/list?keyword=${encodeURIComponent(city.name_cn)}&checkin=2026-05-18&checkout=2026-05-20`;
    }
    
    console.log(`  🔗 ${url}`);
    
    try {
      // 非节假日
      console.log(`  📅 非节假日 (2026-05-18)`);
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.waitForTimeout(5000);
      
      // 尝试关闭弹窗
      try { await page.click('text=我知道了'); } catch {}
      try { await page.click('.close'); } catch {}
      
      const normalPrices = await extractPrices(page);
      
      let normalData = null;
      if (normalPrices.length > 0) {
        const top20 = normalPrices.slice(0, 20);
        const avg = Math.round(top20.reduce((a, b) => a + b, 0) / top20.length);
        normalData = { min: normalPrices[0], avg, max: normalPrices[normalPrices.length - 1], count: normalPrices.length };
        console.log(`  💰 非节假日：¥${normalData.avg} (¥${normalData.min}-¥${normalData.max}, ${normalData.count}个价格)`);
      } else {
        console.log(`  ⚠️ 非节假日无价格数据`);
      }
      
      // 模拟人工：随机滚动、停留
      await humanDelay(2000, 4000);
      
      // 节假日
      const holidayUrl = url.replace('checkin=2026-05-18', 'checkin=2026-05-01').replace('checkout=2026-05-20', 'checkout=2026-05-03');
      console.log(`  📅 节假日 (2026-05-01)`);
      await page.goto(holidayUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.waitForTimeout(5000);
      
      try { await page.click('text=我知道了'); } catch {}
      try { await page.click('.close'); } catch {}
      
      const holidayPrices = await extractPrices(page);
      
      let holidayData = null;
      let premiumRate = 0;
      let coldScore = 100;
      
      if (holidayPrices.length > 0) {
        const top20 = holidayPrices.slice(0, 20);
        const avg = Math.round(top20.reduce((a, b) => a + b, 0) / top20.length);
        holidayData = { min: holidayPrices[0], avg, max: holidayPrices[holidayPrices.length - 1], count: holidayPrices.length };
        console.log(`  💰 节假日：¥${holidayData.avg} (¥${holidayData.min}-¥${holidayData.max}, ${holidayData.count}个价格)`);
        
        if (normalData) {
          premiumRate = parseFloat((((holidayData.avg - normalData.avg) / normalData.avg) * 100).toFixed(1));
          coldScore = parseFloat(Math.max(0, Math.min(100, 100 - premiumRate)).toFixed(1));
        }
      } else {
        console.log(`  ⚠️ 节假日无价格数据`);
      }
      
      console.log(`  📊 溢价率：${premiumRate}%, Cold Score: ${coldScore}`);
      
      results.push({
        name_cn: city.name_cn,
        cityId: city.cityId,
        normalPrice: normalData,
        holidayPrice: holidayData,
        premiumRate,
        coldScore,
      });
      
      successCount++;
      checkpoint.completed.push(city.name_cn);
      checkpoint.results = results;
      checkpoint.successCount = successCount;
      checkpoint.failCount = failCount;
      saveCheckpoint(checkpoint);
      
      // 每 10 个城市保存完整结果
      if ((i + 1) % 10 === 0) {
        saveResults(results);
        console.log(`\n📦 已保存中间结果 (${successCount} 成功, ${failCount} 失败)`);
      }
      
    } catch (e) {
      console.log(`  ❌ 错误: ${e.message}`);
      failCount++;
      checkpoint.failCount = failCount;
      saveCheckpoint(checkpoint);
    }
    
    // 模拟人工间隔：30-60 秒随机
    if (i < citiesToCrawl.length - 1) {
      const waitTime = 30000 + Math.random() * 30000;
      console.log(`\n⏳ 等待 ${Math.round(waitTime / 1000)}秒后继续...`);
      await new Promise(r => setTimeout(r, waitTime));
    }
  }
  
  await browser.close();
  
  console.log('\n' + '='.repeat(70));
  console.log('🎉 采集完成！');
  console.log(`成功：${successCount}，失败：${failCount}`);
  
  saveResults(results);
}

main().catch(console.error);
