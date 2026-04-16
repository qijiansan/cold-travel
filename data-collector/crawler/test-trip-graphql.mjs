// 测试：Trip.com 酒店搜索 API
// Trip.com 国际版的 API 可能反爬较弱

const cityTests = [
  { name: '北京', cityId: '1', checkin: '2026-05-18', checkout: '2026-05-20' },
];

// Trip.com 的 GraphQL API
const url = 'https://www.trip.com/graphql';
const query = `
query getHotelList(
  $checkIn: String!
  $checkOut: String!
  $cityId: String!
  $locale: String
  $currency: String
) {
  hotelListSearch(
    hotelRequest: {
      checkIn: $checkIn
      checkOut: $checkOut
      cityId: $cityId
      locale: $locale
      currency: $currency
      pageIndex: 1
      pageSize: 20
      adults: 2
      rooms: 1
    }
  ) {
    hotels {
      hotelId
      hotelName
      lowestPrice {
        price
        currency
      }
    }
  }
}
`;

const body = {
  operationName: 'getHotelList',
  query,
  variables: {
    checkIn: '2026-05-18',
    checkOut: '2026-05-20',
    cityId: '1',
    locale: 'zh-CN',
    currency: 'CNY',
  },
};

try {
  console.log('Testing Trip.com GraphQL API...');
  
  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept': 'application/json',
      'Origin': 'https://www.trip.com',
      'Referer': 'https://www.trip.com/hotels/',
    },
    body: JSON.stringify(body),
  });
  
  console.log('Status:', resp.status);
  const text = await resp.text();
  console.log('Response:', text.substring(0, 3000));
  
} catch (e) {
  console.log('Error:', e.message);
}
