// 测试：直接调用 Trip.com 酒店搜索 API
// Trip.com 有公开的 API 端点

const DEST_ID = '61'; // 天津的 Trip.com destination_id

// 尝试 Trip.com 的酒店列表 API
const url = `https://www.trip.com/restapi/soa2/14188/getHotelList?locale=zh-CN&currency=CNY`;

const body = {
  hotelRequest: {
    checkIn: '2026-05-18',
    checkOut: '2026-05-20',
    cityId: DEST_ID,
    pageIndex: 1,
    pageSize: 20,
    adults: 2,
    rooms: 1,
    hotelTags: [],
    starList: [],
    facilityIds: [],
    themeIds: [],
    propertyTypeIds: [],
    hotelIds: [],
  },
};

try {
  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    },
    body: JSON.stringify(body),
  });
  
  console.log('Status:', resp.status);
  console.log('Headers:', JSON.stringify(Object.fromEntries(resp.headers.entries()), null, 2));
  
  const data = await resp.json();
  console.log('\nResponse:', JSON.stringify(data, null, 2).substring(0, 5000));
} catch (e) {
  console.log('Error:', e.message);
}
