// 测试：直接调携程移动端酒店搜索 API
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// 生成 CID
function generateCid() {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 10);
  return `${timestamp}.${random}`;
}

const cid = generateCid();

// 携程移动端酒店搜索 API（从网页 JS 中提取的端点）
const url = 'https://m.ctrip.com/restapi/soa2/14202/searchHotel';

const body = {
  cityId: 5, // 天津
  checkIn: '2026-05-18',
  checkOut: '2026-05-20',
  adult: 2,
  room: 1,
  pageIdx: 1,
  pageSize: 20,
  head: {
    cid: cid,
    ctok: '',
    cver: '1.0',
    lang: '01',
    sid: '8888',
    syscode: '09',
    auth: '',
    xsid: '',
    extension: []
  }
};

console.log('Testing Ctrip mobile API...');
console.log('URL:', url);
console.log('CID:', cid);

try {
  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
      'Accept': 'application/json',
      'Origin': 'https://m.ctrip.com',
      'Referer': 'https://m.ctrip.com/html5/hotel/hotellist?cityId=5',
    },
    body: JSON.stringify(body),
  });
  
  console.log('Status:', resp.status);
  const text = await resp.text();
  console.log('Response (first 3000):', text.substring(0, 3000));
  
  // 尝试解析 JSON
  try {
    const data = JSON.parse(text);
    console.log('\nParsed JSON keys:', Object.keys(data));
    if (data.hotelList) {
      const hotels = data.hotelList.hotelList || [];
      console.log('Hotel count:', hotels.length);
      hotels.slice(0, 3).forEach((h, i) => {
        console.log(`Hotel ${i+1}:`, h.name, 'Price:', h.lowestPrice);
      });
    }
  } catch {}
  
} catch (e) {
  console.log('Error:', e.message);
}

// 等 2 秒再试第二个城市
await new Promise(r => setTimeout(r, 2000));

// 试试 Trip.com 国际版 API
console.log('\n\n=== Testing Trip.com API ===');
const tripUrl = 'https://www.trip.com/restapi/soa2/14188/hotelList';
const tripBody = {
  hotelRequest: {
    checkIn: '2026-05-18',
    checkOut: '2026-05-20',
    cityId: '61',
    pageIndex: 1,
    pageSize: 20,
  }
};

try {
  const resp2 = await fetch(tripUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    },
    body: JSON.stringify(tripBody),
  });
  console.log('Trip.com Status:', resp2.status);
  const text2 = await resp2.text();
  console.log('Response (first 1000):', text2.substring(0, 1000));
} catch (e) {
  console.log('Trip.com Error:', e.message);
}
