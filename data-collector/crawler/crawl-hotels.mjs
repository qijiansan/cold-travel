// ============================================================
// 去哪儿网酒店价格爬虫 - 节假日 vs 非节假日对比
// ============================================================
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// 第一批测试城市（20个热门旅游目的地）
const CITIES = [
  { name: '三亚', pinyin: 'sanya' },
  { name: '上海', pinyin: 'shanghai' },
  { name: '北京', pinyin: 'beijing' },
  { name: '成都', pinyin: 'chengdu' },
  { name: '杭州', pinyin: 'hangzhou' },
  { name: '厦门', pinyin: 'xiamen' },
  { name: '桂林', pinyin: 'guilin' },
  { name: '丽江', pinyin: 'lijiang' },
  { name: '大理', pinyin: 'dali' },
  { name: '西安', pinyin: 'xian' },
  { name: '重庆', pinyin: 'chongqing' },
  { name: '青岛', pinyin: 'qingdao' },
  { name: '昆明', pinyin: 'kunming' },
  { name: '张家界', pinyin: 'zhangjiajie' },
  { name: '南京', pinyin: 'nanjing' },
  { name: '苏州', pinyin: 'suzhou' },
  { name: '长沙', pinyin: 'changsha' },
  { name: '广州', pinyin: 'guangzhou' },
  { name: '深圳', pinyin: 'shenzhen' },
  { name: '武汉', pinyin: 'wuhan' },
];

// 日期配置
const HOLIDAY_CHECK_IN = '2026-05-01'; // 劳动节（节假日）
const HOLIDAY_CHECK_OUT = '2026-05-03';
const NORMAL_CHECK_IN = '2026-05-18';  // 节后工作日（非节假日）
const NORMAL_CHECK_OUT = '2026-05-20';

/**
 * 从去哪儿网酒店页面提取价格
 * 策略：解析页面中的价格元素
 */
async function getHotelPrices(page, city, checkIn, checkOut) {
  const url = `https://hotel.qunar.com/city/${city.pinyin}/#fromDate=${checkIn}&toDate=${checkOut}`;
  
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 25000 });
    await page.waitForTimeout(3000); // 等待动态加载
    
    // 方法1：尝试拦截内部 API 响应
    // 方法2：从页面 DOM 提取价格
    const prices = await page.evaluate(() => {
      const found = [];
      
      // 查找所有包含 ¥ 符号的元素
      const allElements = document.querySelectorAll('*');
      for (const el of allElements) {
        if (el.children.length > 10) continue; // 跳过大型容器
        const text = el.textContent?.trim();
        if (text && /¥\s*\d+/.test(text)) {
          const match = text.match(/¥\s*(\d+)/);
          if (match) {
            const price = parseInt(match[1]);
            if (price > 50 && price < 10000) {
              found.push(price);
            }
          }
        }
      }
      
      // 去重并排序
      return [...new Set(found)].sort((a, b) => a - b);
    });
    
    // 去重并过滤
    const uniquePrices = [...new Set(prices)].filter(p => p > 50 && p < 10000).sort((a, b) => a - b);
    
    if (uniquePrices.length > 0) {
      return {
        min: uniquePrices[0],
        avg: Math.round(uniquePrices.slice(0, 20).reduce((a, b) => a + b, 0) / Math.min(uniquePrices.length, 20)),
        max: uniquePrices[uniquePrices.length - 1],
        count: uniquePrices.length,
        all: uniquePrices.slice(0, 20) // 前20个用于分析
      };
    }
    
    return null;
  } catch (error) {
    console.log(`    ❌ 抓取失败：${error.message.substring(0, 100)}`);
    return null;
  }
}

/**
 * 计算冷门指数
 * 溢价率 = (节假日均价 - 非节假日均价) / 非节假日均价
 */
function calculateColdScore(holidayAvg, normalAvg) {
  if (!holidayAvg || !normalAvg || normalAvg === 0) return { score: 50, level: '未知', rate: 0 };
  
  const rate = ((holidayAvg - normalAvg) / normalAvg) * 100;
  
  let level;
  if (rate < 10) level = '❄️ 冷门';
  else if (rate < 30) level = '⚡ 温和';
  else if (rate < 60) level = '🔶 渐热';
  else level = '🔥 热门';
  
  // 分数 0-100，越高越冷门
  const score = Math.max(0, Math.min(100, Math.round(100 - rate)));
  
  return { score, level, rate: Math.round(rate) };
}

/**
 * 主函数
 */
