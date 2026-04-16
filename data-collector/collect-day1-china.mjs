// ============================================================
// Day 1 中国城市酒店价格采集 - 200 个城市
// 五一 2026 vs 非节假日真实价格
// ============================================================

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// API 配置
const API_KEY = 'ef6f46c7demshadf72996917036fp1a123ajsn52fcacb62cc5';
const BASE = 'https://booking-com.p.rapidapi.com';
const HEADERS = {
  'x-rapidapi-key': API_KEY,
  'x-rapidapi-host': 'booking-com.p.rapidapi.com'
};

// 日期配置
const HOLIDAY_CHECKIN = '2026-05-01';
const HOLIDAY_CHECKOUT = '2026-05-03';
const NORMAL_CHECKIN = '2026-05-18';
const NORMAL_CHECKOUT = '2026-05-20';

// 输出文件
const OUTPUT_FILE = path.join(__dirname, 'real-prices-day1-china.json');
const CHECKPOINT_FILE = path.join(__dirname, 'real-prices-day1-china-checkpoint.json');

// 采集配置
const DELAY_MS = 2000; // API 调用间隔
const MAX_RETRIES = 3; // 失败重试次数
const SAVE_INTERVAL = 20; // 每 20 个城市保存一次
const TARGET_CITIES = 200; // 目标采集 200 个城市

// 已有数据跳过列表
const SKIP_CITIES_CN = [
  // 携程数据（10 个）
  '三亚', '上海', '北京', '成都', '杭州', '厦门', '桂林', '丽江', '大理', '西安',
  // Booking 已有数据
  '琅勃拉邦', '万荣', '蒲甘', '茵莱湖', '第比利斯', '卡兹别克', '撒马尔罕', '希瓦', 
  '培拉特', '吉诺卡斯特', '莫斯塔尔', '奥赫里德', '拉利贝拉', '舍夫沙万', '索苏斯弗雷', 
  '库斯科', '阿雷基帕', '安提瓜', '圣米格尔德阿连德', '萨武萨武', '测试导入', '清迈', 
  '龙目岛', '沙巴', '科尔马', '哈尔施塔特', '五渔村', '辛特拉', '安纳西', '罗滕堡', 
  '索维拉', '桑给巴尔', '卢克索', '卡塔赫纳', '乌尤尼', '皇后镇', '大溪地', '苏瓦', 
  '朗伊尔城', '乌斯怀亚', '贝尔格莱德', '圣托里尼', '塞维利亚', '马丘比丘', '瓦尔帕莱索', 
  '瓜纳华托', '芽庄', '琅南塔', '会安', '加德满都', '博卡拉', '巴厘岛', '伊斯坦布尔'
];

