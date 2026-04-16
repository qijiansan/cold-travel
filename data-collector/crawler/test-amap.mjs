// 测试高德地图酒店 POI 搜索 API
import https from 'https';

// 城市坐标（中心点）
const CITIES = [
  { name: '三亚', lat: '18.2528', lng: '109.5119' },
  { name: '上海', lat: '31.2304', lng: '121.4737' },
  { name: '成都', lat: '30.5728', lng: '104.0668' },
];

const AMAP_KEY = '40290e82ce8b8907e5c27cf0a82bd688';

async function searchHotels(city, keyword = '酒店') {
  const url = `https://restapi.amap.com/v3/place/text?keywords=${encodeURIComponent(keyword)}&city=${encodeURIComponent(city.name)}&types=151101&output=JSON&key=${AMAP_KEY}&offset=20&page=1`;
  
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

async function main() {
  console.log('测试高德地图酒店 API...');
  console.log('API Key:', AMAP_KEY === 'YOUR_AMAP_KEY' ? '未设置' : '已设置');
  
  for (const city of CITIES) {
    console.log(`\n搜索 ${city.name} 的酒店...`);
    try {
      const result = await searchHotels(city);
      if (result.status === '1' && result.pois) {
        console.log(`✅ 找到 ${result.pois.length} 条结果`);
        result.pois.slice(0, 3).forEach((p, i) => {
          console.log(`  ${i + 1}. ${p.name}`);
          console.log(`     地址：${p.address}`);
          console.log(`     坐标：${p.location}`);
          if (p.biz_ext?.cost) console.log(`     价格：¥${p.biz_ext.cost}`);
        });
      } else {
        console.log(`❌ 搜索失败：${result.info || result.status}`);
      }
    } catch (error) {
      console.log(`❌ 错误：${error.message}`);
    }
  }
}

main();
