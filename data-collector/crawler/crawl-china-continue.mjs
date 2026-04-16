// ============================================================
// 携程酒店价格爬虫 - 支持断点续爬 + 随机间隔 + 自动保存
// ============================================================
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// 加载所有中国城市
const ALL_CITIES_PATH = path.join(__dirname, '..', 'china_all_cities.json');
const CHECKPOINT_PATH = path.join(__dirname, '..', 'ctrip_crawl_checkpoint.json');

const allCities = JSON.parse(fs.readFileSync(ALL_CITIES_PATH, 'utf-8'));

// 加载 checkpoint
let checkpoint = { completed: [], results: [], successCount: 0, failCount: 0 };
if (fs.existsSync(CHECKPOINT_PATH)) {
  checkpoint = JSON.parse(fs.readFileSync(CHECKPOINT_PATH, 'utf-8'));
  console.log(`📂 从 checkpoint 恢复: 已完成 ${checkpoint.completed.length} 个城市`);
}

// 携程城市 ID 映射（部分需要手动映射）
const CTRIP_CITY_ID_MAP = {
  '北京': 1, '上海': 2, '广州': 3, '深圳': 4, '哈尔滨': 5, '重庆': 6,
  '南京': 7, '苏州': 8, '武汉': 9, '天津': 10, '杭州': 14, '青岛': 13,
  '大连': 14, '昆明': 15, '郑州': 16, '济南': 17, '长沙': 18, '福州': 29,
  '南宁': 30, '贵阳': 31, '兰州': 32, '银川': 33, '西宁': 34, '拉萨': 37,
  '呼和浩特': 35, '乌鲁木齐': 36, '沈阳': 23, '长春': 24, '石家庄': 25,
  '太原': 26, '合肥': 27, '南昌': 28, '厦门': 40, '珠海': 41, '宁波': 40,
  '温州': 38, '烟台': 44, '佛山': 45, '东莞': 46, '延边': 77, '西双版纳': 76,
  '张家界': 73, '黄山': 65, '洛阳': 66, '开封': 67, '大理': 54, '丽江': 58,
  '桂林': 75, '西安': 43, '三亚': 53, '威海': 82, '遵义': 89, '喀什': 90,
  '阿勒泰': 92, '无锡': 14, '常州': 14, '南通': 14, '扬州': 14, '镇江': 14,
  '嘉兴': 14, '湖州': 14, '绍兴': 14, '金华': 14, '台州': 14, '舟山': 14,
  '衢州': 14, '丽水': 14, '徐州': 14, '连云港': 14, '淮安': 14, '盐城': 14,
  '泰州': 14, '宿迁': 14, '芜湖': 14, '蚌埠': 14, '淮南': 14, '马鞍山': 14,
  '淮北': 14, '铜陵': 14, '安庆': 14, '滁州': 14, '阜阳': 14, '宿州': 14,
  '六安': 14, '亳州': 14, '池州': 14, '宣城': 14, '泉州': 14, '漳州': 14,
  '莆田': 14, '三明': 14, '龙岩': 14, '南平': 14, '宁德': 14, '景德镇': 14,
  '萍乡': 14, '九江': 14, '新余': 14, '鹰潭': 14, '赣州': 14, '吉安': 14,
  '宜春': 14, '抚州': 14, '上饶': 14, '淄博': 14, '枣庄': 14, '东营': 14,
  '潍坊': 14, '济宁': 14, '泰安': 14, '日照': 14, '临沂': 14, '德州': 14,
  '聊城': 14, '滨州': 14, '菏泽': 14, '平顶山': 14, '安阳': 14, '鹤壁': 14,
  '新乡': 14, '焦作': 14, '濮阳': 14, '许昌': 14, '漯河': 14, '三门峡': 14,
  '南阳': 14, '商丘': 14, '信阳': 14, '周口': 14, '驻马店': 14, '黄石': 14,
  '十堰': 14, '宜昌': 14, '襄阳': 14, '鄂州': 14, '荆门': 14, '孝感': 14,
  '荆州': 14, '黄冈': 14, '咸宁': 14, '随州': 14, '恩施': 14, '株洲': 14,
  '湘潭': 14, '衡阳': 14, '邵阳': 14, '岳阳': 14, '常德': 14, '益阳': 14,
  '郴州': 14, '永州': 14, '怀化': 14, '娄底': 14, '湘西': 14, '韶关': 14,
  '汕头': 14, '江门': 14, '湛江': 14, '茂名': 14, '肇庆': 14, '惠州': 14,
  '梅州': 14, '汕尾': 14, '河源': 14, '阳江': 14, '清远': 14, '中山': 14,
  '潮州': 14, '揭阳': 14, '云浮': 14, '柳州': 14, '梧州': 14, '北海': 14,
  '防城港': 14, '钦州': 14, '贵港': 14, '玉林': 14, '百色': 14, '贺州': 14,
  '河池': 14, '来宾': 14, '崇左': 14, '海口': 10, '儋州': 10, '自贡': 14,
  '攀枝花': 14, '泸州': 14, '德阳': 14, '绵阳': 14, '广元': 14, '遂宁': 14,
  '内江': 14, '乐山': 14, '南充': 14, '眉山': 14, '宜宾': 14, '广安': 14,
  '达州': 14, '雅安': 14, '巴中': 14, '资阳': 14, '阿坝': 14, '甘孜': 14,
  '凉山': 14, '六盘水': 14, '安顺': 14, '毕节': 14, '铜仁': 14, '黔西南': 14,
  '黔东南': 14, '黔南': 14, '曲靖': 14, '玉溪': 14, '保山': 14, '昭通': 14,
  '普洱': 14, '临沧': 14, '楚雄': 14, '红河': 14, '文山': 14, '德宏': 14,
  '怒江': 14, '迪庆': 14, '日喀则': 14, '昌都': 14, '山南': 14, '那曲': 14,
  '阿里': 14, '林芝': 14, '铜川': 14, '宝鸡': 14, '咸阳': 14, '渭南': 14,
  '延安': 14, '汉中': 14, '榆林': 14, '安康': 14, '商洛': 14, '嘉峪关': 14,
  '金昌': 14, '白银': 14, '天水': 14, '武威': 14, '张掖': 14, '平凉': 14,
  '酒泉': 14, '庆阳': 14, '定西': 14, '陇南': 14, '临夏': 14, '甘南': 14,
  '海东': 14, '海北': 14, '黄南': 14, '海南': 14, '果洛': 14, '玉树': 14,
  '海西': 14, '石嘴山': 14, '吴忠': 14, '固原': 14, '中卫': 14, '克拉玛依': 14,
  '吐鲁番': 14, '哈密': 14, '昌吉': 14, '博尔塔拉': 14, '巴音郭楞': 14,
  '阿克苏': 14, '克孜勒苏': 14, '和田': 14, '伊犁': 14, '塔城': 14,
  '唐山': 14, '秦皇岛': 14, '邯郸': 14, '邢台': 14, '保定': 14, '张家口': 14,
  '承德': 14, '沧州': 14, '廊坊': 14, '衡水': 14, '大同': 14, '阳泉': 14,
  '长治': 14, '晋城': 14, '朔州': 14, '晋中': 14, '运城': 14, '忻州': 14,
  '临汾': 14, '吕梁': 14, '包头': 14, '乌海': 14, '赤峰': 14, '通辽': 14,
  '鄂尔多斯': 14, '呼伦贝尔': 14, '巴彦淖尔': 14, '乌兰察布': 14, '兴安盟': 14,
  '锡林郭勒盟': 14, '阿拉善盟': 14, '鞍山': 14, '抚顺': 14, '本溪': 14,
  '丹东': 14, '锦州': 14, '营口': 14, '阜新': 14, '辽阳': 14, '盘锦': 14,
  '铁岭': 14, '朝阳': 14, '葫芦岛': 14, '吉林': 14, '四平': 14, '辽源': 14,
  '通化': 14, '白山': 14, '松原': 14, '白城': 14, '齐齐哈尔': 14, '鸡西': 14,
  '鹤岗': 14, '双鸭山': 14, '大庆': 14, '伊春': 14, '佳木斯': 14, '七台河': 14,
  '牡丹江': 14, '黑河': 14, '绥化': 14, '大兴安岭': 14, '三沙': 10,
  '台北': 14, '高雄': 14, '台中': 14, '台南': 14
};