// 中国城市数据（从 collect_all_cities.mjs 提取）
const ALL_CITIES = [
  // === 直辖市 ===
  {name_cn:'北京',name_en:'Beijing',province:'北京市',tier:'一线'},
  {name_cn:'上海',name_en:'Shanghai',province:'上海市',tier:'一线'},
  {name_cn:'天津',name_en:'Tianjin',province:'天津市',tier:'新一线'},
  {name_cn:'重庆',name_en:'Chongqing',province:'重庆市',tier:'新一线'},

  // === 河北省 ===
  {name_cn:'石家庄',name_en:'Shijiazhuang',province:'河北省',tier:'二线'},
  {name_cn:'唐山',name_en:'Tangshan',province:'河北省',tier:'三线'},
  {name_cn:'秦皇岛',name_en:'Qinhuangdao',province:'河北省',tier:'三线'},
  {name_cn:'邯郸',name_en:'Handan',province:'河北省',tier:'四线'},
  {name_cn:'邢台',name_en:'Xingtai',province:'河北省',tier:'四线'},
  {name_cn:'保定',name_en:'Baoding',province:'河北省',tier:'三线'},
  {name_cn:'张家口',name_en:'Zhangjiakou',province:'河北省',tier:'四线'},
  {name_cn:'承德',name_en:'Chengde',province:'河北省',tier:'三线'},
  {name_cn:'沧州',name_en:'Cangzhou',province:'河北省',tier:'四线'},
  {name_cn:'廊坊',name_en:'Langfang',province:'河北省',tier:'四线'},
  {name_cn:'衡水',name_en:'Hengshui',province:'河北省',tier:'四线'},

  // === 山西省 ===
  {name_cn:'太原',name_en:'Taiyuan',province:'山西省',tier:'二线'},
  {name_cn:'大同',name_en:'Datong',province:'山西省',tier:'四线'},
  {name_cn:'阳泉',name_en:'Yangquan',province:'山西省',tier:'四线'},
  {name_cn:'长治',name_en:'Changzhi',province:'山西省',tier:'四线'},
  {name_cn:'晋城',name_en:'Jincheng',province:'山西省',tier:'四线'},
  {name_cn:'朔州',name_en:'Shuozhou',province:'山西省',tier:'四线'},
  {name_cn:'晋中',name_en:'Jinzhong',province:'山西省',tier:'四线'},
  {name_cn:'运城',name_en:'Yuncheng',province:'山西省',tier:'四线'},
  {name_cn:'忻州',name_en:'Xinzhou',province:'山西省',tier:'四线'},
  {name_cn:'临汾',name_en:'Linfen',province:'山西省',tier:'四线'},
  {name_cn:'吕梁',name_en:'Lvliang',province:'山西省',tier:'四线'},

  // === 内蒙古自治区 ===
  {name_cn:'呼和浩特',name_en:'Hohhot',province:'内蒙古',tier:'二线'},
  {name_cn:'包头',name_en:'Baotou',province:'内蒙古',tier:'三线'},
  {name_cn:'乌海',name_en:'Wuhai',province:'内蒙古',tier:'五线'},
  {name_cn:'赤峰',name_en:'Chifeng',province:'内蒙古',tier:'四线'},
  {name_cn:'通辽',name_en:'Tongliao',province:'内蒙古',tier:'四线'},
  {name_cn:'鄂尔多斯',name_en:'Ordos',province:'内蒙古',tier:'四线'},
  {name_cn:'呼伦贝尔',name_en:'Hulunbuir',province:'内蒙古',tier:'三线'},
  {name_cn:'巴彦淖尔',name_en:'Bayannur',province:'内蒙古',tier:'四线'},
  {name_cn:'乌兰察布',name_en:'Ulanqab',province:'内蒙古',tier:'四线'},
  {name_cn:'兴安盟',name_en:'Hinggan',province:'内蒙古',tier:'五线'},
  {name_cn:'锡林郭勒盟',name_en:'Xilingol',province:'内蒙古',tier:'五线'},
  {name_cn:'阿拉善盟',name_en:'Alxa',province:'内蒙古',tier:'五线'},

  // === 辽宁省 ===
  {name_cn:'沈阳',name_en:'Shenyang',province:'辽宁省',tier:'二线'},
  {name_cn:'大连',name_en:'Dalian',province:'辽宁省',tier:'二线'},
  {name_cn:'鞍山',name_en:'Anshan',province:'辽宁省',tier:'四线'},
  {name_cn:'抚顺',name_en:'Fushun',province:'辽宁省',tier:'四线'},
  {name_cn:'本溪',name_en:'Benxi',province:'辽宁省',tier:'四线'},
  {name_cn:'丹东',name_en:'Dandong',province:'辽宁省',tier:'四线'},
  {name_cn:'锦州',name_en:'Jinzhou',province:'辽宁省',tier:'四线'},
  {name_cn:'营口',name_en:'Yingkou',province:'辽宁省',tier:'四线'},
  {name_cn:'阜新',name_en:'Fuxin',province:'辽宁省',tier:'四线'},
  {name_cn:'辽阳',name_en:'Liaoyang',province:'辽宁省',tier:'四线'},
  {name_cn:'盘锦',name_en:'Panjin',province:'辽宁省',tier:'四线'},
  {name_cn:'铁岭',name_en:'Tieling',province:'辽宁省',tier:'四线'},
  {name_cn:'朝阳',name_en:'Chaoyang',province:'辽宁省',tier:'四线'},
  {name_cn:'葫芦岛',name_en:'Huludao',province:'辽宁省',tier:'四线'},

  // === 吉林省 ===
  {name_cn:'长春',name_en:'Changchun',province:'吉林省',tier:'二线'},
  {name_cn:'吉林',name_en:'Jilin',province:'吉林省',tier:'三线'},
  {name_cn:'四平',name_en:'Siping',province:'吉林省',tier:'四线'},
  {name_cn:'辽源',name_en:'Liaoyuan',province:'吉林省',tier:'四线'},
  {name_cn:'通化',name_en:'Tonghua',province:'吉林省',tier:'四线'},
  {name_cn:'白山',name_en:'Baishan',province:'吉林省',tier:'四线'},
  {name_cn:'松原',name_en:'Songyuan',province:'吉林省',tier:'四线'},
  {name_cn:'白城',name_en:'Baicheng',province:'吉林省',tier:'四线'},
  {name_cn:'延边',name_en:'Yanbian',province:'吉林省',tier:'四线'},

  // === 黑龙江省 ===
  {name_cn:'哈尔滨',name_en:'Harbin',province:'黑龙江省',tier:'二线'},
  {name_cn:'齐齐哈尔',name_en:'Qiqihar',province:'黑龙江省',tier:'四线'},
  {name_cn:'鸡西',name_en:'Jixi',province:'黑龙江省',tier:'四线'},
  {name_cn:'鹤岗',name_en:'Hegang',province:'黑龙江省',tier:'五线'},
  {name_cn:'双鸭山',name_en:'Shuangyashan',province:'黑龙江省',tier:'五线'},
  {name_cn:'大庆',name_en:'Daqing',province:'黑龙江省',tier:'三线'},
  {name_cn:'伊春',name_en:'Yichun',province:'黑龙江省',tier:'四线'},
  {name_cn:'佳木斯',name_en:'Jiamusi',province:'黑龙江省',tier:'四线'},
  {name_cn:'七台河',name_en:'Qitaihe',province:'黑龙江省',tier:'四线'},
  {name_cn:'牡丹江',name_en:'Mudanjiang',province:'黑龙江省',tier:'四线'},
  {name_cn:'黑河',name_en:'Heihe',province:'黑龙江省',tier:'四线'},
  {name_cn:'绥化',name_en:'Suihua',province:'黑龙江省',tier:'四线'},
  {name_cn:'大兴安岭',name_en:'Daxinganling',province:'黑龙江省',tier:'五线'},

  // === 江苏省 ===
  {name_cn:'南京',name_en:'Nanjing',province:'江苏省',tier:'新一线'},
  {name_cn:'无锡',name_en:'Wuxi',province:'江苏省',tier:'三线'},
  {name_cn:'徐州',name_en:'Xuzhou',province:'江苏省',tier:'三线'},
  {name_cn:'常州',name_en:'Changzhou',province:'江苏省',tier:'三线'},
  {name_cn:'苏州',name_en:'Suzhou',province:'江苏省',tier:'新一线'},
  {name_cn:'南通',name_en:'Nantong',province:'江苏省',tier:'三线'},
  {name_cn:'连云港',name_en:'Lianyungang',province:'江苏省',tier:'四线'},
  {name_cn:'淮安',name_en:'Huai\'an',province:'江苏省',tier:'四线'},
  {name_cn:'盐城',name_en:'Yancheng',province:'江苏省',tier:'四线'},
  {name_cn:'扬州',name_en:'Yangzhou',province:'江苏省',tier:'三线'},
  {name_cn:'镇江',name_en:'Zhenjiang',province:'江苏省',tier:'三线'},
  {name_cn:'泰州',name_en:'Taizhou_Jiangsu',province:'江苏省',tier:'四线'},
  {name_cn:'宿迁',name_en:'Suqian',province:'江苏省',tier:'四线'},

  // === 浙江省 ===
  {name_cn:'杭州',name_en:'Hangzhou',province:'浙江省',tier:'新一线'},
  {name_cn:'宁波',name_en:'Ningbo',province:'浙江省',tier:'二线'},
  {name_cn:'温州',name_en:'Wenzhou',province:'浙江省',tier:'三线'},
  {name_cn:'嘉兴',name_en:'Jiaxing',province:'浙江省',tier:'三线'},
  {name_cn:'湖州',name_en:'Huzhou',province:'浙江省',tier:'三线'},
  {name_cn:'绍兴',name_en:'Shaoxing',province:'浙江省',tier:'三线'},
  {name_cn:'金华',name_en:'Jinhua',province:'浙江省',tier:'三线'},
  {name_cn:'衢州',name_en:'Quzhou',province:'浙江省',tier:'四线'},
  {name_cn:'舟山',name_en:'Zhoushan',province:'浙江省',tier:'三线'},
  {name_cn:'台州',name_en:'Taizhou_Zhejiang',province:'浙江省',tier:'三线'},
  {name_cn:'丽水',name_en:'Lishui',province:'浙江省',tier:'四线'},

  // === 安徽省 ===
  {name_cn:'合肥',name_en:'Hefei',province:'安徽省',tier:'二线'},
  {name_cn:'芜湖',name_en:'Wuhu',province:'安徽省',tier:'三线'},
  {name_cn:'蚌埠',name_en:'Bengbu',province:'安徽省',tier:'四线'},
  {name_cn:'淮南',name_en:'Huainan',province:'安徽省',tier:'四线'},
  {name_cn:'马鞍山',name_en:'Maanshan',province:'安徽省',tier:'四线'},
  {name_cn:'淮北',name_en:'Huaibei',province:'安徽省',tier:'四线'},
  {name_cn:'铜陵',name_en:'Tongling',province:'安徽省',tier:'四线'},
  {name_cn:'安庆',name_en:'Anqing',province:'安徽省',tier:'四线'},
  {name_cn:'黄山',name_en:'Huangshan',province:'安徽省',tier:'三线'},
  {name_cn:'滁州',name_en:'Chuzhou',province:'安徽省',tier:'四线'},
  {name_cn:'阜阳',name_en:'Fuyang',province:'安徽省',tier:'四线'},
  {name_cn:'宿州',name_en:'Suzhou_Anhui',province:'安徽省',tier:'四线'},
  {name_cn:'六安',name_en:'Lu\'an',province:'安徽省',tier:'四线'},
  {name_cn:'亳州',name_en:'Bozhou',province:'安徽省',tier:'四线'},
  {name_cn:'池州',name_en:'Chizhou',province:'安徽省',tier:'四线'},
  {name_cn:'宣城',name_en:'Xuancheng',province:'安徽省',tier:'四线'},

  // === 福建省 ===
  {name_cn:'福州',name_en:'Fuzhou',province:'福建省',tier:'二线'},
  {name_cn:'厦门',name_en:'Xiamen',province:'福建省',tier:'二线'},
  {name_cn:'莆田',name_en:'Putian',province:'福建省',tier:'四线'},
  {name_cn:'三明',name_en:'Sanming',province:'福建省',tier:'四线'},
  {name_cn:'泉州',name_en:'Quanzhou',province:'福建省',tier:'三线'},
  {name_cn:'漳州',name_en:'Zhangzhou',province:'福建省',tier:'四线'},
  {name_cn:'南平',name_en:'Nanping',province:'福建省',tier:'四线'},
  {name_cn:'龙岩',name_en:'Longyan',province:'福建省',tier:'四线'},
  {name_cn:'宁德',name_en:'Ningde',province:'福建省',tier:'四线'},

  // === 江西省 ===
  {name_cn:'南昌',name_en:'Nanchang',province:'江西省',tier:'二线'},
  {name_cn:'景德镇',name_en:'Jingdezhen',province:'江西省',tier:'四线'},
  {name_cn:'萍乡',name_en:'Pingxiang',province:'江西省',tier:'四线'},
  {name_cn:'九江',name_en:'Jiujiang',province:'江西省',tier:'四线'},
  {name_cn:'新余',name_en:'Xinyu',province:'江西省',tier:'四线'},
  {name_cn:'鹰潭',name_en:'Yingtan',province:'江西省',tier:'四线'},
  {name_cn:'赣州',name_en:'Ganzhou',province:'江西省',tier:'四线'},
  {name_cn:'吉安',name_en:'Ji\'an',province:'江西省',tier:'四线'},
  {name_cn:'宜春',name_en:'Yichun_Jiangxi',province:'江西省',tier:'四线'},
  {name_cn:'抚州',name_en:'Fuzhou_Jiangxi',province:'江西省',tier:'四线'},
  {name_cn:'上饶',name_en:'Shangrao',province:'江西省',tier:'四线'},

  // === 山东省 ===
  {name_cn:'济南',name_en:'Jinan',province:'山东省',tier:'二线'},
  {name_cn:'青岛',name_en:'Qingdao',province:'山东省',tier:'新一线'},
  {name_cn:'淄博',name_en:'Zibo',province:'山东省',tier:'三线'},
  {name_cn:'枣庄',name_en:'Zaozhuang',province:'山东省',tier:'四线'},
  {name_cn:'东营',name_en:'Dongying',province:'山东省',tier:'四线'},
  {name_cn:'烟台',name_en:'Yantai',province:'山东省',tier:'二线'},
  {name_cn:'潍坊',name_en:'Weifang',province:'山东省',tier:'三线'},
  {name_cn:'济宁',name_en:'Jining',province:'山东省',tier:'四线'},
  {name_cn:'泰安',name_en:'Tai\'an',province:'山东省',tier:'四线'},
  {name_cn:'威海',name_en:'Weihai',province:'山东省',tier:'三线'},
  {name_cn:'日照',name_en:'Rizhao',province:'山东省',tier:'四线'},
  {name_cn:'临沂',name_en:'Linyi',province:'山东省',tier:'四线'},
  {name_cn:'德州',name_en:'Dezhou',province:'山东省',tier:'四线'},
  {name_cn:'聊城',name_en:'Liaocheng',province:'山东省',tier:'四线'},
  {name_cn:'滨州',name_en:'Binzhou',province:'山东省',tier:'四线'},
  {name_cn:'菏泽',name_en:'Heze',province:'山东省',tier:'四线'},

  // === 河南省 ===
  {name_cn:'郑州',name_en:'Zhengzhou',province:'河南省',tier:'新一线'},
  {name_cn:'开封',name_en:'Kaifeng',province:'河南省',tier:'四线'},
  {name_cn:'洛阳',name_en:'Luoyang',province:'河南省',tier:'三线'},
  {name_cn:'平顶山',name_en:'Pingdingshan',province:'河南省',tier:'四线'},
  {name_cn:'安阳',name_en:'Anyang',province:'河南省',tier:'四线'},
  {name_cn:'鹤壁',name_en:'Hebi',province:'河南省',tier:'四线'},
  {name_cn:'新乡',name_en:'Xinxiang',province:'河南省',tier:'四线'},
  {name_cn:'焦作',name_en:'Jiaozuo',province:'河南省',tier:'四线'},
  {name_cn:'濮阳',name_en:'Puyang',province:'河南省',tier:'四线'},
  {name_cn:'许昌',name_en:'Xuchang',province:'河南省',tier:'四线'},
  {name_cn:'漯河',name_en:'Luohe',province:'河南省',tier:'四线'},
  {name_cn:'三门峡',name_en:'Sanmenxia',province:'河南省',tier:'四线'},
  {name_cn:'南阳',name_en:'Nanyang',province:'河南省',tier:'四线'},
  {name_cn:'商丘',name_en:'Shangqiu',province:'河南省',tier:'四线'},
  {name_cn:'信阳',name_en:'Xinyang',province:'河南省',tier:'四线'},
  {name_cn:'周口',name_en:'Zhoukou',province:'河南省',tier:'四线'},
  {name_cn:'驻马店',name_en:'Zhumadian',province:'河南省',tier:'四线'},

  // === 湖北省 ===
  {name_cn:'武汉',name_en:'Wuhan',province:'湖北省',tier:'新一线'},
  {name_cn:'黄石',name_en:'Huangshi',province:'湖北省',tier:'四线'},
  {name_cn:'十堰',name_en:'Shiyan',province:'湖北省',tier:'四线'},
  {name_cn:'宜昌',name_en:'Yichang',province:'湖北省',tier:'三线'},
  {name_cn:'襄阳',name_en:'Xiangyang',province:'湖北省',tier:'四线'},
  {name_cn:'鄂州',name_en:'Ezhou',province:'湖北省',tier:'四线'},
  {name_cn:'荆门',name_en:'Jingmen',province:'湖北省',tier:'四线'},
  {name_cn:'孝感',name_en:'Xiaogan',province:'湖北省',tier:'四线'},
  {name_cn:'荆州',name_en:'Jingzhou',province:'湖北省',tier:'四线'},
  {name_cn:'黄冈',name_en:'Huanggang',province:'湖北省',tier:'四线'},
  {name_cn:'咸宁',name_en:'Xianning',province:'湖北省',tier:'四线'},
  {name_cn:'随州',name_en:'Suizhou',province:'湖北省',tier:'四线'},
  {name_cn:'恩施',name_en:'Enshi',province:'湖北省',tier:'四线'},

  // === 湖南省 ===
  {name_cn:'长沙',name_en:'Changsha',province:'湖南省',tier:'新一线'},
  {name_cn:'株洲',name_en:'Zhuzhou',province:'湖南省',tier:'四线'},
  {name_cn:'湘潭',name_en:'Xiangtan',province:'湖南省',tier:'四线'},
  {name_cn:'衡阳',name_en:'Hengyang',province:'湖南省',tier:'四线'},
  {name_cn:'邵阳',name_en:'Shaoyang',province:'湖南省',tier:'四线'},
  {name_cn:'岳阳',name_en:'Yueyang',province:'湖南省',tier:'四线'},
  {name_cn:'常德',name_en:'Changde',province:'湖南省',tier:'四线'},
  {name_cn:'张家界',name_en:'Zhangjiajie',province:'湖南省',tier:'三线'},
  {name_cn:'益阳',name_en:'Yiyang',province:'湖南省',tier:'四线'},
  {name_cn:'郴州',name_en:'Chenzhou',province:'湖南省',tier:'四线'},
  {name_cn:'永州',name_en:'Yongzhou',province:'湖南省',tier:'四线'},
  {name_cn:'怀化',name_en:'Huaihua',province:'湖南省',tier:'四线'},
  {name_cn:'娄底',name_en:'Loudi',province:'湖南省',tier:'四线'},
  {name_cn:'湘西',name_en:'Xiangxi',province:'湖南省',tier:'四线'},

  // === 广东省 ===
  {name_cn:'广州',name_en:'Guangzhou',province:'广东省',tier:'一线'},
  {name_cn:'韶关',name_en:'Shaoguan',province:'广东省',tier:'四线'},
  {name_cn:'深圳',name_en:'Shenzhen',province:'广东省',tier:'一线'},
  {name_cn:'珠海',name_en:'Zhuhai',province:'广东省',tier:'三线'},
  {name_cn:'汕头',name_en:'Shantou',province:'广东省',tier:'四线'},
  {name_cn:'佛山',name_en:'Foshan',province:'广东省',tier:'三线'},
  {name_cn:'江门',name_en:'Jiangmen',province:'广东省',tier:'四线'},
  {name_cn:'湛江',name_en:'Zhanjiang',province:'广东省',tier:'四线'},
  {name_cn:'茂名',name_en:'Maoming',province:'广东省',tier:'四线'},
  {name_cn:'肇庆',name_en:'Zhaoqing',province:'广东省',tier:'四线'},
  {name_cn:'惠州',name_en:'Huizhou',province:'广东省',tier:'三线'},
  {name_cn:'梅州',name_en:'Meizhou',province:'广东省',tier:'四线'},
  {name_cn:'汕尾',name_en:'Shanwei',province:'广东省',tier:'四线'},
  {name_cn:'河源',name_en:'Heyuan',province:'广东省',tier:'四线'},
  {name_cn:'阳江',name_en:'Yangjiang',province:'广东省',tier:'四线'},
  {name_cn:'清远',name_en:'Qingyuan',province:'广东省',tier:'四线'},
  {name_cn:'东莞',name_en:'Dongguan',province:'广东省',tier:'新一线'},
  {name_cn:'中山',name_en:'Zhongshan',province:'广东省',tier:'三线'},
  {name_cn:'潮州',name_en:'Chaozhou',province:'广东省',tier:'四线'},
  {name_cn:'揭阳',name_en:'Jieyang',province:'广东省',tier:'四线'},
  {name_cn:'云浮',name_en:'Yunfu',province:'广东省',tier:'四线'},

  // === 广西壮族自治区 ===
  {name_cn:'南宁',name_en:'Nanning',province:'广西',tier:'二线'},
  {name_cn:'柳州',name_en:'Liuzhou',province:'广西',tier:'四线'},
  {name_cn:'桂林',name_en:'Guilin',province:'广西',tier:'三线'},
  {name_cn:'梧州',name_en:'Wuzhou',province:'广西',tier:'四线'},
  {name_cn:'北海',name_en:'Beihai',province:'广西',tier:'四线'},
  {name_cn:'防城港',name_en:'Fangchenggang',province:'广西',tier:'四线'},
  {name_cn:'钦州',name_en:'Qinzhou',province:'广西',tier:'四线'},
  {name_cn:'贵港',name_en:'Guigang',province:'广西',tier:'四线'},
  {name_cn:'玉林',name_en:'Yulin',province:'广西',tier:'四线'},
  {name_cn:'百色',name_en:'Baise',province:'广西',tier:'四线'},
  {name_cn:'贺州',name_en:'Hezhou',province:'广西',tier:'四线'},
  {name_cn:'河池',name_en:'Hechi',province:'广西',tier:'四线'},
  {name_cn:'来宾',name_en:'Laibin',province:'广西',tier:'四线'},
  {name_cn:'崇左',name_en:'Chongzuo',province:'广西',tier:'四线'},

  // === 海南省 ===
  {name_cn:'海口',name_en:'Haikou',province:'海南省',tier:'三线'},
  {name_cn:'三亚',name_en:'Sanya',province:'海南省',tier:'三线'},
  {name_cn:'三沙',name_en:'Sansha',province:'海南省',tier:'五线'},
  {name_cn:'儋州',name_en:'Danzhou',province:'海南省',tier:'五线'},

  // === 四川省 ===
  {name_cn:'成都',name_en:'Chengdu',province:'四川省',tier:'新一线'},
  {name_cn:'自贡',name_en:'Zigong',province:'四川省',tier:'四线'},
  {name_cn:'攀枝花',name_en:'Panzhihua',province:'四川省',tier:'四线'},
  {name_cn:'泸州',name_en:'Luzhou',province:'四川省',tier:'四线'},
  {name_cn:'德阳',name_en:'Deyang',province:'四川省',tier:'四线'},
  {name_cn:'绵阳',name_en:'Mianyang',province:'四川省',tier:'三线'},
  {name_cn:'广元',name_en:'Guangyuan',province:'四川省',tier:'四线'},
  {name_cn:'遂宁',name_en:'Suining',province:'四川省',tier:'四线'},
  {name_cn:'内江',name_en:'Neijiang',province:'四川省',tier:'四线'},
  {name_cn:'乐山',name_en:'Leshan',province:'四川省',tier:'四线'},
  {name_cn:'南充',name_en:'Nanchong',province:'四川省',tier:'四线'},
  {name_cn:'眉山',name_en:'Meishan',province:'四川省',tier:'四线'},
  {name_cn:'宜宾',name_en:'Yibin',province:'四川省',tier:'四线'},
  {name_cn:'广安',name_en:'Guang\'an',province:'四川省',tier:'四线'},
  {name_cn:'达州',name_en:'Dazhou',province:'四川省',tier:'四线'},
  {name_cn:'雅安',name_en:'Ya\'an',province:'四川省',tier:'四线'},
  {name_cn:'巴中',name_en:'Bazhong',province:'四川省',tier:'四线'},
  {name_cn:'资阳',name_en:'Ziyang',province:'四川省',tier:'四线'},
  {name_cn:'阿坝',name_en:'Aba',province:'四川省',tier:'三线'},
  {name_cn:'甘孜',name_en:'Garze',province:'四川省',tier:'三线'},
  {name_cn:'凉山',name_en:'Liangshan',province:'四川省',tier:'四线'},

  // === 贵州省 ===
  {name_cn:'贵阳',name_en:'Guiyang',province:'贵州省',tier:'二线'},
  {name_cn:'六盘水',name_en:'Liupanshui',province:'贵州省',tier:'四线'},
  {name_cn:'遵义',name_en:'Zunyi',province:'贵州省',tier:'四线'},
  {name_cn:'安顺',name_en:'Anshun',province:'贵州省',tier:'四线'},
  {name_cn:'毕节',name_en:'Bijie',province:'贵州省',tier:'四线'},
  {name_cn:'铜仁',name_en:'Tongren',province:'贵州省',tier:'四线'},
  {name_cn:'黔西南',name_en:'Qianxinan',province:'贵州省',tier:'四线'},
  {name_cn:'黔东南',name_en:'Qiandongnan',province:'贵州省',tier:'四线'},
  {name_cn:'黔南',name_en:'Qiannan',province:'贵州省',tier:'四线'},

  // === 云南省 ===
  {name_cn:'昆明',name_en:'Kunming',province:'云南省',tier:'二线'},
  {name_cn:'曲靖',name_en:'Qujing',province:'云南省',tier:'四线'},
  {name_cn:'玉溪',name_en:'Yuxi',province:'云南省',tier:'四线'},
  {name_cn:'保山',name_en:'Baoshan',province:'云南省',tier:'四线'},
  {name_cn:'昭通',name_en:'Zhaotong',province:'云南省',tier:'四线'},
  {name_cn:'丽江',name_en:'Lijiang',province:'云南省',tier:'三线'},
  {name_cn:'普洱',name_en:'Pu\'er',province:'云南省',tier:'四线'},
  {name_cn:'临沧',name_en:'Lincang',province:'云南省',tier:'四线'},
  {name_cn:'楚雄',name_en:'Chuxiong',province:'云南省',tier:'四线'},
  {name_cn:'红河',name_en:'Honghe',province:'云南省',tier:'四线'},
  {name_cn:'文山',name_en:'Wenshan',province:'云南省',tier:'四线'},
  {name_cn:'西双版纳',name_en:'Xishuangbanna',province:'云南省',tier:'三线'},
  {name_cn:'大理',name_en:'Dali',province:'云南省',tier:'三线'},
  {name_cn:'德宏',name_en:'Dehong',province:'云南省',tier:'四线'},
  {name_cn:'怒江',name_en:'Nujiang',province:'云南省',tier:'五线'},
  {name_cn:'迪庆',name_en:'Diqing',province:'云南省',tier:'四线'},

  // === 西藏自治区 ===
  {name_cn:'拉萨',name_en:'Lhasa',province:'西藏',tier:'三线'},
  {name_cn:'日喀则',name_en:'Shigatse',province:'西藏',tier:'五线'},
  {name_cn:'昌都',name_en:'Chamdo',province:'西藏',tier:'五线'},
  {name_cn:'山南',name_en:'Shannan',province:'西藏',tier:'五线'},
  {name_cn:'那曲',name_en:'Nagqu',province:'西藏',tier:'五线'},
  {name_cn:'阿里',name_en:'Ngari',province:'西藏',tier:'五线'},
  {name_cn:'林芝',name_en:'Nyingchi',province:'西藏',tier:'四线'},

  // === 陕西省 ===
  {name_cn:'西安',name_en:'Xian',province:'陕西省',tier:'新一线'},
  {name_cn:'铜川',name_en:'Tongchuan',province:'陕西省',tier:'四线'},
  {name_cn:'宝鸡',name_en:'Baoji',province:'陕西省',tier:'四线'},
  {name_cn:'咸阳',name_en:'Xianyang',province:'陕西省',tier:'四线'},
  {name_cn:'渭南',name_en:'Weinan',province:'陕西省',tier:'四线'},
  {name_cn:'延安',name_en:'Yan\'an',province:'陕西省',tier:'四线'},
  {name_cn:'汉中',name_en:'Hanzhong',province:'陕西省',tier:'四线'},
  {name_cn:'榆林',name_en:'Yulin_Shaanxi',province:'陕西省',tier:'四线'},
  {name_cn:'安康',name_en:'Ankang',province:'陕西省',tier:'四线'},
  {name_cn:'商洛',name_en:'Shangluo',province:'陕西省',tier:'四线'},

  // === 甘肃省 ===
  {name_cn:'兰州',name_en:'Lanzhou',province:'甘肃省',tier:'二线'},
  {name_cn:'嘉峪关',name_en:'Jiayuguan',province:'甘肃省',tier:'四线'},
  {name_cn:'金昌',name_en:'Jinchang',province:'甘肃省',tier:'四线'},
  {name_cn:'白银',name_en:'Baiyin',province:'甘肃省',tier:'四线'},
  {name_cn:'天水',name_en:'Tianshui',province:'甘肃省',tier:'四线'},
  {name_cn:'武威',name_en:'Wuwei',province:'甘肃省',tier:'四线'},
  {name_cn:'张掖',name_en:'Zhangye',province:'甘肃省',tier:'四线'},
  {name_cn:'平凉',name_en:'Pingliang',province:'甘肃省',tier:'四线'},
  {name_cn:'酒泉',name_en:'Jiuquan',province:'甘肃省',tier:'四线'},
  {name_cn:'庆阳',name_en:'Qingyang',province:'甘肃省',tier:'四线'},
  {name_cn:'定西',name_en:'Dingxi',province:'甘肃省',tier:'四线'},
  {name_cn:'陇南',name_en:'Longnan',province:'甘肃省',tier:'四线'},
  {name_cn:'临夏',name_en:'Linxia',province:'甘肃省',tier:'五线'},
  {name_cn:'甘南',name_en:'Gannan',province:'甘肃省',tier:'五线'},

  // === 青海省 ===
  {name_cn:'西宁',name_en:'Xining',province:'青海省',tier:'三线'},
  {name_cn:'海东',name_en:'Haidong',province:'青海省',tier:'五线'},
  {name_cn:'海北',name_en:'Haibei',province:'青海省',tier:'五线'},
  {name_cn:'黄南',name_en:'Huangnan',province:'青海省',tier:'五线'},
  {name_cn:'海南',name_en:'Hainan_Zang',province:'青海省',tier:'五线'},
  {name_cn:'果洛',name_en:'Golog',province:'青海省',tier:'五线'},
  {name_cn:'玉树',name_en:'Yushu',province:'青海省',tier:'五线'},
  {name_cn:'海西',name_en:'Haixi',province:'青海省',tier:'五线'},

  // === 宁夏回族自治区 ===
  {name_cn:'银川',name_en:'Yinchuan',province:'宁夏',tier:'三线'},
  {name_cn:'石嘴山',name_en:'Shizuishan',province:'宁夏',tier:'四线'},
  {name_cn:'吴忠',name_en:'Wuzhong',province:'宁夏',tier:'四线'},
  {name_cn:'固原',name_en:'Guyuan',province:'宁夏',tier:'四线'},
  {name_cn:'中卫',name_en:'Zhongwei',province:'宁夏',tier:'四线'},

  // === 新疆维吾尔自治区 ===
  {name_cn:'乌鲁木齐',name_en:'Urumqi',province:'新疆',tier:'二线'},
  {name_cn:'克拉玛依',name_en:'Karamay',province:'新疆',tier:'四线'},
  {name_cn:'吐鲁番',name_en:'Turpan',province:'新疆',tier:'四线'},
  {name_cn:'哈密',name_en:'Hami',province:'新疆',tier:'四线'},
  {name_cn:'昌吉',name_en:'Changji',province:'新疆',tier:'四线'},
  {name_cn:'博尔塔拉',name_en:'Bortala',province:'新疆',tier:'四线'},
  {name_cn:'巴音郭楞',name_en:'Bayingolin',province:'新疆',tier:'四线'},
  {name_cn:'阿克苏',name_en:'Aksu',province:'新疆',tier:'四线'},
  {name_cn:'克孜勒苏',name_en:'Kizilsu',province:'新疆',tier:'四线'},
  {name_cn:'喀什',name_en:'Kashgar',province:'新疆',tier:'四线'},
  {name_cn:'和田',name_en:'Hotan',province:'新疆',tier:'四线'},
  {name_cn:'伊犁',name_en:'Ili',province:'新疆',tier:'四线'},
  {name_cn:'塔城',name_en:'Tacheng',province:'新疆',tier:'四线'},
  {name_cn:'阿勒泰',name_en:'Altay',province:'新疆',tier:'四线'},

  // === 台湾省 ===
  {name_cn:'台北',name_en:'Taipei',province:'台湾',tier:'二线'},
  {name_cn:'高雄',name_en:'Kaohsiung',province:'台湾',tier:'三线'},
  {name_cn:'台中',name_en:'Taichung',province:'台湾',tier:'三线'},
  {name_cn:'台南',name_en:'Tainan',province:'台湾',tier:'四线'}
];

