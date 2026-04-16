// Trip.com API 价格采集脚本
const https = require('https');
const fs = require('fs');
const path = require('path');

// 配置
const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY || '';
const RAPIDAPI_HOST = 'trip-com.p.rapidapi.com';

// 中国城市列表
const chinaCities = [
  { name_cn: '北京', name_en: 'Beijing', iata: 'PEK', province: '北京市', lat: 39.9042, lng: 116.4074, desc: '中国首都，历史文化名城', tags: ['历史', '文化', '城市', '古迹'] },
  { name_cn: '上海', name_en: 'Shanghai', iata: 'SHA', province: '上海市', lat: 31.2304, lng: 121.4737, desc: '国际大都市，魔都风情', tags: ['城市', '现代', '美食', '购物'] },
  { name_cn: '西安', name_en: 'Xian', iata: 'XIY', province: '陕西省', lat: 34.2667, lng: 108.9000, desc: '十三朝古都，兵马俑故乡', tags: ['历史', '文化', '古迹', '美食'] },
  { name_cn: '成都', name_en: 'Chengdu', iata: 'CTU', province: '四川省', lat: 30.5728, lng: 104.0668, desc: '天府之国，熊猫故乡', tags: ['美食', '休闲', '熊猫', '文化'] },
  { name_cn: '重庆', name_en: 'Chongqing', iata: 'CKG', province: '重庆市', lat: 29.5630, lng: 106.5516, desc: '山城，火锅之都', tags: ['美食', '城市', '夜景', '山水'] },
  { name_cn: '昆明', name_en: 'Kunming', iata: 'KMG', province: '云南省', lat: 25.0389, lng: 102.7183, desc: '春城，四季如春', tags: ['气候', '自然', '花卉', '休闲'] },
  { name_cn: '大理', name_en: 'Dali', iata: 'DLU', province: '云南省', lat: 25.6065, lng: 100.2676, desc: '风花雪月，白族文化', tags: ['古镇', '文化', '自然', '休闲'] },
  { name_cn: '丽江', name_en: 'Lijiang', iata: 'LJG', province: '云南省', lat: 26.8667, lng: 100.2333, desc: '纳西古城，玉龙雪山', tags: ['古镇', '文化', '自然', '雪山'] },
  { name_cn: '桂林', name_en: 'Guilin', iata: 'KWL', province: '广西壮族自治区', lat: 25.2736, lng: 110.2902, desc: '山水甲天下', tags: ['自然', '山水', '风光', '休闲'] },
  { name_cn: '阳朔', name_en: 'Yangshuo', iata: null, province: '广西壮族自治区', lat: 24.7750, lng: 110.4920, desc: '桂林山水甲天下，阳朔山水甲桂林', tags: ['自然', '山水', '田园', '骑行'] },
  { name_cn: '杭州', name_en: 'Hangzhou', iata: 'HGH', province: '浙江省', lat: 30.2741, lng: 120.1551, desc: '上有天堂下有苏杭', tags: ['自然', '文化', '西湖', '休闲'] },
  { name_cn: '苏州', name_en: 'Suzhou', iata: null, province: '江苏省', lat: 31.2989, lng: 120.5853, desc: '园林之城，东方威尼斯', tags: ['园林', '文化', '古镇', '水乡'] },
  { name_cn: '厦门', name_en: 'Xiamen', iata: 'XMN', province: '福建省', lat: 24.4798, lng: 118.0894, desc: '海上花园，文艺小清新', tags: ['海岛', '文艺', '休闲', '美食'] },
  { name_cn: '青岛', name_en: 'Qingdao', iata: 'TAO', province: '山东省', lat: 36.0671, lng: 120.3826, desc: '红瓦绿树，碧海蓝天', tags: ['海滨', '啤酒', '建筑', '休闲'] },
  { name_cn: '三亚', name_en: 'Sanya', iata: 'SYX', province: '海南省', lat: 18.2528, lng: 109.5119, desc: '东方夏威夷，度假天堂', tags: ['海岛', '度假', '海滩', '热带'] },
  { name_cn: '拉萨', name_en: 'Lhasa', iata: 'LXA', province: '西藏自治区', lat: 29.6500, lng: 91.1000, desc: '雪域圣城，日光之城', tags: ['文化', '宗教', '高原', '神秘'] },
  { name_cn: '敦煌', name_en: 'Dunhuang', iata: 'DNH', province: '甘肃省', lat: 40.1425, lng: 94.6621, desc: '丝路明珠，莫高窟', tags: ['历史', '文化', '沙漠', '古迹'] },
  { name_cn: '张掖', name_en: 'Zhangye', iata: 'YZY', province: '甘肃省', lat: 38.9321, lng: 100.4546, desc: '丹霞地貌，色彩斑斓', tags: ['自然', '地质', '摄影', '奇观'] },
  { name_cn: '乌鲁木齐', name_en: 'Urumqi', iata: 'URC', province: '新疆维吾尔自治区', lat: 43.8256, lng: 87.6168, desc: '天山脚下，丝路重镇', tags: ['自然', '文化', '美食', '边疆'] },
  { name_cn: '喀纳斯', name_en: 'Kanas', iata: null, province: '新疆维吾尔自治区', lat: 48.7167, lng: 87.0000, desc: '人间仙境，神的后花园', tags: ['自然', '湖泊', '森林', '摄影'] },
  { name_cn: '哈尔滨', name_en: 'Harbin', iata: 'HRB', province: '黑龙江省', lat: 45.8038, lng: 126.5340, desc: '冰城，东方小巴黎', tags: ['冰雪', '建筑', '文化', '冬季'] },
  { name_cn: '贵阳', name_en: 'Guiyang', iata: 'KWE', province: '贵州省', lat: 26.6477, lng: 106.6302, desc: '林城，避暑之都', tags: ['自然', '气候', '美食', '休闲'] },
  { name_cn: '黄果树', name_en: 'Huangguoshu', iata: null, province: '贵州省', lat: 25.9900, lng: 105.6850, desc: '亚洲最大瀑布', tags: ['自然', '瀑布', '奇观', '摄影'] },
  { name_cn: '凤凰古城', name_en: 'Fenghuang', iata: null, province: '湖南省', lat: 27.9500, lng: 109.6000, desc: '湘西明珠，边城故事', tags: ['古镇', '文化', '自然', '文艺'] },
  { name_cn: '张家界', name_en: 'Zhangjiajie', iata: 'DYG', province: '湖南省', lat: 29.1167, lng: 110.4833, desc: '阿凡达取景地，奇峰异石', tags: ['自然', '地质', '奇观', '摄影'] },
  { name_cn: '平遥古城', name_en: 'Pingyao', iata: null, province: '山西省', lat: 37.2000, lng: 112.1667, desc: '保存最完整的明清古城', tags: ['历史', '古镇', '文化', '建筑'] },
  { name_cn: '腾冲', name_en: 'Tengchong', iata: 'TCZ', province: '云南省', lat: 25.0200, lng: 98.4900, desc: '火山热海，极边第一城', tags: ['自然', '温泉', '火山', '小众'] }
];

