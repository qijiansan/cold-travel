// 测试 Trip.com 酒店搜索 API
const resp = await fetch('https://www.trip.com/restapi/soa2/16196/json/hotel/search', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  },
  body: JSON.stringify({
    request: {
      cityId: 1, // 北京
      checkIn: '2026-05-01',
      checkOut: '2026-05-03',
      roomCount: 1,
      adultNum: 2,
      childAges: [],
      searchType: 'city',
      sortType: 'default',
      pageNo: 1,
      pageSize: 20,
    },
    head: {
      cid: '09031030311014124838',
      ctok: '',
      cver: '1.0',
      lang: '01',
      sid: '8888',
      syscode: '09',
      auth: '',
    },
  }),
});

console.log('Status:', resp.status);
const text = await resp.text();
console.log('Length:', text.length);

try {
  const data = JSON.parse(text);
  console.log('Keys:', Object.keys(data));
  if (data.response?.hotelList?.hotels) {
    const hotels = data.response.hotelList.hotels.slice(0, 5);
    console.log('Hotels:', hotels.map(h => ({
      name: h.hotelName,
      price: h.lowestPrice || h.price || 'N/A'
    })));
  } else {
    console.log('Response:', JSON.stringify(data).substring(0, 500));
  }
} catch (e) {
  console.log('Not JSON:', text.substring(0, 200));
}
