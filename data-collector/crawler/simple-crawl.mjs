// 简化的去哪儿爬虫 - 只提取价格日历
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// 测试城市（先测 3 个）
const TEST_CITIES = [
  { name_cn: '三亚', iata: 'SYX', province: '海南省' },
  { name_cn: '上海', iata: 'SHA', province: '上海市' },
  { name_cn: '成都', iata: 'CTU', province: '四川省' },
];

const FROM = { name: '北京', iata: 'PEK' };
const DEPART_DATE = '2026-05-01';

async function main() {
  console.log('🚀 去哪儿爬虫测试');
  
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  for (const city of TEST_CITIES) {
    console.log(`\n测试：${FROM.name} → ${city.name_cn}`);
    
    const url = `https://flight.qunar.com/site/oneway_list.htm?searchDepartureAirport=${FROM.name}&searchArrivalAirport=${city.name_cn}&searchDepartureTime=${DEPART_DATE}&fromCode=${FROM.iata}&toCode=${city.iata}`;
    
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
      await page.waitForTimeout(3000);
      
      // 提取页面中的所有价格
      const prices = await page.evaluate(() => {
        const text = document.body.innerText;
        const matches = text.match(/¥(\d+)/g);
        if (!matches) return [];
        return matches.map(p => parseInt(p.replace('¥', ''))).filter(p => p > 200 && p < 10000);
      });
      
      if (prices.length > 0) {
        const minPrice = Math.min(...prices);
        const avgPrice = Math.round(prices.reduce((a, b) => a + b, 0) / prices.length);
        console.log(`  ✅ 价格：最低¥${minPrice}, 平均¥${avgPrice}, 共${prices.length}个`);
      } else {
        console.log(`  ⚠️ 未找到价格`);
      }
      
    } catch (error) {
      console.log(`  ❌ 失败：${error.message}`);
    }
    
    await page.waitForTimeout(2000);
  }
  
  await browser.close();
  console.log('\n✅ 测试完成');
}

main().catch(console.error);