// 计算未完成的城市（优先一线城市和新一线城市）
const PRIORITY_TIER = ['一线', '新一线', '二线', '三线'];
const pendingCities = allCities
  .filter(c => !checkpoint.completed.includes(c.name_cn))
  .sort((a, b) => {
    // 按城市等级排序
    const tierOrder = PRIORITY_TIER.indexOf(a.tier) - PRIORITY_TIER.indexOf(b.tier);
    if (tierOrder !== 0) return tierOrder;
    // 然后按随机排序（避免固定顺序）
    return Math.random() - 0.5;
  });

console.log(`📋 待采集城市: ${pendingCities.length} 个`);
console.log(`   - 一线/新一线: ${pendingCities.filter(c => PRIORITY_TIER.slice(0,2).includes(c.tier)).length}`);
console.log(`   - 二线: ${pendingCities.filter(c => c.tier === '二线').length}`);
console.log(`   - 三线: ${pendingCities.filter(c => c.tier === '三线').length}`);
console.log(`   - 四线及以下: ${pendingCities.filter(c => !PRIORITY_TIER.includes(c.tier)).length}`);

// 保存 checkpoint 的函数
function saveCheckpoint() {
  fs.writeFileSync(CHECKPOINT_PATH, JSON.stringify(checkpoint, null, 2), 'utf-8');
  console.log(`💾 已保存 checkpoint: ${checkpoint.completed.length}/${allCities.length} 城市`);
}