// 调用 Trip.com API 获取航班价格
async function getFlightPrice(fromCity, toCity) {
  if (!RAPIDAPI_KEY) {
    throw new Error('未设置 RAPIDAPI_KEY 环境变量');
  }

  const options = {
    hostname: RAPIDAPI_HOST,
    path: `/flights/search?from=${fromCity}&to=${toCity}&departureDate=2026-05-01&adults=1&class=Economy`,
    method: 'GET',
    headers: {
      'x-rapidapi-host': RAPIDAPI_HOST,
      'x-rapidapi-key': RAPIDAPI_KEY
    }
  };

  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          // 提取最低价格
          const minPrice = result.data?.flights?.[0]?.price || null;
          resolve(minPrice);
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on('error', reject);
    req.end();
  });
}

// 调用 Trip.com API 获取酒店价格
async function getHotelPrice(cityName) {
  if (!RAPIDAPI_KEY) {
    throw new Error('未设置 RAPIDAPI_KEY 环境变量');
  }

  const options = {
    hostname: RAPIDAPI_HOST,
    path: `/hotels/search?city=${encodeURIComponent(cityName)}&checkIn=2026-05-01&checkOut=2026-05-02&adults=1`,
    method: 'GET',
    headers: {
      'x-rapidapi-host': RAPIDAPI_HOST,
      'x-rapidapi-key': RAPIDAPI_KEY
    }
  };

  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          // 提取平均价格
          const avgPrice = result.data?.hotels?.reduce((sum, h) => sum + (h.price || 0), 0) / (result.data?.hotels?.length || 1) || null;
          resolve(Math.round(avgPrice));
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on('error', reject);
    req.end();
  });
}

