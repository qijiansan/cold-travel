// 生成匹配后的更新 SQL
const fs = require('fs');
const bookingData = JSON.parse(fs.readFileSync('E:\\project\\cold-travel\\data-collector\\hotel_prices_booking.json', 'utf-8'));

// 数据库中的城市映射
const dbCities = {
  'Beijing': { id: 'city_cn_北京_248', name_cn: '北京' },
  'Shanghai': { id: 'city_cn_上海_555', name_cn: '上海' },
  'Xian': { id: 'city_cn_西安_670', name_cn: '西安' },
  'Chengdu': { id: 'city_cn_成都_585', name_cn: '成都' },
  'Chongqing': { id: 'city_cn_重庆_454', name_cn: '重庆' },
  'Kunming': { id: 'city_cn_昆明_127', name_cn: '昆明' },
  'Dali': { id: 'city_cn_大理_797', name_cn: '大理' },
  'Lijiang': { id: 'city_cn_丽江_177', name_cn: '丽江' },
  'Guilin': { id: 'city_cn_桂林_274', name_cn: '桂林' },
  'Yangshuo': null, // 不在 booking 数据中
  'Hangzhou': { id: 'city_cn_杭州_599', name_cn: '杭州' },
  'Suzhou': { id: 'city_cn_苏州_768', name_cn: '苏州' },
  'Xiamen': { id: 'city_cn_厦门_691', name_cn: '厦门' },
  'Qingdao': { id: 'city_cn_青岛_496', name_cn: '青岛' },
  'Sanya': { id: 'city_cn_三亚_113', name_cn: '三亚' },
  'Lhasa': null, // 不在 booking 数据中
  'Dunhuang': null,
  'Zhangye': null,
  'Urumqi': null,
  'Kanas': null,
  'Harbin': null,
  'Guiyang': null,
  'Huangguoshu': null,
  'Fenghuang': null,
  'Zhangjiajie': { id: 'city_cn_张家_427', name_cn: '张家界' },
  'Pingyao': null,
  'Tengchong': null,
  // 新增城市（需要 INSERT）
  'Nanjing': null,
  'Changsha': null,
  'Guangzhou': null,
  'Shenzhen': null,
  'Wuhan': null
};

const sqlLines = [];

bookingData.forEach(r => {
  const cityInfo = dbCities[r.city];
  
  if (cityInfo && cityInfo.id) {
    // 更新现有城市
    const premiumRate = parseInt(r.premium_rate);
    const sql = `UPDATE cities SET avg_hotel_price = ${r.normal?.avg || 0}, cold_score = ${r.cold_score}, is_featured = ${r.cold_score > 60 ? 1 : 0}, updated_at = strftime('%s', 'now') * 1000 WHERE name_en = '${r.city}';`;
    sqlLines.push(sql);
  } else if (!cityInfo) {
    // 新城市需要 INSERT
    const id = `city_cn_${r.city.substring(0, 2).toLowerCase()}_${Math.floor(Math.random() * 900 + 100)}`;
    const sql = `INSERT INTO cities (id, name_cn, name_en, country, latitude, longitude, avg_hotel_price, cold_score, is_featured, created_at, updated_at) VALUES ('${id}', '${r.city}', '${r.city}', '中国', 0, 0, ${r.normal?.avg || 0}, ${r.cold_score}, ${r.cold_score > 60 ? 1 : 0}, strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000);`;
    sqlLines.push(sql);
  }
});

console.log(sqlLines.join('\n'));