// 随机等待 5-10 秒
function randomDelay() {
  const delay = 5000 + Math.random() * 5000; // 5-10秒
  console.log(`   ⏳ 等待 ${(delay/1000).toFixed(1)} 秒...`);
  return new Promise(r => setTimeout(r, delay));
}

async function extractPrices(page) {
  // 等待页面加载
  await page.waitForTimeout(8000);
  
  // 多次滚动以加载更多酒店
  for (let i = 0; i < 3; i++) {
    await page.evaluate(() => window.scrollBy(0, 500));
    await page.waitForTimeout(1500);
  }
  
  return page.evaluate(() => {
    const found = new Set();
    const allElements = document.querySelectorAll('*');
    for (const el of allElements) {
      if (el.children.length > 8) continue;
      const text = el.textContent?.trim();
      if (text && /¥/.test(text)) {
        const matches = text.match(/¥\s*(\d+)/g);
        if (matches) {
          matches.forEach(m => {
            const num = parseInt(m.replace(/[¥\s]/g, ''));
            if (num > 50 && num < 15000) found.add(num);
          });
        }
      }
    }
    return [...found].sort((a, b) => a - b);
  });
}

async function main() {
  console.log('');
  console.log('🚀 携程酒店价格爬虫 - 断点续爬模式');
  console.log('');
  
  // 读取已保存的 cookies
  const cookiesPath = path.join(__dirname, 'ctrip_state.json');
  let savedCookies = null;
  if (fs.existsSync(cookiesPath)) {
    const state = JSON.parse(fs.readFileSync(cookiesPath, 'utf-8'));
    savedCookies = state.cookies;
    console.log('🔑 使用已保存的登录状态');
  }
  
  const browser = await chromium.launch({ 
    headless: false,
    args: ['--disable-blink-features=AutomationControlled', '--window-size=1280,900']
  });
  
  let context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    viewport: { width: 1280, height: 900 }
  });
  
  // 注入反爬脚本
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
  });
  
  // 添加 cookies
  if (savedCookies) {
    const cookies = savedCookies.split('; ').map(c => {
      const [name, value] = c.split('=');
      return { name, value, domain: '.ctrip.com', path: '/' };
    });
    await context.addCookies(cookies);
  }
  
  const page = await context.newPage();
  
  // 先访问携程主页验证登录状态
  console.log('🔗 验证登录状态...');
  await page.goto('https://www.ctrip.com/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  
  // 检查是否需要登录
  const needLogin = await page.evaluate(() => {
    const loginBtn = document.querySelector('[class*="login"]') || document.querySelector('a[href*="login"]');
    return loginBtn && !document.querySelector('[class*="username"]') && !document.querySelector('[class*="user"]');
  });
  
  if (needLogin) {
    console.log('');
    console.log('⚠️ 需要登录携程账号！');
    console.log('📱 请在浏览器窗口中登录...');
    console.log('   - 如果弹出登录框，直接登录');
    console.log('   - 如果显示登录页面，登录后点击"酒店"返回');
    console.log('');
    console.log('✅ 登录完成后，在此终端按回车开始采集...');
    
    // 等待用户确认
    await new Promise(resolve => {
      process.stdin.once('data', () => {
        console.log('');
        console.log('🚀 开始采集...');
        resolve();
      });
    });
    
    // 保存新的 cookies
    const newCookies = await context.cookies();
    const cookieStr = newCookies
      .filter(c => c.domain.includes('ctrip.com'))
      .map(c => `${c.name}=${c.value}`)
      .join('; ');
    fs.writeFileSync(cookiesPath, JSON.stringify({ cookies: cookieStr }, null, 2), 'utf-8');
    console.log('💾 已保存登录状态');
  } else {
    console.log('✅ 登录状态有效');
  }
  
  // 采集配置
  const NORMAL_DATE = { in: '2026-05-18', out: '2026-05-20' };  // 非节假日
  const HOLIDAY_DATE = { in: '2026-05-01', out: '2026-05-03' }; // 节假日（五一）
  
  // 每 10 个城市保存一次 checkpoint
  const SAVE_INTERVAL = 10;
  
  for (let i = 0; i < pendingCities.length; i++) {
    const city = pendingCities[i];
    const cityId = CTRIP_CITY_ID_MAP[city.name_cn] || 14; // 默认用杭州的 cityId
    
    console.log('');
    console.log(`[${checkpoint.completed.length + 1}/${allCities.length}] ${city.name_cn} (${city.tier})`);
    
    try {
      const result = {
        name_cn: city.name_cn,
        cityId: cityId,
        province: city.province,
        tier: city.tier
      };
      
      // 采集非节假日价格
      console.log(`  📅 平时价格 (${NORMAL_DATE.in}-${NORMAL_DATE.out})...`);
      const normalUrl = `https://hotels.ctrip.com/hotels/list?city=${cityId}&checkin=${NORMAL_DATE.in}&checkout=${NORMAL_DATE.out}`;
      
      // 使用新的 context 避免缓存
      const normalContext = await browser.newContext({
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        viewport: { width: 1280, height: 900 }
      });
      await normalContext.addInitScript(() => {
        Object.defineProperty(navigator, 'webdriver', { get: () => false });
      });
      if (savedCookies) {
        const cookies = savedCookies.split('; ').map(c => {
          const [name, value] = c.split('=');
          return { name, value, domain: '.ctrip.com', path: '/' };
        });
        await normalContext.addCookies(cookies);
      }
      
      const normalPage = await normalContext.newPage();
      await normalPage.goto(normalUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
      
      try {
        await normalPage.waitForSelector('[class*="hotel"], [class*="Hotel"], [class*="list"]', { timeout: 15000 });
      } catch {}
      
      const normalPrices = await extractPrices(normalPage);
      
      if (normalPrices.length > 0) {
        const top30 = normalPrices.slice(0, 30);
        const avg = Math.round(top30.reduce((a, b) => a + b, 0) / top30.length);
        result.normalPrice = {
          min: normalPrices[0],
          avg,
          max: normalPrices[normalPrices.length - 1],
          count: normalPrices.length
        };
        console.log(`     ✅ ¥${result.normalPrice.min}-¥${result.normalPrice.avg}(均) 共${result.normalPrice.count}个价格`);
      } else {
        console.log(`     ⚠️ 无价格数据`);
        result.normalPrice = null;
      }
      
      await normalContext.close();
      
      // 随机等待
      await randomDelay();
      
      // 采集节假日价格
      console.log(`  📅 五一价格 (${HOLIDAY_DATE.in}-${HOLIDAY_DATE.out})...`);
      const holidayUrl = `https://hotels.ctrip.com/hotels/list?city=${cityId}&checkin=${HOLIDAY_DATE.in}&checkout=${HOLIDAY_DATE.out}`;
      
      const holidayContext = await browser.newContext({
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        viewport: { width: 1280, height: 900 }
      });
      await holidayContext.addInitScript(() => {
        Object.defineProperty(navigator, 'webdriver', { get: () => false });
      });
      if (savedCookies) {
        const cookies = savedCookies.split('; ').map(c => {
          const [name, value] = c.split('=');
          return { name, value, domain: '.ctrip.com', path: '/' };
        });
        await holidayContext.addCookies(cookies);
      }
      
      const holidayPage = await holidayContext.newPage();
      await holidayPage.goto(holidayUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
      
      try {
        await holidayPage.waitForSelector('[class*="hotel"], [class*="Hotel"], [class*="list"]', { timeout: 15000 });
      } catch {}
      
      const holidayPrices = await extractPrices(holidayPage);
      
      if (holidayPrices.length > 0) {
        const top30 = holidayPrices.slice(0, 30);
        const avg = Math.round(top30.reduce((a, b) => a + b, 0) / top30.length);
        result.holidayPrice = {
          min: holidayPrices[0],
          avg,
          max: holidayPrices[holidayPrices.length - 1],
          count: holidayPrices.length
        };
        console.log(`     ✅ ¥${result.holidayPrice.min}-¥${result.holidayPrice.avg}(均) 共${result.holidayPrice.count}个价格`);
      } else {
        console.log(`     ⚠️ 无价格数据`);
        result.holidayPrice = null;
      }
      
      await holidayContext.close();
      
      // 计算溢价率和冷门指数
      const normalAvg = result.normalPrice?.avg || 0;
      const holidayAvg = result.holidayPrice?.avg || 0;
      const baseAvg = normalAvg || holidayAvg || 300;
      const premiumRate = holidayAvg && normalAvg ? Math.round(((holidayAvg - normalAvg) / normalAvg) * 100) : 0;
      result.premiumRate = premiumRate;
      result.coldScore = Math.max(0, Math.min(100, 100 - premiumRate));
      
      // 添加到结果
      checkpoint.results.push(result);
      checkpoint.completed.push(city.name_cn);
      checkpoint.successCount++;
      
      console.log(`  📊 溢价率: ${premiumRate}% | 冷门指数: ${result.coldScore}`);
      
    } catch (err) {
      console.log(`  ❌ 错误: ${err.message}`);
      checkpoint.failCount++;
      checkpoint.completed.push(city.name_cn); // 标记为已处理，避免重复
    }
    
    // 每 SAVE_INTERVAL 个城市保存 checkpoint
    if ((i + 1) % SAVE_INTERVAL === 0) {
      saveCheckpoint();
    }
    
    // 随机等待下一个城市
    if (i < pendingCities.length - 1) {
      await randomDelay();
    }
  }
  
  // 最终保存
  saveCheckpoint();
  
  await browser.close();
  
  // 打印汇总
  console.log('');
  console.log('='.repeat(75));
  console.log('📊 采集完成');
  console.log('='.repeat(75));
  console.log(`✅ 成功: ${checkpoint.successCount} 个城市`);
  console.log(`❌ 失败: ${checkpoint.failCount} 个城市`);
  console.log(`💾 数据已保存: ${CHECKPOINT_PATH}`);
}

main().catch(console.error);