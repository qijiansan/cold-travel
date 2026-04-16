// 测试：直接用 fetch 调携程酒店列表
// 不经过浏览器，看能不能拿到数据

const cityId = 5; // 天津
const checkin = '2026-05-18';
const checkout = '2026-05-20';

// 携程酒店列表 API（从页面网络请求中提取）
const url = `https://hotels.ctrip.com/restapi/soa2/12928/HotelListSearch`;

const body = {
  cityId,
  checkIn: checkin,
  checkOut: checkout,
  optionList: {
    pageIndex: 1,
    pageSize: 20,
  },
  adult: 2,
  room: 1,
};

try {
  console.log('Testing Ctrip API directly...');
  console.log('URL:', url);
  
  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept': 'application/json',
      'Origin': 'https://hotels.ctrip.com',
      'Referer': `https://hotels.ctrip.com/hotels/list?city=${cityId}&checkin=${checkin}&checkout=${checkout}`,
    },
    body: JSON.stringify(body),
  });
  
  console.log('Status:', resp.status);
  
  const text = await resp.text();
  console.log('Response (first 2000):', text.substring(0, 2000));
  
  // 尝试解析 JSON
  try {
    const data = JSON.parse(text);
    console.log('\nParsed JSON keys:', Object.keys(data));
    
    // 查看酒店列表
    if (data.hotelList || data.hotelPositionResponse || data.Result) {
      console.log('Found hotel data!');
      const hotels = data.hotelList || data.hotelPositionResponse?.hotelList || data.Result?.hotelList || [];
      console.log('Hotel count:', hotels.length);
      if (hotels.length > 0) {
        hotels.slice(0, 3).forEach((h, i) => {
          console.log(`\nHotel ${i+1}:`, JSON.stringify(h, null, 2).substring(0, 500));
        });
      }
    }
  } catch {}
  
} catch (e) {
  console.log('Error:', e.message);
}