// 获取价格数据
async function fetchPrices(cities) {
  console.log('🔍 正在通过 Trip.com API 获取价格数据...');
  const fromCity = 'PEK'; // 以北京为出发地

  const results = [];
  for (let i = 0; i < cities.length; i++) {
    const city = cities[i];
    console.log(`\n[${i + 1}/${cities.length}] ${city.name_cn}...`);

    try {
      // 获取机票价格
      let flightPrice = null;
      if (city.iata) {
        try {
          flightPrice = await getFlightPrice(fromCity, city.iata);
          console.log(`  ✈️  机票: ¥${flightPrice || 'N/A'}`);
        } catch (e) {
          console.log(`  ⚠️  机票 API 失败: ${e.message}`);
        }
      }

      // 获取酒店价格
      let hotelPrice = null;
      try {
        hotelPrice = await getHotelPrice(city.name_en);
        console.log(`  🏨 酒店: ¥${hotelPrice || 'N/A'}/晚`);
      } catch (e) {
        console.log(`  ⚠️  酒店 API 失败: ${e.message}`);
      }

      // 如果 API 失败，使用估算值
      if (!flightPrice) flightPrice = estimateFlightPrice(city.name_cn);
      if (!hotelPrice) hotelPrice = estimateHotelPrice(city.name_cn);

      // 计算冷门指数
      const flightScore = Math.min(100, Math.max(0, (flightPrice - 500) / 15));
      const hotelScore = Math.min(100, Math.max(0, (hotelPrice - 150) / 4));
      const coldScore = Math.round(flightScore * 0.4 + hotelScore * 0.6);

      results.push({
        ...city,
        avg_flight_price: flightPrice,
        avg_hotel_price: hotelPrice,
        cold_score: coldScore
      });

    } catch (e) {
      console.log(`  ❌ 获取失败: ${e.message}`);
      // 使用估算值
      const flightPrice = estimateFlightPrice(city.name_cn);
      const hotelPrice = estimateHotelPrice(city.name_cn);
      const flightScore = Math.min(100, Math.max(0, (flightPrice - 500) / 15));
      const hotelScore = Math.min(100, Math.max(0, (hotelPrice - 150) / 4));
      const coldScore = Math.round(flightScore * 0.4 + hotelScore * 0.6);

      results.push({
        ...city,
        avg_flight_price: flightPrice,
        avg_hotel_price: hotelPrice,
        cold_score: coldScore
      });
    }

    // 延迟避免触发限流
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  return results;
}

// 估算机票价格
function estimateFlightPrice(name) {
  const priceMap = {
    '北京': 800, '上海': 900, '西安': 700, '成都': 850, '重庆': 750,
    '昆明': 1200, '大理': 1400, '丽江': 1500, '桂林': 1100, '阳朔': 1050,
    '杭州': 750, '苏州': 700, '厦门': 1000, '青岛': 650, '三亚': 1800,
    '拉萨': 2200, '敦煌': 1600, '张掖': 1400, '乌鲁木齐': 2500, '喀纳斯': 2800,
    '哈尔滨': 900, '贵阳': 1100, '黄果树': 1050, '凤凰古城': 950, '张家界': 1000,
    '平遥古城': 850, '腾冲': 1800
  };
  return priceMap[name] || Math.floor(Math.random() * 1500 + 500);
}

// 估算酒店价格
function estimateHotelPrice(name) {
  const priceMap = {
    '北京': 500, '上海': 600, '西安': 300, '成都': 350, '重庆': 280,
    '昆明': 250, '大理': 300, '丽江': 350, '桂林': 280, '阳朔': 250,
    '杭州': 400, '苏州': 350, '厦门': 380, '青岛': 320, '三亚': 700,
    '拉萨': 400, '敦煌': 300, '张掖': 250, '乌鲁木齐': 300, '喀纳斯': 450,
    '哈尔滨': 300, '贵阳': 220, '黄果树': 200, '凤凰古城': 180, '张家界': 250,
    '平遥古城': 200, '腾冲': 350
  };
  return priceMap[name] || Math.floor(Math.random() * 300 + 150);
}

// 获取最佳季节
function getBestSeason(name) {
  const seasonMap = {
    '北京': [3, 4, 5, 9, 10, 11], '上海': [3, 4, 5, 9, 10, 11],
    '西安': [3, 4, 5, 9, 10, 11], '成都': [3, 4, 5, 6, 9, 10, 11],
    '重庆': [3, 4, 5, 9, 10, 11], '昆明': [3, 4, 5, 6, 7, 8, 9, 10, 11],
    '大理': [3, 4, 5, 6, 9, 10, 11], '丽江': [3, 4, 5, 9, 10, 11],
    '桂林': [4, 5, 6, 9, 10, 11], '阳朔': [4, 5, 6, 9, 10, 11],
    '杭州': [3, 4, 5, 9, 10, 11], '苏州': [3, 4, 5, 9, 10, 11],
    '厦门': [3, 4, 5, 10, 11, 12], '青岛': [6, 7, 8, 9, 10],
    '三亚': [11, 12, 1, 2, 3], '拉萨': [5, 6, 7, 8, 9, 10],
    '敦煌': [5, 6, 7, 8, 9, 10], '张掖': [6, 7, 8, 9],
    '乌鲁木齐': [6, 7, 8, 9], '喀纳斯': [6, 7, 8, 9],
    '哈尔滨': [12, 1, 2, 6, 7, 8], '贵阳': [5, 6, 7, 8, 9],
    '黄果树': [6, 7, 8, 9], '凤凰古城': [3, 4, 5, 9, 10, 11],
    '张家界': [4, 5, 6, 9, 10, 11], '平遥古城': [4, 5, 9, 10, 11],
    '腾冲': [3, 4, 5, 9, 10, 11]
  };
  return seasonMap[name] || [4, 5, 9, 10, 11];
}

// 获取最佳季节原因
function getBestSeasonReason(name) {
  const reasonMap = {
    '北京': '春秋两季气候宜人，避开酷暑严寒',
    '上海': '春秋最佳，气温舒适，适合城市漫步',
    '西安': '春秋两季，避开夏季高温',
    '成都': '春秋最佳，气温舒适，适合美食探索',
    '重庆': '春秋最佳，避开夏季火炉',
    '昆明': '四季如春，全年适宜',
    '大理': '春秋最佳，避开雨季',
    '丽江': '春秋最佳，天气晴朗',
    '桂林': '春夏秋季，山水最美',
    '阳朔': '春夏秋季，适合骑行和漂流',
    '杭州': '春秋最佳，西湖四季皆美',
    '苏州': '春秋最佳，园林最美',
    '厦门': '春秋冬季，避开台风季',
    '青岛': '夏季海滨，秋季海鲜',
    '三亚': '冬季避寒天堂',
    '拉萨': '夏季最佳，含氧量最高',
    '敦煌': '夏秋季，避开沙尘暴',
    '张掖': '夏季最佳，丹霞色彩最丰富',
    '乌鲁木齐': '夏季最佳，草原最美',
    '喀纳斯': '夏秋季，湖水最美',
    '哈尔滨': '冬季冰雪节，夏季避暑',
    '贵阳': '夏季避暑之都',
    '黄果树': '夏季丰水期，瀑布最壮观',
    '凤凰古城': '春秋最佳，避开雨季',
    '张家界': '春秋最佳，云雾奇观',
    '平遥古城': '春秋最佳，气候舒适',
    '腾冲': '春秋最佳，温泉体验最好'
  };
  return reasonMap[name] || '春秋两季气候适宜';
}

// 生成 SQL
function generateSQL(cities) {
  const lines = cities.map(city => {
    const id = `city_cn_${city.name_cn.substring(0, 2).toLowerCase()}_${Math.floor(Math.random() * 900 + 100)}`;
    const values = [
      `'${id}'`,
      `'${city.name_cn.replace(/'/g, "''")}'`,
      `'${city.name_en.replace(/'/g, "''")}'`,
      `'中国'`,
      `'${city.province.replace(/'/g, "''")}'`,
      city.lat.toString(),
      city.lng.toString(),
      'NULL',
      `'${(city.description || '').replace(/'/g, "''")}'`,
      `'${JSON.stringify({ months: getBestSeason(city.name_cn), reason: getBestSeasonReason(city.name_cn) }).replace(/'/g, "''")}'`,
      `'${JSON.stringify(city.tags).replace(/'/g, "''")}'`,
      `'https://images.unsplash.com/800x600/?${city.name_en},china,travel'`,
      `'${JSON.stringify([
        `https://images.unsplash.com/800x600/?${city.name_en},china,travel,1`,
        `https://images.unsplash.com/800x600/?${city.name_en},china,travel,2`,
        `https://images.unsplash.com/800x600/?${city.name_en},china,travel,3`
      ]).replace(/'/g, "''")}'`,
      '0',
      '0',
      '0',
      '0',
      `strftime('%s', 'now') * 1000`,
      `strftime('%s', 'now') * 1000`,
      city.avg_flight_price.toString(),
      city.avg_hotel_price.toString(),
      city.cold_score.toString()
    ];
    
    return `INSERT INTO cities (id, name_cn, name_en, country, province, latitude, longitude, timezone, description, best_season, tags, image_url, image_gallery, heat_score, view_count, favorite_count, is_featured, created_at, updated_at, avg_flight_price, avg_hotel_price, cold_score) VALUES\n(${values.join(', ')});`;
  });
  
  return lines.join('\n\n');
}

// 主函数
async function main() {
  console.log('🚀 中国城市价格数据采集开始');
  console.log(`📋 共 ${chinaCities.length} 个城市`);
  
  if (RAPIDAPI_KEY) {
    console.log('✅ 检测到 RAPIDAPI_KEY，将调用真实 API');
    const cities = await fetchPrices(chinaCities);
    
    const sql = generateSQL(cities);
    const outputPath = path.join(__dirname, 'china_cities_prices.sql');
    fs.writeFileSync(outputPath, sql, 'utf-8');
    
    console.log(`\n✅ 生成 ${cities.length} 个城市数据`);
    console.log(`💾 SQL 已保存到: ${outputPath}`);
  } else {
    console.log('⚠️  未检测到 RAPIDAPI_KEY，使用估算数据');
    console.log('💡 设置环境变量后可获取真实价格：');
    console.log('   export RAPIDAPI_KEY=your_api_key');
    
    const cities = chinaCities.map(city => {
      const flightPrice = estimateFlightPrice(city.name_cn);
      const hotelPrice = estimateHotelPrice(city.name_cn);
      const flightScore = Math.min(100, Math.max(0, (flightPrice - 500) / 15));
      const hotelScore = Math.min(100, Math.max(0, (hotelPrice - 150) / 4));
      const coldScore = Math.round(flightScore * 0.4 + hotelScore * 0.6);
      
      return {
        ...city,
        avg_flight_price: flightPrice,
        avg_hotel_price: hotelPrice,
        cold_score: coldScore
      };
    });
    
    const sql = generateSQL(cities);
    const outputPath = path.join(__dirname, 'china_cities_prices.sql');
    fs.writeFileSync(outputPath, sql, 'utf-8');
    
    console.log(`\n✅ 生成 ${cities.length} 个城市估算数据`);
    console.log(`💾 SQL 已保存到: ${outputPath}`);
  }
  
  // 打印统计
  const allCities = chinaCities.map(city => {
    const flightPrice = estimateFlightPrice(city.name_cn);
    const hotelPrice = estimateHotelPrice(city.name_cn);
    const flightScore = Math.min(100, Math.max(0, (flightPrice - 500) / 15));
    const hotelScore = Math.min(100, Math.max(0, (hotelPrice - 150) / 4));
    const coldScore = Math.round(flightScore * 0.4 + hotelScore * 0.6);
    return { ...city, cold_score: coldScore, avg_flight_price: flightPrice, avg_hotel_price: hotelPrice };
  });
  
  const coldCities = allCities.filter(c => c.cold_score > 60);
  const hotCities = allCities.filter(c => c.cold_score < 30);
  const midCities = allCities.filter(c => c.cold_score >= 30 && c.cold_score <= 60);
  
  console.log(`\n📊 冷门指数分布：`);
  console.log(`  🔥 热门 (<30): ${hotCities.length} 个`);
  console.log(`  ⚡ 中等 (30-60): ${midCities.length} 个`);
  console.log(`  ❄️ 冷门 (>60): ${coldCities.length} 个`);
  
  console.log(`\n❄️ 冷门目的地 TOP 5：`);
  coldCities.sort((a, b) => b.cold_score - a.cold_score).slice(0, 5).forEach(c => {
    console.log(`  ${c.name_cn}: 冷门指数 ${c.cold_score}, 机票 ¥${c.avg_flight_price}, 酒店 ¥${c.avg_hotel_price}/晚`);
  });
  
  console.log(`\n🔥 热门目的地 TOP 5：`);
  hotCities.sort((a, b) => a.cold_score - b.cold_score).slice(0, 5).forEach(c => {
    console.log(`  ${c.name_cn}: 冷门指数 ${c.cold_score}, 机票 ¥${c.avg_flight_price}, 酒店 ¥${c.avg_hotel_price}/晚`);
  });
}

main();
