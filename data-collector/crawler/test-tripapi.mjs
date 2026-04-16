// 直接调用 Trip.com 酒店 API（无需浏览器）
import https from 'https';

// Trip.com 酒店搜索 API
async function searchHotels(cityName, checkIn, checkOut) {
  const postData = JSON.stringify({
    hotelRequest: {
      cityName: cityName,
      checkIn: checkIn,
      checkOut: checkOut,
      roomNum: 1,
      adultNum: 2,
      currency: 'CNY',
      pageNum: 1,
      pageSize: 20
    }
  });
  
  const options = {
    hostname: 'api.trip.com',
    path: '/restapi/soa2/13432/hotelList',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData),
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'Accept': 'application/json',
      'Accept-Language': 'zh-CN,zh;q=0.9'
    }
  };
  
  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          resolve(result);
        } catch (e) {
          reject(new Error('JSON parse error: ' + e.message));
        }
      });
    });
    
    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

// 测试
async function main() {
  console.log('测试 Trip.com 酒店 API...');
  
  try {
    const result = await searchHotels('三亚', '2026-05-01', '2026-05-03');
    console.log('结果:', JSON.stringify(result, null, 2).substring(0, 1000));
  } catch (error) {
    console.log('错误:', error.message);
    console.log('尝试其他 API...');
  }
}

main();