// ============================================================
// API 函数
// ============================================================

async function fetchWithRetry(url, retries = MAX_RETRIES) {
  for (let i = 0; i < retries; i++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);
      
      const resp = await fetch(url, { 
        headers: HEADERS,
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      
      if (resp.status === 429) {
        console.log(`  ⚠️ 速率限制，等待 5 秒...`);
        await new Promise(r => setTimeout(r, 5000));
        continue;
      }
      
      if (!resp.ok) {
        throw new Error(`${resp.status}: ${resp.statusText}`);
      }
      
      return await resp.json();
    } catch (error) {
      console.log(`  ⚠️ 请求失败 (${i + 1}/${retries}): ${error.message}`);
      if (i < retries - 1) {
        await new Promise(r => setTimeout(r, 2000 * (i + 1)));
      }
    }
  }
  return null;
}

async function searchLocation(cityName) {
  const url = `${BASE}/v1/hotels/locations?locale=en-gb&name=${encodeURIComponent(cityName)}`;
  const data = await fetchWithRetry(url);
  
  if (!data || !Array.isArray(data) || data.length === 0) {
    return null;
  }
  
  // 优先匹配中国城市
  const matched = data.find(d => d.cc1 === 'cn');
  if (matched) return matched;
  
  // 否则返回第一个城市类型的结果
  return data.find(d => d.dest_type === 'city') || data[0];
}

