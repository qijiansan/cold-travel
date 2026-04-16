// 测试高德地图多种搜索方式
import https from 'https';

const AMAP_KEY = '40290e82ce8b8907e5c27cf0a82bd688';

function amapGet(params) {
  const query = Object.entries(params).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
  const url = `https://restapi.amap.com/v3/place/text?${query}`;
  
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
  console.log('测试高德地图多种搜索方式...\n');
  
  // 测试 1：普通关键词搜索酒店
  console.log('1. 关键词搜索"酒店"（三亚）...');
  let r = await amapGet({ keywords: '酒店', city: '三亚', output: 'JSON', key: AMAP_KEY, offset: 5 });
  console.log(`   结果：${r.pois?.length || 0} 条，status: ${r.status}, info: ${r.info}`);
  if (r.pois?.length > 0) {
    r.pois.forEach((p, i) => {
      console.log(`   ${i + 1}. ${p.name} | ${p.type} | ${p.address}`);
    });
  }
  
  // 测试 2：带 type 过滤
  console.log('\n2. 带 type=住宿服务 搜索...');
  r = await amapGet({ keywords: '', city: '三亚', types: '110000', output: 'JSON', key: AMAP_KEY, offset: 5 });
  console.log(`   结果：${r.pois?.length || 0} 条`);
  if (r.pois?.length > 0) {
    r.pois.forEach((p, i) => {
      console.log(`   ${i + 1}. ${p.name} | type: ${p.type}`);
    });
  }
  
  // 测试 3：搜索"宾馆"
  console.log('\n3. 关键词"宾馆"（三亚）...');
  r = await amapGet({ keywords: '宾馆', city: '三亚', output: 'JSON', key: AMAP_KEY, offset: 5 });
  console.log(`   结果：${r.pois?.length || 0} 条`);
  
  // 测试 4：搜索"民宿"
  console.log('\n4. 关键词"民宿"（三亚）...');
  r = await amapGet({ keywords: '民宿', city: '三亚', output: 'JSON', key: AMAP_KEY, offset: 5 });
  console.log(`   结果：${r.pois?.length || 0} 条`);
  if (r.pois?.length > 0) {
    r.pois.forEach((p, i) => {
      console.log(`   ${i + 1}. ${p.name} | type: ${p.type}`);
    });
  }
  
  // 测试 5：周边搜索（用三亚市中心坐标）
  console.log('\n5. 周边搜索（三亚中心 18.25,109.52）...');
  r = await amapGet({ keywords: '酒店', location: '109.5119,18.2528', radius: '5000', output: 'JSON', key: AMAP_KEY, offset: 5 });
  console.log(`   结果：${r.pois?.length || 0} 条`);
  if (r.pois?.length > 0) {
    r.pois.forEach((p, i) => {
      console.log(`   ${i + 1}. ${p.name} | ${p.type} | ${p.address}`);
    });
  }
  
  console.log('\n✅ 测试完成');
}

main().catch(console.error);
