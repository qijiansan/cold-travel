// 冷门旅行城市列表 - 用于爬虫
// 从 frontend/src/data/cityData.ts 同步

export const cities = [
  // 超冷门秘境 (1)
  { id: '1', name: '阿里', province: '西藏', searchKeyword: '西藏阿里地区' },
  { id: '2', name: '那曲', province: '西藏', searchKeyword: '西藏那曲' },
  { id: '3', name: '林芝', province: '西藏', searchKeyword: '西藏林芝' },
  { id: '4', name: '喀什', province: '新疆', searchKeyword: '新疆喀什' },
  { id: '5', name: '伊犁', province: '新疆', searchKeyword: '新疆伊犁' },
  { id: '6', name: '阿勒泰', province: '新疆', searchKeyword: '新疆阿勒泰' },
  { id: '7', name: '甘南', province: '甘肃', searchKeyword: '甘肃甘南' },
  { id: '8', name: '德令哈', province: '青海', searchKeyword: '青海德令哈' },
  { id: '9', name: '果洛', province: '青海', searchKeyword: '青海果洛' },
  { id: '10', name: '香格里拉', province: '云南', searchKeyword: '云南香格里拉' },
  
  // 冷门小众 (2)
  { id: '11', name: '腾冲', province: '云南', searchKeyword: '云南腾冲' },
  { id: '12', name: '雨崩', province: '云南', searchKeyword: '云南雨崩' },
  { id: '13', name: '肇兴', province: '贵州', searchKeyword: '贵州肇兴侗寨' },
  { id: '14', name: '镇远', province: '贵州', searchKeyword: '贵州镇远古城' },
  { id: '15', name: '荔波', province: '贵州', searchKeyword: '贵州荔波' },
  { id: '16', name: '凤凰', province: '湖南', searchKeyword: '湖南凤凰古城' },
  { id: '17', name: '芙蓉镇', province: '湖南', searchKeyword: '湖南芙蓉镇' },
  { id: '18', name: '阳朔', province: '广西', searchKeyword: '广西阳朔' },
  { id: '19', name: '涠洲岛', province: '广西', searchKeyword: '广西北海涠洲岛' },
  { id: '20', name: '东山岛', province: '福建', searchKeyword: '福建东山岛' },
  
  // 中等渐热 (3)
  { id: '21', name: '平遥', province: '山西', searchKeyword: '山西平遥古城' },
  { id: '22', name: '大同', province: '山西', searchKeyword: '山西大同' },
  { id: '23', name: '洛阳', province: '河南', searchKeyword: '河南洛阳' },
  { id: '24', name: '开封', province: '河南', searchKeyword: '河南开封' },
  { id: '25', name: '宏村', province: '安徽', searchKeyword: '安徽宏村' },
  { id: '26', name: '婺源', province: '江西', searchKeyword: '江西婺源' },
  { id: '27', name: '景德镇', province: '江西', searchKeyword: '江西景德镇' },
  { id: '28', name: '恩施', province: '湖北', searchKeyword: '湖北恩施' },
  { id: '29', name: '张家界', province: '湖南', searchKeyword: '湖南张家界' },
  { id: '30', name: '稻城亚丁', province: '四川', searchKeyword: '四川稻城亚丁' },
  
  // 较热网红 (4)
  { id: '31', name: '丽江', province: '云南', searchKeyword: '云南丽江' },
  { id: '32', name: '大理', province: '云南', searchKeyword: '云南大理' },
  { id: '33', name: '西递宏村', province: '安徽', searchKeyword: '安徽西递' },
  { id: '34', name: '黄山', province: '安徽', searchKeyword: '安徽黄山' },
  { id: '35', name: '九寨沟', province: '四川', searchKeyword: '四川九寨沟' },
  { id: '36', name: '峨眉山', province: '四川', searchKeyword: '四川峨眉山' },
  { id: '37', name: '乐山大佛', province: '四川', searchKeyword: '四川乐山' },
  { id: '38', name: '阆中', province: '四川', searchKeyword: '四川阆中古城' },
  { id: '39', name: '西江千户苗寨', province: '贵州', searchKeyword: '贵州西江千户苗寨' },
  { id: '40', name: '黄果树', province: '贵州', searchKeyword: '贵州黄果树瀑布' },
  
  // 热门大众 (5)
  { id: '41', name: '北京', province: '北京', searchKeyword: '北京' },
  { id: '42', name: '上海', province: '上海', searchKeyword: '上海' },
  { id: '43', name: '成都', province: '四川', searchKeyword: '四川成都' },
  { id: '44', name: '西安', province: '陕西', searchKeyword: '陕西西安' },
  { id: '45', name: '杭州', province: '浙江', searchKeyword: '浙江杭州' },
  { id: '46', name: '重庆', province: '重庆', searchKeyword: '重庆' },
  { id: '47', name: '南京', province: '江苏', searchKeyword: '江苏南京' },
  { id: '48', name: '广州', province: '广东', searchKeyword: '广东广州' },
  { id: '49', name: '深圳', province: '广东', searchKeyword: '广东深圳' },
  { id: '50', name: '苏州', province: '江苏', searchKeyword: '江苏苏州' },
];

// 测试日期配置
export const dateConfig = {
  // 非节假日（基线）- 选一个普通工作日
  baseline: {
    checkIn: '2026-05-12', // 周二
    checkOut: '2026-05-13'
  },
  // 节假日（对比）- 选一个热门假期
  holiday: {
    checkIn: '2026-05-01', // 五一假期
    checkOut: '2026-05-02'
  }
};