async function searchHotels(destId, destType, checkin, checkout) {
  const url = `${BASE}/v1/hotels/search?page_number=0&dest_type=${destType}&dest_id=${destId}&locale=en-gb&units=metric&include_adjacency=true&filter_by_currency=CNY&order_by=popularity&checkin_date=${checkin}&checkout_date=${checkout}&room_number=1&adults_number=2`;
  
  const data = await fetchWithRetry(url);
  
  if (!data || !data.result || data.result.length === 0) {
    return null;
  }
  
  // 提取价格数据
  const prices = data.result
    .map(h => h.min_total_price || h.price_breakdown?.gross_price)
    .filter(p => p !== null && p !== undefined && p > 0)
    .sort((a, b) => a - b);
  
  if (prices.length === 0) return null;
  
  // 计算前 20 个酒店的平均价格
  const sampleSize = Math.min(prices.length, 20);
  const avgPrice = prices.slice(0, sampleSize).reduce((a, b) => a + b, 0) / sampleSize;
  
  // Booking.com 返回的是入住总价格（2晚），转为每晚均价
  const nights = 2;
  return {
    count: prices.length,
    min: Math.round(prices[0] / nights),
    avg: Math.round(avgPrice / nights),
    max: Math.round(prices[prices.length - 1] / nights),
  };
}

