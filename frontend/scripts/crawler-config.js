/**
 * 携程酒店价格爬虫 - 配置文件
 * 
 * 使用说明：
 * 1. 先导出城市列表：node scripts/export-cities.js
 * 2. 爬取价格：node scripts/ctrip-hotel-crawler.js
 * 3. 导入数据库：node scripts/import-prices.js
 * 
 * 断点续爬：爬虫会自动保存进度到 progress.json
 */

module.exports = {
  // 爬取配置
  crawl: {
    // 每个城市之间的延迟（毫秒），建议 5000-15000
    delayMin: 5000,
    delayMax: 12000,
    // 请求超时（毫秒）
    timeout: 20000,
    // 最大重试次数
    maxRetries: 3,
    // 每爬取多少个城市保存一次进度
    saveInterval: 5,
  },
  
  // 目标日期（爬取该日期的酒店价格）
  targetDate: {
    checkIn: '2026-05-01',   // 五一入住
    checkOut: '2026-05-02',  // 五一退房
    holidayName: '五一',
    holidayYear: 2026,
  },
  
  // 也可以爬其他日期（国庆、春节等）
  // targetDate: {
  //   checkIn: '2026-10-01',
  //   checkOut: '2026-10-02',
  //   holidayName: '国庆',
  //   holidayYear: 2026,
  // },
  
  // 携程搜索 URL 模板
  ctrip: {
    // 国内城市搜索
    domesticSearch: (cityName) => 
      `https://hotels.ctrip.com/hotel/list?cityname=${encodeURIComponent(cityName)}&checkin=${module.exports.targetDate.checkIn}&checkout=${module.exports.targetDate.checkOut}`,
    // 通过关键词搜索（更通用）
    keywordSearch: (cityName) => 
      `https://hotels.ctrip.com/hotel/list?destination=${encodeURIComponent(cityName)}&checkin=${module.exports.targetDate.checkIn}&checkout=${module.exports.targetDate.checkOut}`,
  },
};