async function main() {
  console.log('🚀 去哪儿网酒店价格爬虫启动');
  console.log(`📋 第一批：${CITIES.length} 个城市`);
  console.log(`📅 节假日：${HOLIDAY_CHECK_IN} ~ ${HOLIDAY_CHECK_OUT}`);
  console.log(`📅 非节假日：${NORMAL_CHECK_IN} ~ ${NORMAL_CHECK_OUT}`);
  console.log('='.repeat(60));
  
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  });
  
  const results = [];
  let successCount = 0;
  let failCount = 0;
  
  for (let i = 0; i < CITIES.length; i++) {
    const city = CITIES[i];
    console.log(`\n[${i + 1}/${CITIES.length}] ${city.name}`);
    
    // 抓取节假日价格
    console.log(`  📅 节假日价格...`);
    const holidayData = await getHotelPrices(page, city, HOLIDAY_CHECK_IN, HOLIDAY_CHECK_OUT);
    await page.waitForTimeout(2000 + Math.random() * 1000);
    
    // 抓取非节假日价格
    console.log(`  📅 非节假日价格...`);
    const normalData = await getHotelPrices(page, city, NORMAL_CHECK_IN, NORMAL_CHECK_OUT);
    await page.waitForTimeout(2000 + Math.random() * 1000);
    
    if (holidayData || normalData) {
      const holidayAvg = holidayData?.avg || 0;
      const normalAvg = normalData?.avg || holidayData?.avg || 300;
      
      const coldInfo = calculateColdScore(holidayAvg, normalAvg);
      
      results.push({
        city: city.name,
        pinyin: city.pinyin,
        holiday: holidayData ? {
          min: holidayData.min,
          avg: holidayData.avg,
          max: holidayData.max,
          count: holidayData.count
        } : null,
        normal: normalData ? {
          min: normalData.min,
          avg: normalData.avg,
          max: normalData.max,
          count: normalData.count
        } : null,
        cold_score: coldInfo.score,
        cold_level: coldInfo.level,
        premium_rate: coldInfo.rate + '%'
      });
      
      console.log(`  ✅ 节假日：${holidayData ? `¥${holidayData.min}-¥${holidayData.avg}(avg)` : '无数据'}`);
      console.log(`  ✅ 非节假日：${normalData ? `¥${normalData.min}-¥${normalData.avg}(avg)` : '无数据'}`);
      console.log(`  📊 ${coldInfo.level} 溢价率：${coldInfo.rate}%`);
      
      successCount++;
    } else {
      console.log(`  ❌ 两个时间段都没获取到数据`);
      failCount++;
    }
  }
  
  await browser.close();
  
  // 保存结果
  console.log('\n\n' + '='.repeat(60));
  console.log('📊 采集结果汇总');
  console.log('='.repeat(60));
  console.log(`成功：${successCount} | 失败：${failCount}`);
  
  // 打印排名
  console.log('\n❄️ 冷门目的地 TOP 5（节假日不涨价）：');
  results
    .filter(r => r.cold_score > 0)
    .sort((a, b) => b.cold_score - a.cold_score)
    .slice(0, 5)
    .forEach((r, i) => {
      console.log(`  ${i + 1}. ${r.city} | 冷门指数：${r.cold_score} | 节假日¥${r.holiday?.avg || '-'} vs 非节假日¥${r.normal?.avg || '-'} | 溢价${r.premium_rate}`);
    });
  
  console.log('\n🔥 热门目的地 TOP 5（节假日涨价多）：');
  results
    .filter(r => r.cold_score > 0)
    .sort((a, b) => a.cold_score - b.cold_score)
    .slice(0, 5)
    .forEach((r, i) => {
      console.log(`  ${i + 1}. ${r.city} | 冷门指数：${r.cold_score} | 节假日¥${r.holiday?.avg || '-'} vs 非节假日¥${r.normal?.avg || '-'} | 溢价${r.premium_rate}`);
    });
  
  // 保存 JSON
  const outputPath = path.join(__dirname, '..', 'hotel_prices_batch1.json');
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2), 'utf-8');
  console.log(`\n💾 数据已保存：${outputPath}`);
  
  // 生成 SQL
  const sqlLines = results
    .filter(r => r.holiday && r.normal)
    .map(r => {
      const id = `city_hotel_${r.pinyin}_${Date.now().toString().slice(-6)}`;
      return `INSERT INTO cities (id, name_cn, country, avg_hotel_price, cold_score, created_at, updated_at) VALUES ('${id}', '${r.city}', '中国', ${r.normal.avg}, ${r.cold_score}, strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000);`;
    });
  
  if (sqlLines.length > 0) {
    const sqlPath = path.join(__dirname, '..', 'hotel_prices_batch1.sql');
    fs.writeFileSync(sqlPath, sqlLines.join('\n'), 'utf-8');
    console.log(`💾 SQL 已保存：${sqlPath}`);
  }
  
  // 打印详细数据
  console.log('\n\n📋 详细数据：');
  console.log('-'.repeat(80));
  console.log('城市\t\t节假日均价\t非节假日均价\t溢价率\t\t冷门指数\t等级');
  console.log('-'.repeat(80));
  results.forEach(r => {
    const holiday = r.holiday ? `¥${r.holiday.avg}` : '-';
    const normal = r.normal ? `¥${r.normal.avg}` : '-';
    const padding1 = r.city.length >= 4 ? '\t' : '\t\t';
    console.log(`${r.city}${padding1}${holiday}\t\t${normal}\t\t${r.premium_rate}\t\t${r.cold_score}\t\t${r.cold_level}`);
  });
}

main().catch(console.error);