// ============================================================
// 数据采集
// ============================================================

async function collectCityPrice(city) {
  // 搜索城市位置
  console.log(`  🔍 搜索城市：${city.name_en}`);
  let loc = await searchLocation(city.name_en);
  
  if (!loc) {
    // 尝试用中文名搜索
    console.log(`  🔍 尝试中文名：${city.name_cn}`);
    loc = await searchLocation(city.name_cn);
  }
  
  if (!loc || !loc.dest_id) {
    console.log(`  ❌ 未找到城市数据`);
    return null;
  }
  
  console.log(`  📍 dest_id: ${loc.dest_id}, type: ${loc.dest_type}, hotels: ${loc.nr_hotels || 'N/A'}`);
  
  // 采集非节假日价格
  console.log(`  📅 采集非节假日价格 (${NORMAL_CHECKIN} ~ ${NORMAL_CHECKOUT})`);
  const normalData = await searchHotels(loc.dest_id, loc.dest_type, NORMAL_CHECKIN, NORMAL_CHECKOUT);
  await new Promise(r => setTimeout(r, DELAY_MS));
  
  if (!normalData) {
    console.log(`  ⚠️ 非节假日无价格数据`);
    return null;
  }
  
  console.log(`  💰 非节假日：¥${normalData.avg} (¥${normalData.min} - ¥${normalData.max}), ${normalData.count}家酒店`);
  
  // 采集五一节假日价格
  console.log(`  📅 采集五一节假日价格 (${HOLIDAY_CHECKIN} ~ ${HOLIDAY_CHECKOUT})`);
  const holidayData = await searchHotels(loc.dest_id, loc.dest_type, HOLIDAY_CHECKIN, HOLIDAY_CHECKOUT);
  await new Promise(r => setTimeout(r, DELAY_MS));
  
  if (!holidayData) {
    console.log(`  ⚠️ 五一节假日无价格数据`);
    return null;
  }
  
  console.log(`  💰 五一节假日：¥${holidayData.avg} (¥${holidayData.min} - ¥${holidayData.max}), ${holidayData.count}家酒店`);
  
  // 计算溢价率和 Cold Score
  const premiumRate = ((holidayData.avg - normalData.avg) / normalData.avg * 100).toFixed(1);
  const coldScore = Math.max(0, Math.min(100, 100 - parseFloat(premiumRate))).toFixed(1);
  
  console.log(`  📊 溢价率：${premiumRate}%, Cold Score: ${coldScore}`);
  
  return {
    id: loc.dest_id,
    name_cn: city.name_cn,
    name_en: city.name_en,
    country: '中国',
    province: city.province,
    holidayPrice: holidayData.avg,
    normalPrice: normalData.avg,
    premiumRate: parseFloat(premiumRate),
    coldScore: parseFloat(coldScore)
  };
}

// ============================================================
// 断点续传
// ============================================================

function loadCheckpoint() {
  if (fs.existsSync(CHECKPOINT_FILE)) {
    const checkpoint = JSON.parse(fs.readFileSync(CHECKPOINT_FILE, 'utf-8'));
    console.log(`📂 加载断点：已采集 ${checkpoint.collectedCities.length}/${checkpoint.totalCities} 个城市`);
    return checkpoint;
  }
  return null;
}

function saveCheckpoint(checkpoint) {
  fs.writeFileSync(CHECKPOINT_FILE, JSON.stringify(checkpoint, null, 2));
  console.log(`💾 已保存断点`);
}

function saveFinalResult(result) {
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(result, null, 2));
  console.log(`📁 已保存最终结果：${OUTPUT_FILE}`);
}

// ============================================================
// 主流程
// ============================================================

async function main() {
  console.log('='.repeat(70));
  console.log('🏨 Day 1 中国城市酒店价格采集 - 200 个城市');
  console.log('='.repeat(70));
  console.log(`五一节假日：${HOLIDAY_CHECKIN} ~ ${HOLIDAY_CHECKOUT}`);
  console.log(`非节假日：${NORMAL_CHECKIN} ~ ${NORMAL_CHECKOUT}`);
  console.log(`目标城市：${TARGET_CITIES} 个`);
  console.log(`预计 API 调用：${TARGET_CITIES * 2} 次`);
  console.log('');
  
  // 过滤已有数据城市
  const citiesToCollect = ALL_CITIES.filter(c => !SKIP_CITIES_CN.includes(c.name_cn));
  
  console.log(`📋 总城市数：${ALL_CITIES.length}`);
  console.log(`⏭️  跳过城市：${ALL_CITIES.length - citiesToCollect.length}`);
  console.log(`🎯 待采集城市：${citiesToCollect.length}`);
  console.log('');
  
  // 限制目标数量
  const targetCities = citiesToCollect.slice(0, TARGET_CITIES);
  console.log(`📍 本次采集：${targetCities.length} 个城市`);
  console.log('');
  
  // 加载断点
  let checkpoint = loadCheckpoint();
  let collectedCities = [];
  let startIndex = 0;
  
  if (checkpoint) {
    collectedCities = checkpoint.collectedCities;
    startIndex = 0; // 从头开始，跳过已采集的
    console.log(`🔄 加载断点：已采集 ${checkpoint.collectedCities.length} 个城市，重新扫描跳过已采集的`);
  } else {
    console.log('🆕 开始全新采集');
  }
  
  console.log('');
  console.log('开始采集...');
  console.log('');
  
  let successCount = 0;
  let failCount = 0;
  
  // 已采集城市集合（用于跳过）
  const alreadyCollected = new Set(collectedCities.map(c => c.name_cn));
  
  // 采集循环
  for (let i = startIndex; i < targetCities.length; i++) {
    const city = targetCities[i];
    
    // 跳过已采集的城市
    if (alreadyCollected.has(city.name_cn)) {
      console.log(`\n[跳过] ${city.name_cn} - 已采集过`);
      successCount++; // 计入成功（不浪费配额）
      continue;
    }
    
    const progress = i + 1;
    
    console.log(`\n[${progress}/${targetCities.length}] ${city.name_cn} (${city.name_en}, ${city.province})`);
    console.log('-'.repeat(60));
    
    const result = await collectCityPrice(city);
    
    if (result) {
      collectedCities.push(result);
      successCount++;
      console.log(`✅ 采集成功`);
    } else {
      failCount++;
      console.log(`❌ 采集失败，跳过`);
    }
    
    // 每 20 个城市保存一次
    if ((i + 1) % SAVE_INTERVAL === 0) {
      console.log('');
      console.log(`📦 完成 ${SAVE_INTERVAL} 个城市，保存中间结果...`);
      
      const checkpointData = {
        totalCities: targetCities.length,
        nextIndex: i + 1,
        collectedCities: collectedCities,
        timestamp: new Date().toISOString()
      };
      
      saveCheckpoint(checkpointData);
      
      // 同时保存当前最终结果
      const finalResult = {
        period: '五一 2026 - Day1',
        collectedAt: new Date().toISOString().split('T')[0],
        totalCities: targetCities.length,
        collectedCities: collectedCities.length,
        progress: `${((i + 1) / targetCities.length * 100).toFixed(1)}%`,
        cities: collectedCities
      };
      
      saveFinalResult(finalResult);
      
      console.log(`\n📊 当前进度：${successCount} 成功，${failCount} 失败`);
    }
    
    // 检查是否达到 API 日限额 (500 次/天)
    const apiCallsUsed = (successCount + failCount) * 2; // 每个城市 2 次调用
    if (apiCallsUsed >= 480) {
      console.log('\n⚠️  接近 API 日限额（500 次），停止采集，明天继续');
      break;
    }
  }
  
  // 最终保存
  console.log('');
  console.log('='.repeat(70));
  console.log('🎉 采集完成！');
  console.log('='.repeat(70));
  
  const finalResult = {
    period: '五一 2026 - Day1',
    collectedAt: new Date().toISOString().split('T')[0],
    totalCities: targetCities.length,
    collectedCities: collectedCities.length,
    successRate: `${(collectedCities.length / targetCities.length * 100).toFixed(1)}%`,
    cities: collectedCities
  };
  
  saveFinalResult(finalResult);
  
  // 输出统计报告
  console.log('');
  console.log('📊 采集统计报告');
  console.log('='.repeat(70));
  console.log(`目标城市：${targetCities.length}`);
  console.log(`成功采集：${collectedCities.length}`);
  console.log(`失败城市：${targetCities.length - collectedCities.length}`);
  console.log(`成功率：${finalResult.successRate}`);
  console.log('');
  
  if (collectedCities.length > 0) {
    const avgPremium = collectedCities.reduce((sum, c) => sum + c.premiumRate, 0) / collectedCities.length;
    const avgColdScore = collectedCities.reduce((sum, c) => sum + c.coldScore, 0) / collectedCities.length;
    const maxPremium = Math.max(...collectedCities.map(c => c.premiumRate));
    const minPremium = Math.min(...collectedCities.map(c => c.premiumRate));
    const maxCold = Math.max(...collectedCities.map(c => c.coldScore));
    const minCold = Math.min(...collectedCities.map(c => c.coldScore));
    
    console.log('💰 价格统计');
    console.log(`平均溢价率：${avgPremium.toFixed(1)}%`);
    console.log(`平均 Cold Score: ${avgColdScore.toFixed(1)}`);
    console.log(`溢价率范围：${minPremium.toFixed(1)}% ~ ${maxPremium.toFixed(1)}%`);
    console.log(`Cold Score 范围：${minCold.toFixed(1)} ~ ${maxCold.toFixed(1)}`);
    console.log('');
    
    // Top 10 最高溢价城市
    console.log('🔥 Top 10 最高溢价城市（五一涨价最狠）');
    const topPremium = [...collectedCities].sort((a, b) => b.premiumRate - a.premiumRate).slice(0, 10);
    topPremium.forEach((c, i) => {
      console.log(`  ${i + 1}. ${c.name_cn} (${c.province}): 溢价${c.premiumRate}%, Cold Score ${c.coldScore}`);
    });
    console.log('');
    
    // Top 10 最高 Cold Score 城市
    console.log('❄️ Top 10 最高 Cold Score 城市（五一最冷门）');
    const topCold = [...collectedCities].sort((a, b) => b.coldScore - a.coldScore).slice(0, 10);
    topCold.forEach((c, i) => {
      console.log(`  ${i + 1}. ${c.name_cn} (${c.province}): Cold Score ${c.coldScore}, 溢价${c.premiumRate}%`);
    });
  }
  
  console.log('');
  console.log('✅ 所有数据已保存到：');
  console.log(`   - ${OUTPUT_FILE}`);
  console.log(`   - ${CHECKPOINT_FILE} (断点续传)`);
  console.log('');
}

// 运行
main().catch(console.error);
