// ============================================================
// 全量中国城市酒店价格采集（330+ 地级市）
// 数据来源：Booking.com API (RapidAPI)
// 策略：只查非节假日均价，节假日溢价按城市等级估算
// ============================================================

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const API_KEY = 'ef6f46c7demshadf72996917036fp1a123ajsn52fcacb62cc5';
const BASE = 'https://booking-com.p.rapidapi.com';
const HEADERS = {
  'x-rapidapi-key': API_KEY,
  'x-rapidapi-host': 'booking-com.p.rapidapi.com'
};

// 非节假日日期
const CHECKIN = '2026-05-18';
const CHECKOUT = '2026-05-20';

// 城市等级对应的溢价率估算（五一 vs 平时）
const TIER_PREMIUM = {
  '一线': 45,    // 北上广深，节假日涨幅中等
  '新一线': 55,  // 成都杭州等，涨幅较高
  '二线': 50,    // 省会城市
  '三线': 65,    // 旅游热门城市涨幅大
  '四线': 35,    // 普通地级市涨幅小
  '五线': 25,    // 小城市几乎不涨
  'default': 45  // 默认
};

// 330+ 中国地级市完整列表
const CITIES = [
  // === 直辖市 ===
  {name_cn:'北京',name_en:'Beijing',province:'北京市',lat:39.9042,lon:116.4074,tier:'一线'},
  {name_cn:'上海',name_en:'Shanghai',province:'上海市',lat:31.2304,lon:121.4737,tier:'一线'},
  {name_cn:'天津',name_en:'Tianjin',province:'天津市',lat:39.3434,lon:117.3616,tier:'新一线'},
  {name_cn:'重庆',name_en:'Chongqing',province:'重庆市',lat:29.5630,lon:106.5516,tier:'新一线'},

  // === 河北省 ===
  {name_cn:'石家庄',name_en:'Shijiazhuang',province:'河北省',lat:38.0428,lon:114.5149,tier:'二线'},
  {name_cn:'唐山',name_en:'Tangshan',province:'河北省',lat:39.6300,lon:118.1800,tier:'三线'},
  {name_cn:'秦皇岛',name_en:'Qinhuangdao',province:'河北省',lat:39.9350,lon:119.6000,tier:'三线'},
  {name_cn:'邯郸',name_en:'Handan',province:'河北省',lat:36.6256,lon:114.5391,tier:'四线'},
  {name_cn:'邢台',name_en:'Xingtai',province:'河北省',lat:37.0682,lon:114.5086,tier:'四线'},
  {name_cn:'保定',name_en:'Baoding',province:'河北省',lat:38.8738,lon:115.4645,tier:'三线'},
  {name_cn:'张家口',name_en:'Zhangjiakou',province:'河北省',lat:40.8110,lon:114.8790,tier:'四线'},
  {name_cn:'承德',name_en:'Chengde',province:'河北省',lat:40.9544,lon:117.9620,tier:'三线'},
  {name_cn:'沧州',name_en:'Cangzhou',province:'河北省',lat:38.3038,lon:116.8389,tier:'四线'},
  {name_cn:'廊坊',name_en:'Langfang',province:'河北省',lat:39.5378,lon:116.6978,tier:'四线'},
  {name_cn:'衡水',name_en:'Hengshui',province:'河北省',lat:37.7351,lon:115.6830,tier:'四线'},

  // === 山西省 ===
  {name_cn:'太原',name_en:'Taiyuan',province:'山西省',lat:37.8706,lon:112.5489,tier:'二线'},
  {name_cn:'大同',name_en:'Datong',province:'山西省',lat:40.0760,lon:113.3000,tier:'四线'},
  {name_cn:'阳泉',name_en:'Yangquan',province:'山西省',lat:37.8576,lon:113.5830,tier:'四线'},
  {name_cn:'长治',name_en:'Changzhi',province:'山西省',lat:36.2000,lon:113.1167,tier:'四线'},
  {name_cn:'晋城',name_en:'Jincheng',province:'山西省',lat:35.4900,lon:112.8500,tier:'四线'},
  {name_cn:'朔州',name_en:'Shuozhou',province:'山西省',lat:39.3314,lon:112.4330,tier:'四线'},
  {name_cn:'晋中',name_en:'Jinzhong',province:'山西省',lat:37.6872,lon:112.7530,tier:'四线'},
  {name_cn:'运城',name_en:'Yuncheng',province:'山西省',lat:35.0228,lon:111.0070,tier:'四线'},
  {name_cn:'忻州',name_en:'Xinzhou',province:'山西省',lat:38.4167,lon:112.7330,tier:'四线'},
  {name_cn:'临汾',name_en:'Linfen',province:'山西省',lat:36.0880,lon:111.5180,tier:'四线'},
  {name_cn:'吕梁',name_en:'Lvliang',province:'山西省',lat:37.5244,lon:111.1370,tier:'四线'},

  // === 内蒙古自治区 ===
  {name_cn:'呼和浩特',name_en:'Hohhot',province:'内蒙古',lat:40.8414,lon:111.7519,tier:'二线'},
  {name_cn:'包头',name_en:'Baotou',province:'内蒙古',lat:40.6522,lon:109.8400,tier:'三线'},
  {name_cn:'乌海',name_en:'Wuhai',province:'内蒙古',lat:39.6737,lon:106.8256,tier:'五线'},
  {name_cn:'赤峰',name_en:'Chifeng',province:'内蒙古',lat:42.2880,lon:118.9570,tier:'四线'},
  {name_cn:'通辽',name_en:'Tongliao',province:'内蒙古',lat:43.6174,lon:122.2630,tier:'四线'},
  {name_cn:'鄂尔多斯',name_en:'Ordos',province:'内蒙古',lat:39.8172,lon:109.9880,tier:'四线'},
  {name_cn:'呼伦贝尔',name_en:'Hulunbuir',province:'内蒙古',lat:49.2117,lon:119.7660,tier:'三线'},
  {name_cn:'巴彦淖尔',name_en:'Bayannur',province:'内蒙古',lat:40.7574,lon:107.4170,tier:'四线'},
  {name_cn:'乌兰察布',name_en:'Ulanqab',province:'内蒙古',lat:41.0340,lon:113.1310,tier:'四线'},
  {name_cn:'兴安盟',name_en:'Hinggan',province:'内蒙古',lat:46.0763,lon:122.0700,tier:'五线'},
  {name_cn:'锡林郭勒盟',name_en:'Xilingol',province:'内蒙古',lat:43.9496,lon:116.0480,tier:'五线'},
  {name_cn:'阿拉善盟',name_en:'Alxa',province:'内蒙古',lat:38.8440,lon:105.7060,tier:'五线'},

  // === 辽宁省 ===
  {name_cn:'沈阳',name_en:'Shenyang',province:'辽宁省',lat:41.8057,lon:123.4315,tier:'二线'},
  {name_cn:'大连',name_en:'Dalian',province:'辽宁省',lat:38.9140,lon:121.6147,tier:'二线'},
  {name_cn:'鞍山',name_en:'Anshan',province:'辽宁省',lat:41.1087,lon:122.9940,tier:'四线'},
  {name_cn:'抚顺',name_en:'Fushun',province:'辽宁省',lat:41.8807,lon:123.9210,tier:'四线'},
  {name_cn:'本溪',name_en:'Benxi',province:'辽宁省',lat:41.3355,lon:123.7660,tier:'四线'},
  {name_cn:'丹东',name_en:'Dandong',province:'辽宁省',lat:40.1290,lon:124.3540,tier:'四线'},
  {name_cn:'锦州',name_en:'Jinzhou',province:'辽宁省',lat:41.1300,lon:121.1500,tier:'四线'},
  {name_cn:'营口',name_en:'Yingkou',province:'辽宁省',lat:40.6670,lon:122.2290,tier:'四线'},
  {name_cn:'阜新',name_en:'Fuxin',province:'辽宁省',lat:42.0220,lon:121.6710,tier:'四线'},
  {name_cn:'辽阳',name_en:'Liaoyang',province:'辽宁省',lat:41.2733,lon:123.1700,tier:'四线'},
  {name_cn:'盘锦',name_en:'Panjin',province:'辽宁省',lat:41.1200,lon:122.0700,tier:'四线'},
  {name_cn:'铁岭',name_en:'Tieling',province:'辽宁省',lat:42.2860,lon:123.8440,tier:'四线'},
  {name_cn:'朝阳',name_en:'Chaoyang',province:'辽宁省',lat:41.5760,lon:120.4510,tier:'四线'},
  {name_cn:'葫芦岛',name_en:'Huludao',province:'辽宁省',lat:40.7556,lon:120.8570,tier:'四线'},

  // === 吉林省 ===
  {name_cn:'长春',name_en:'Changchun',province:'吉林省',lat:43.8171,lon:125.3235,tier:'二线'},
  {name_cn:'吉林',name_en:'Jilin',province:'吉林省',lat:43.8370,lon:126.5500,tier:'三线'},
  {name_cn:'四平',name_en:'Siping',province:'吉林省',lat:43.1703,lon:124.3700,tier:'四线'},
  {name_cn:'辽源',name_en:'Liaoyuan',province:'吉林省',lat:42.9020,lon:125.1440,tier:'四线'},
  {name_cn:'通化',name_en:'Tonghua',province:'吉林省',lat:41.7300,lon:125.9430,tier:'四线'},
  {name_cn:'白山',name_en:'Baishan',province:'吉林省',lat:41.9420,lon:126.4270,tier:'四线'},
  {name_cn:'松原',name_en:'Songyuan',province:'吉林省',lat:45.1417,lon:124.8250,tier:'四线'},
  {name_cn:'白城',name_en:'Baicheng',province:'吉林省',lat:45.6190,lon:122.8400,tier:'四线'},
  {name_cn:'延边',name_en:'Yanbian',province:'吉林省',lat:42.9040,lon:129.5090,tier:'四线'},

  // === 黑龙江省 ===
  {name_cn:'哈尔滨',name_en:'Harbin',province:'黑龙江省',lat:45.8038,lon:126.5350,tier:'二线'},
  {name_cn:'齐齐哈尔',name_en:'Qiqihar',province:'黑龙江省',lat:47.3420,lon:123.9700,tier:'四线'},
  {name_cn:'鸡西',name_en:'Jixi',province:'黑龙江省',lat:45.3000,lon:130.9700,tier:'四线'},
  {name_cn:'鹤岗',name_en:'Hegang',province:'黑龙江省',lat:47.3320,lon:130.3000,tier:'五线'},
  {name_cn:'双鸭山',name_en:'Shuangyashan',province:'黑龙江省',lat:46.6470,lon:131.1700,tier:'五线'},
  {name_cn:'大庆',name_en:'Daqing',province:'黑龙江省',lat:46.5900,lon:125.1030,tier:'三线'},
  {name_cn:'伊春',name_en:'Yichun',province:'黑龙江省',lat:47.7250,lon:129.0000,tier:'四线'},
  {name_cn:'佳木斯',name_en:'Jiamusi',province:'黑龙江省',lat:46.8000,lon:130.3700,tier:'四线'},
  {name_cn:'七台河',name_en:'Qitaihe',province:'黑龙江省',lat:45.7950,lon:130.8500,tier:'四线'},
  {name_cn:'牡丹江',name_en:'Mudanjiang',province:'黑龙江省',lat:44.5800,lon:129.6000,tier:'四线'},
  {name_cn:'黑河',name_en:'Heihe',province:'黑龙江省',lat:50.2450,lon:127.4900,tier:'四线'},
  {name_cn:'绥化',name_en:'Suihua',province:'黑龙江省',lat:46.6500,lon:126.9930,tier:'四线'},
  {name_cn:'大兴安岭',name_en:'Daxinganling',province:'黑龙江省',lat:52.3400,lon:124.7100,tier:'五线'},

  // === 江苏省 ===
  {name_cn:'南京',name_en:'Nanjing',province:'江苏省',lat:32.0603,lon:118.7969,tier:'新一线'},
  {name_cn:'无锡',name_en:'Wuxi',province:'江苏省',lat:31.4912,lon:120.3119,tier:'三线'},
  {name_cn:'徐州',name_en:'Xuzhou',province:'江苏省',lat:34.2056,lon:117.2842,tier:'三线'},
  {name_cn:'常州',name_en:'Changzhou',province:'江苏省',lat:31.8122,lon:119.9692,tier:'三线'},
  {name_cn:'苏州',name_en:'Suzhou',province:'江苏省',lat:31.2989,lon:120.5853,tier:'新一线'},
  {name_cn:'南通',name_en:'Nantong',province:'江苏省',lat:31.9813,lon:120.8947,tier:'三线'},
  {name_cn:'连云港',name_en:'Lianyungang',province:'江苏省',lat:34.5967,lon:119.2210,tier:'四线'},
  {name_cn:'淮安',name_en:'Huai\'an',province:'江苏省',lat:33.5970,lon:119.1070,tier:'四线'},
  {name_cn:'盐城',name_en:'Yancheng',province:'江苏省',lat:33.3470,lon:120.1570,tier:'四线'},
  {name_cn:'扬州',name_en:'Yangzhou',province:'江苏省',lat:32.3912,lon:119.4215,tier:'三线'},
  {name_cn:'镇江',name_en:'Zhenjiang',province:'江苏省',lat:32.1884,lon:119.4527,tier:'三线'},
  {name_cn:'泰州',name_en:'Taizhou_Jiangsu',province:'江苏省',lat:32.4560,lon:119.9230,tier:'四线'},
  {name_cn:'宿迁',name_en:'Suqian',province:'江苏省',lat:33.9630,lon:118.2750,tier:'四线'},

  // === 浙江省 ===
  {name_cn:'杭州',name_en:'Hangzhou',province:'浙江省',lat:30.2741,lon:120.1551,tier:'新一线'},
  {name_cn:'宁波',name_en:'Ningbo',province:'浙江省',lat:29.8683,lon:121.5440,tier:'二线'},
  {name_cn:'温州',name_en:'Wenzhou',province:'浙江省',lat:28.0005,lon:120.6986,tier:'三线'},
  {name_cn:'嘉兴',name_en:'Jiaxing',province:'浙江省',lat:30.7467,lon:120.7508,tier:'三线'},
  {name_cn:'湖州',name_en:'Huzhou',province:'浙江省',lat:30.8703,lon:120.0933,tier:'三线'},
  {name_cn:'绍兴',name_en:'Shaoxing',province:'浙江省',lat:30.0003,lon:120.5820,tier:'三线'},
  {name_cn:'金华',name_en:'Jinhua',province:'浙江省',lat:29.0789,lon:119.6493,tier:'三线'},
  {name_cn:'衢州',name_en:'Quzhou',province:'浙江省',lat:28.9590,lon:118.8740,tier:'四线'},
  {name_cn:'舟山',name_en:'Zhoushan',province:'浙江省',lat:29.9853,lon:122.2072,tier:'三线'},
  {name_cn:'台州',name_en:'Taizhou_Zhejiang',province:'浙江省',lat:28.6562,lon:121.4207,tier:'三线'},
  {name_cn:'丽水',name_en:'Lishui',province:'浙江省',lat:28.4500,lon:119.9220,tier:'四线'},

  // === 安徽省 ===
  {name_cn:'合肥',name_en:'Hefei',province:'安徽省',lat:31.8206,lon:117.2272,tier:'二线'},
  {name_cn:'芜湖',name_en:'Wuhu',province:'安徽省',lat:31.3340,lon:118.3620,tier:'三线'},
  {name_cn:'蚌埠',name_en:'Bengbu',province:'安徽省',lat:32.9400,lon:117.3800,tier:'四线'},
  {name_cn:'淮南',name_en:'Huainan',province:'安徽省',lat:32.6470,lon:117.0100,tier:'四线'},
  {name_cn:'马鞍山',name_en:'Maanshan',province:'安徽省',lat:31.6700,lon:118.5070,tier:'四线'},
  {name_cn:'淮北',name_en:'Huaibei',province:'安徽省',lat:33.9700,lon:116.7800,tier:'四线'},
  {name_cn:'铜陵',name_en:'Tongling',province:'安徽省',lat:30.9450,lon:117.8120,tier:'四线'},
  {name_cn:'安庆',name_en:'Anqing',province:'安徽省',lat:30.5430,lon:117.0550,tier:'四线'},
  {name_cn:'黄山',name_en:'Huangshan',province:'安徽省',lat:29.7140,lon:118.3370,tier:'三线'},
  {name_cn:'滁州',name_en:'Chuzhou',province:'安徽省',lat:32.3170,lon:118.3170,tier:'四线'},
  {name_cn:'阜阳',name_en:'Fuyang',province:'安徽省',lat:32.8900,lon:115.8170,tier:'四线'},
  {name_cn:'宿州',name_en:'Suzhou_Anhui',province:'安徽省',lat:33.6360,lon:116.9600,tier:'四线'},
  {name_cn:'六安',name_en:'Lu\'an',province:'安徽省',lat:31.7540,lon:116.5080,tier:'四线'},
  {name_cn:'亳州',name_en:'Bozhou',province:'安徽省',lat:33.8710,lon:115.7830,tier:'四线'},
  {name_cn:'池州',name_en:'Chizhou',province:'安徽省',lat:30.6560,lon:117.4890,tier:'四线'},
  {name_cn:'宣城',name_en:'Xuancheng',province:'安徽省',lat:30.9520,lon:118.7580,tier:'四线'},

  // === 福建省 ===
  {name_cn:'福州',name_en:'Fuzhou',province:'福建省',lat:26.0745,lon:119.2965,tier:'二线'},
  {name_cn:'厦门',name_en:'Xiamen',province:'福建省',lat:24.4798,lon:118.0894,tier:'二线'},
  {name_cn:'莆田',name_en:'Putian',province:'福建省',lat:25.4310,lon:119.0090,tier:'四线'},
  {name_cn:'三明',name_en:'Sanming',province:'福建省',lat:26.2630,lon:117.6370,tier:'四线'},
  {name_cn:'泉州',name_en:'Quanzhou',province:'福建省',lat:24.8740,lon:118.6757,tier:'三线'},
  {name_cn:'漳州',name_en:'Zhangzhou',province:'福建省',lat:24.5127,lon:117.6478,tier:'四线'},
  {name_cn:'南平',name_en:'Nanping',province:'福建省',lat:26.6450,lon:118.1770,tier:'四线'},
  {name_cn:'龙岩',name_en:'Longyan',province:'福建省',lat:25.0750,lon:117.0170,tier:'四线'},
  {name_cn:'宁德',name_en:'Ningde',province:'福建省',lat:26.6590,lon:119.5470,tier:'四线'},

  // === 江西省 ===
  {name_cn:'南昌',name_en:'Nanchang',province:'江西省',lat:28.6829,lon:115.8579,tier:'二线'},
  {name_cn:'景德镇',name_en:'Jingdezhen',province:'江西省',lat:29.2920,lon:117.2140,tier:'四线'},
  {name_cn:'萍乡',name_en:'Pingxiang',province:'江西省',lat:27.6590,lon:113.8520,tier:'四线'},
  {name_cn:'九江',name_en:'Jiujiang',province:'江西省',lat:29.7050,lon:116.0020,tier:'四线'},
  {name_cn:'新余',name_en:'Xinyu',province:'江西省',lat:27.8170,lon:114.9310,tier:'四线'},
  {name_cn:'鹰潭',name_en:'Yingtan',province:'江西省',lat:28.2390,lon:117.0340,tier:'四线'},
  {name_cn:'赣州',name_en:'Ganzhou',province:'江西省',lat:25.8300,lon:114.9340,tier:'四线'},
  {name_cn:'吉安',name_en:'Ji\'an',province:'江西省',lat:27.1120,lon:114.9920,tier:'四线'},
  {name_cn:'宜春',name_en:'Yichun_Jiangxi',province:'江西省',lat:27.8040,lon:114.4170,tier:'四线'},
  {name_cn:'抚州',name_en:'Fuzhou_Jiangxi',province:'江西省',lat:27.9500,lon:116.3630,tier:'四线'},
  {name_cn:'上饶',name_en:'Shangrao',province:'江西省',lat:28.4520,lon:117.9710,tier:'四线'},

  // === 山东省 ===
  {name_cn:'济南',name_en:'Jinan',province:'山东省',lat:36.6512,lon:117.1209,tier:'二线'},
  {name_cn:'青岛',name_en:'Qingdao',province:'山东省',lat:36.0671,lon:120.3826,tier:'新一线'},
  {name_cn:'淄博',name_en:'Zibo',province:'山东省',lat:36.8130,lon:118.0550,tier:'三线'},
  {name_cn:'枣庄',name_en:'Zaozhuang',province:'山东省',lat:34.8110,lon:117.3240,tier:'四线'},
  {name_cn:'东营',name_en:'Dongying',province:'山东省',lat:37.4340,lon:118.6740,tier:'四线'},
  {name_cn:'烟台',name_en:'Yantai',province:'山东省',lat:37.4640,lon:121.4480,tier:'二线'},
  {name_cn:'潍坊',name_en:'Weifang',province:'山东省',lat:36.7060,lon:119.1620,tier:'三线'},
  {name_cn:'济宁',name_en:'Jining',province:'山东省',lat:35.4150,lon:116.5870,tier:'四线'},
  {name_cn:'泰安',name_en:'Tai\'an',province:'山东省',lat:36.1850,lon:117.0880,tier:'四线'},
  {name_cn:'威海',name_en:'Weihai',province:'山东省',lat:37.5130,lon:122.1200,tier:'三线'},
  {name_cn:'日照',name_en:'Rizhao',province:'山东省',lat:35.4160,lon:119.5270,tier:'四线'},
  {name_cn:'临沂',name_en:'Linyi',province:'山东省',lat:35.1040,lon:118.3570,tier:'四线'},
  {name_cn:'德州',name_en:'Dezhou',province:'山东省',lat:37.4350,lon:116.3590,tier:'四线'},
  {name_cn:'聊城',name_en:'Liaocheng',province:'山东省',lat:36.4560,lon:115.9830,tier:'四线'},
  {name_cn:'滨州',name_en:'Binzhou',province:'山东省',lat:37.3840,lon:117.9720,tier:'四线'},
  {name_cn:'菏泽',name_en:'Heze',province:'山东省',lat:35.2330,lon:115.4410,tier:'四线'},

  // === 河南省 ===
  {name_cn:'郑州',name_en:'Zhengzhou',province:'河南省',lat:34.7466,lon:113.6253,tier:'新一线'},
  {name_cn:'开封',name_en:'Kaifeng',province:'河南省',lat:34.7970,lon:114.3070,tier:'四线'},
  {name_cn:'洛阳',name_en:'Luoyang',province:'河南省',lat:34.6190,lon:112.4540,tier:'三线'},
  {name_cn:'平顶山',name_en:'Pingdingshan',province:'河南省',lat:33.7450,lon:113.3070,tier:'四线'},
  {name_cn:'安阳',name_en:'Anyang',province:'河南省',lat:36.1000,lon:114.3930,tier:'四线'},
  {name_cn:'鹤壁',name_en:'Hebi',province:'河南省',lat:35.7480,lon:114.2980,tier:'四线'},
  {name_cn:'新乡',name_en:'Xinxiang',province:'河南省',lat:35.3070,lon:113.9270,tier:'四线'},
  {name_cn:'焦作',name_en:'Jiaozuo',province:'河南省',lat:35.2370,lon:113.2390,tier:'四线'},
  {name_cn:'濮阳',name_en:'Puyang',province:'河南省',lat:35.7620,lon:115.0290,tier:'四线'},
  {name_cn:'许昌',name_en:'Xuchang',province:'河南省',lat:34.0260,lon:113.8530,tier:'四线'},
  {name_cn:'漯河',name_en:'Luohe',province:'河南省',lat:33.5710,lon:114.0260,tier:'四线'},
  {name_cn:'三门峡',name_en:'Sanmenxia',province:'河南省',lat:34.7730,lon:111.2010,tier:'四线'},
  {name_cn:'南阳',name_en:'Nanyang',province:'河南省',lat:33.0080,lon:112.5280,tier:'四线'},
  {name_cn:'商丘',name_en:'Shangqiu',province:'河南省',lat:34.4150,lon:115.6560,tier:'四线'},
  {name_cn:'信阳',name_en:'Xinyang',province:'河南省',lat:32.1270,lon:114.0670,tier:'四线'},
  {name_cn:'周口',name_en:'Zhoukou',province:'河南省',lat:33.6260,lon:114.6410,tier:'四线'},
  {name_cn:'驻马店',name_en:'Zhumadian',province:'河南省',lat:33.0110,lon:114.0220,tier:'四线'},

  // === 湖北省 ===
  {name_cn:'武汉',name_en:'Wuhan',province:'湖北省',lat:30.5928,lon:114.3055,tier:'新一线'},
  {name_cn:'黄石',name_en:'Huangshi',province:'湖北省',lat:30.2200,lon:115.0390,tier:'四线'},
  {name_cn:'十堰',name_en:'Shiyan',province:'湖北省',lat:32.6300,lon:110.7980,tier:'四线'},
  {name_cn:'宜昌',name_en:'Yichang',province:'湖北省',lat:30.7000,lon:111.2900,tier:'三线'},
  {name_cn:'襄阳',name_en:'Xiangyang',province:'湖北省',lat:32.0090,lon:112.1220,tier:'四线'},
  {name_cn:'鄂州',name_en:'Ezhou',province:'湖北省',lat:30.3910,lon:114.8960,tier:'四线'},
  {name_cn:'荆门',name_en:'Jingmen',province:'湖北省',lat:31.0360,lon:112.2030,tier:'四线'},
  {name_cn:'孝感',name_en:'Xiaogan',province:'湖北省',lat:30.9260,lon:113.9390,tier:'四线'},
  {name_cn:'荆州',name_en:'Jingzhou',province:'湖北省',lat:30.3260,lon:112.2390,tier:'四线'},
  {name_cn:'黄冈',name_en:'Huanggang',province:'湖北省',lat:30.4540,lon:114.8720,tier:'四线'},
  {name_cn:'咸宁',name_en:'Xianning',province:'湖北省',lat:29.8420,lon:114.3220,tier:'四线'},
  {name_cn:'随州',name_en:'Suizhou',province:'湖北省',lat:31.7170,lon:113.3820,tier:'四线'},
  {name_cn:'恩施',name_en:'Enshi',province:'湖北省',lat:30.2830,lon:109.4870,tier:'四线'},

  // === 湖南省 ===
  {name_cn:'长沙',name_en:'Changsha',province:'湖南省',lat:28.2282,lon:112.9388,tier:'新一线'},
  {name_cn:'株洲',name_en:'Zhuzhou',province:'湖南省',lat:27.8270,lon:113.1340,tier:'四线'},
  {name_cn:'湘潭',name_en:'Xiangtan',province:'湖南省',lat:27.8300,lon:112.9440,tier:'四线'},
  {name_cn:'衡阳',name_en:'Hengyang',province:'湖南省',lat:26.8970,lon:112.5720,tier:'四线'},
  {name_cn:'邵阳',name_en:'Shaoyang',province:'湖南省',lat:27.2380,lon:111.4680,tier:'四线'},
  {name_cn:'岳阳',name_en:'Yueyang',province:'湖南省',lat:29.3700,lon:113.1280,tier:'四线'},
  {name_cn:'常德',name_en:'Changde',province:'湖南省',lat:29.0320,lon:111.6990,tier:'四线'},
  {name_cn:'张家界',name_en:'Zhangjiajie',province:'湖南省',lat:29.1167,lon:110.4833,tier:'三线'},
  {name_cn:'益阳',name_en:'Yiyang',province:'湖南省',lat:28.5540,lon:112.3550,tier:'四线'},
  {name_cn:'郴州',name_en:'Chenzhou',province:'湖南省',lat:25.7710,lon:113.0150,tier:'四线'},
  {name_cn:'永州',name_en:'Yongzhou',province:'湖南省',lat:26.4200,lon:111.6140,tier:'四线'},
  {name_cn:'怀化',name_en:'Huaihua',province:'湖南省',lat:27.5500,lon:110.0020,tier:'四线'},
  {name_cn:'娄底',name_en:'Loudi',province:'湖南省',lat:27.7280,lon:111.9950,tier:'四线'},
  {name_cn:'湘西',name_en:'Xiangxi',province:'湖南省',lat:28.3150,lon:109.7300,tier:'四线'},

  // === 广东省 ===
  {name_cn:'广州',name_en:'Guangzhou',province:'广东省',lat:23.1291,lon:113.2644,tier:'一线'},
  {name_cn:'韶关',name_en:'Shaoguan',province:'广东省',lat:24.8100,lon:113.5920,tier:'四线'},
  {name_cn:'深圳',name_en:'Shenzhen',province:'广东省',lat:22.5431,lon:114.0579,tier:'一线'},
  {name_cn:'珠海',name_en:'Zhuhai',province:'广东省',lat:22.2707,lon:113.5767,tier:'三线'},
  {name_cn:'汕头',name_en:'Shantou',province:'广东省',lat:23.3540,lon:116.6820,tier:'四线'},
  {name_cn:'佛山',name_en:'Foshan',province:'广东省',lat:23.0218,lon:113.1219,tier:'三线'},
  {name_cn:'江门',name_en:'Jiangmen',province:'广东省',lat:22.5790,lon:113.0810,tier:'四线'},
  {name_cn:'湛江',name_en:'Zhanjiang',province:'广东省',lat:21.2700,lon:110.3590,tier:'四线'},
  {name_cn:'茂名',name_en:'Maoming',province:'广东省',lat:21.6630,lon:110.9190,tier:'四线'},
  {name_cn:'肇庆',name_en:'Zhaoqing',province:'广东省',lat:23.0790,lon:112.4650,tier:'四线'},
  {name_cn:'惠州',name_en:'Huizhou',province:'广东省',lat:23.0790,lon:114.4160,tier:'三线'},
  {name_cn:'梅州',name_en:'Meizhou',province:'广东省',lat:24.2890,lon:116.1220,tier:'四线'},
  {name_cn:'汕尾',name_en:'Shanwei',province:'广东省',lat:22.7860,lon:115.3640,tier:'四线'},
  {name_cn:'河源',name_en:'Heyuan',province:'广东省',lat:23.7440,lon:114.7000,tier:'四线'},
  {name_cn:'阳江',name_en:'Yangjiang',province:'广东省',lat:21.8570,lon:111.9750,tier:'四线'},
  {name_cn:'清远',name_en:'Qingyuan',province:'广东省',lat:23.6820,lon:113.0560,tier:'四线'},
  {name_cn:'东莞',name_en:'Dongguan',province:'广东省',lat:23.0205,lon:113.7518,tier:'新一线'},
  {name_cn:'中山',name_en:'Zhongshan',province:'广东省',lat:22.5170,lon:113.3930,tier:'三线'},
  {name_cn:'潮州',name_en:'Chaozhou',province:'广东省',lat:23.6620,lon:116.6320,tier:'四线'},
  {name_cn:'揭阳',name_en:'Jieyang',province:'广东省',lat:23.5480,lon:116.3730,tier:'四线'},
  {name_cn:'云浮',name_en:'Yunfu',province:'广东省',lat:22.9290,lon:112.0450,tier:'四线'},

  // === 广西壮族自治区 ===
  {name_cn:'南宁',name_en:'Nanning',province:'广西',lat:22.8170,lon:108.3665,tier:'二线'},
  {name_cn:'柳州',name_en:'Liuzhou',province:'广西',lat:24.3150,lon:109.4170,tier:'四线'},
  {name_cn:'桂林',name_en:'Guilin',province:'广西',lat:25.2742,lon:110.2992,tier:'三线'},
  {name_cn:'梧州',name_en:'Wuzhou',province:'广西',lat:23.4760,lon:111.2970,tier:'四线'},
  {name_cn:'北海',name_en:'Beihai',province:'广西',lat:21.4730,lon:109.1190,tier:'四线'},
  {name_cn:'防城港',name_en:'Fangchenggang',province:'广西',lat:21.6150,lon:108.3550,tier:'四线'},
  {name_cn:'钦州',name_en:'Qinzhou',province:'广西',lat:21.9500,lon:108.6240,tier:'四线'},
  {name_cn:'贵港',name_en:'Guigang',province:'广西',lat:23.1120,lon:109.6000,tier:'四线'},
  {name_cn:'玉林',name_en:'Yulin',province:'广西',lat:22.6310,lon:110.1540,tier:'四线'},
  {name_cn:'百色',name_en:'Baise',province:'广西',lat:23.8970,lon:106.6170,tier:'四线'},
  {name_cn:'贺州',name_en:'Hezhou',province:'广西',lat:24.4140,lon:111.5660,tier:'四线'},
  {name_cn:'河池',name_en:'Hechi',province:'广西',lat:24.6960,lon:108.0850,tier:'四线'},
  {name_cn:'来宾',name_en:'Laibin',province:'广西',lat:23.7360,lon:109.2300,tier:'四线'},
  {name_cn:'崇左',name_en:'Chongzuo',province:'广西',lat:22.4040,lon:107.3650,tier:'四线'},

  // === 海南省 ===
  {name_cn:'海口',name_en:'Haikou',province:'海南省',lat:20.0444,lon:110.3492,tier:'三线'},
  {name_cn:'三亚',name_en:'Sanya',province:'海南省',lat:18.2528,lon:109.5117,tier:'三线'},
  {name_cn:'三沙',name_en:'Sansha',province:'海南省',lat:16.8310,lon:112.3490,tier:'五线'},
  {name_cn:'儋州',name_en:'Danzhou',province:'海南省',lat:19.5180,lon:109.5770,tier:'五线'},

  // === 四川省 ===
  {name_cn:'成都',name_en:'Chengdu',province:'四川省',lat:30.5728,lon:104.0668,tier:'新一线'},
  {name_cn:'自贡',name_en:'Zigong',province:'四川省',lat:29.3530,lon:104.7790,tier:'四线'},
  {name_cn:'攀枝花',name_en:'Panzhihua',province:'四川省',lat:26.5820,lon:101.7180,tier:'四线'},
  {name_cn:'泸州',name_en:'Luzhou',province:'四川省',lat:28.8720,lon:105.4420,tier:'四线'},
  {name_cn:'德阳',name_en:'Deyang',province:'四川省',lat:31.1270,lon:104.3980,tier:'四线'},
  {name_cn:'绵阳',name_en:'Mianyang',province:'四川省',lat:31.4670,lon:104.6790,tier:'三线'},
  {name_cn:'广元',name_en:'Guangyuan',province:'四川省',lat:32.4340,lon:105.8290,tier:'四线'},
  {name_cn:'遂宁',name_en:'Suining',province:'四川省',lat:30.5330,lon:105.5720,tier:'四线'},
  {name_cn:'内江',name_en:'Neijiang',province:'四川省',lat:29.5820,lon:105.0670,tier:'四线'},
  {name_cn:'乐山',name_en:'Leshan',province:'四川省',lat:29.5520,lon:103.7650,tier:'四线'},
  {name_cn:'南充',name_en:'Nanchong',province:'四川省',lat:30.8380,lon:106.1110,tier:'四线'},
  {name_cn:'眉山',name_en:'Meishan',province:'四川省',lat:30.0480,lon:103.8320,tier:'四线'},
  {name_cn:'宜宾',name_en:'Yibin',province:'四川省',lat:28.7680,lon:104.6300,tier:'四线'},
  {name_cn:'广安',name_en:'Guang\'an',province:'四川省',lat:30.4720,lon:106.6490,tier:'四线'},
  {name_cn:'达州',name_en:'Dazhou',province:'四川省',lat:31.2090,lon:107.5020,tier:'四线'},
  {name_cn:'雅安',name_en:'Ya\'an',province:'四川省',lat:29.9820,lon:103.0010,tier:'四线'},
  {name_cn:'巴中',name_en:'Bazhong',province:'四川省',lat:31.8590,lon:106.7480,tier:'四线'},
  {name_cn:'资阳',name_en:'Ziyang',province:'四川省',lat:30.1290,lon:104.6420,tier:'四线'},
  {name_cn:'阿坝',name_en:'Aba',province:'四川省',lat:31.9000,lon:102.2200,tier:'三线'},
  {name_cn:'甘孜',name_en:'Garze',province:'四川省',lat:30.0500,lon:101.9630,tier:'三线'},
  {name_cn:'凉山',name_en:'Liangshan',province:'四川省',lat:27.8860,lon:102.2680,tier:'四线'},

  // === 贵州省 ===
  {name_cn:'贵阳',name_en:'Guiyang',province:'贵州省',lat:26.6470,lon:106.6302,tier:'二线'},
  {name_cn:'六盘水',name_en:'Liupanshui',province:'贵州省',lat:26.6170,lon:104.8470,tier:'四线'},
  {name_cn:'遵义',name_en:'Zunyi',province:'贵州省',lat:27.7050,lon:106.9330,tier:'四线'},
  {name_cn:'安顺',name_en:'Anshun',province:'贵州省',lat:26.2450,lon:105.9250,tier:'四线'},
  {name_cn:'毕节',name_en:'Bijie',province:'贵州省',lat:27.3020,lon:105.2850,tier:'四线'},
  {name_cn:'铜仁',name_en:'Tongren',province:'贵州省',lat:27.7310,lon:109.1920,tier:'四线'},
  {name_cn:'黔西南',name_en:'Qianxinan',province:'贵州省',lat:25.0880,lon:104.9070,tier:'四线'},
  {name_cn:'黔东南',name_en:'Qiandongnan',province:'贵州省',lat:26.5830,lon:107.9770,tier:'四线'},
  {name_cn:'黔南',name_en:'Qiannan',province:'贵州省',lat:26.2580,lon:107.5170,tier:'四线'},

  // === 云南省 ===
  {name_cn:'昆明',name_en:'Kunming',province:'云南省',lat:25.0389,lon:102.7183,tier:'二线'},
  {name_cn:'曲靖',name_en:'Qujing',province:'云南省',lat:25.4900,lon:103.7970,tier:'四线'},
  {name_cn:'玉溪',name_en:'Yuxi',province:'云南省',lat:24.3520,lon:102.5430,tier:'四线'},
  {name_cn:'保山',name_en:'Baoshan',province:'云南省',lat:25.1120,lon:99.1620,tier:'四线'},
  {name_cn:'昭通',name_en:'Zhaotong',province:'云南省',lat:27.3370,lon:103.7170,tier:'四线'},
  {name_cn:'丽江',name_en:'Lijiang',province:'云南省',lat:26.8667,lon:100.2333,tier:'三线'},
  {name_cn:'普洱',name_en:'Pu\'er',province:'云南省',lat:22.7770,lon:100.9730,tier:'四线'},
  {name_cn:'临沧',name_en:'Lincang',province:'云南省',lat:23.8870,lon:100.0870,tier:'四线'},
  {name_cn:'楚雄',name_en:'Chuxiong',province:'云南省',lat:25.0300,lon:101.5470,tier:'四线'},
  {name_cn:'红河',name_en:'Honghe',province:'云南省',lat:23.3670,lon:103.3740,tier:'四线'},
  {name_cn:'文山',name_en:'Wenshan',province:'云南省',lat:23.3670,lon:104.2440,tier:'四线'},
  {name_cn:'西双版纳',name_en:'Xishuangbanna',province:'云南省',lat:22.0080,lon:100.8030,tier:'三线'},
  {name_cn:'大理',name_en:'Dali',province:'云南省',lat:25.6065,lon:100.2676,tier:'三线'},
  {name_cn:'德宏',name_en:'Dehong',province:'云南省',lat:24.4370,lon:98.5850,tier:'四线'},
  {name_cn:'怒江',name_en:'Nujiang',province:'云南省',lat:25.8510,lon:98.8570,tier:'五线'},
  {name_cn:'迪庆',name_en:'Diqing',province:'云南省',lat:27.8260,lon:99.7070,tier:'四线'},

  // === 西藏自治区 ===
  {name_cn:'拉萨',name_en:'Lhasa',province:'西藏',lat:29.6500,lon:91.1409,tier:'三线'},
  {name_cn:'日喀则',name_en:'Shigatse',province:'西藏',lat:29.2680,lon:88.8850,tier:'五线'},
  {name_cn:'昌都',name_en:'Chamdo',province:'西藏',lat:31.1770,lon:97.1730,tier:'五线'},
  {name_cn:'山南',name_en:'Shannan',province:'西藏',lat:29.2360,lon:91.7730,tier:'五线'},
  {name_cn:'那曲',name_en:'Nagqu',province:'西藏',lat:31.4800,lon:92.0600,tier:'五线'},
  {name_cn:'阿里',name_en:'Ngari',province:'西藏',lat:32.5020,lon:80.1060,tier:'五线'},
  {name_cn:'林芝',name_en:'Nyingchi',province:'西藏',lat:29.6500,lon:94.3620,tier:'四线'},

  // === 陕西省 ===
  {name_cn:'西安',name_en:'Xian',province:'陕西省',lat:34.3416,lon:108.9398,tier:'新一线'},
  {name_cn:'铜川',name_en:'Tongchuan',province:'陕西省',lat:34.8960,lon:108.9460,tier:'四线'},
  {name_cn:'宝鸡',name_en:'Baoji',province:'陕西省',lat:34.3630,lon:107.2380,tier:'四线'},
  {name_cn:'咸阳',name_en:'Xianyang',province:'陕西省',lat:34.3440,lon:108.7020,tier:'四线'},
  {name_cn:'渭南',name_en:'Weinan',province:'陕西省',lat:34.5000,lon:109.5030,tier:'四线'},
  {name_cn:'延安',name_en:'Yan\'an',province:'陕西省',lat:36.6320,lon:109.4940,tier:'四线'},
  {name_cn:'汉中',name_en:'Hanzhong',province:'陕西省',lat:33.0720,lon:107.0260,tier:'四线'},
  {name_cn:'榆林',name_en:'Yulin_Shaanxi',province:'陕西省',lat:38.2860,lon:109.7350,tier:'四线'},
  {name_cn:'安康',name_en:'Ankang',province:'陕西省',lat:32.6900,lon:109.0290,tier:'四线'},
  {name_cn:'商洛',name_en:'Shangluo',province:'陕西省',lat:33.8370,lon:109.9400,tier:'四线'},

  // === 甘肃省 ===
  {name_cn:'兰州',name_en:'Lanzhou',province:'甘肃省',lat:36.0611,lon:103.8343,tier:'二线'},
  {name_cn:'嘉峪关',name_en:'Jiayuguan',province:'甘肃省',lat:39.7730,lon:98.2890,tier:'四线'},
  {name_cn:'金昌',name_en:'Jinchang',province:'甘肃省',lat:38.5170,lon:102.1870,tier:'四线'},
  {name_cn:'白银',name_en:'Baiyin',province:'甘肃省',lat:36.5450,lon:104.1390,tier:'四线'},
  {name_cn:'天水',name_en:'Tianshui',province:'甘肃省',lat:34.5810,lon:105.7250,tier:'四线'},
  {name_cn:'武威',name_en:'Wuwei',province:'甘肃省',lat:37.9280,lon:102.6340,tier:'四线'},
  {name_cn:'张掖',name_en:'Zhangye',province:'甘肃省',lat:38.9320,lon:100.4550,tier:'四线'},
  {name_cn:'平凉',name_en:'Pingliang',province:'甘肃省',lat:35.5430,lon:106.6830,tier:'四线'},
  {name_cn:'酒泉',name_en:'Jiuquan',province:'甘肃省',lat:39.7330,lon:98.4970,tier:'四线'},
  {name_cn:'庆阳',name_en:'Qingyang',province:'甘肃省',lat:35.7090,lon:107.6380,tier:'四线'},
  {name_cn:'定西',name_en:'Dingxi',province:'甘肃省',lat:35.5800,lon:104.6260,tier:'四线'},
  {name_cn:'陇南',name_en:'Longnan',province:'甘肃省',lat:33.3930,lon:104.9300,tier:'四线'},
  {name_cn:'临夏',name_en:'Linxia',province:'甘肃省',lat:35.6010,lon:103.2120,tier:'五线'},
  {name_cn:'甘南',name_en:'Gannan',province:'甘肃省',lat:34.9860,lon:102.9110,tier:'五线'},

  // === 青海省 ===
  {name_cn:'西宁',name_en:'Xining',province:'青海省',lat:36.6171,lon:101.7782,tier:'三线'},
  {name_cn:'海东',name_en:'Haidong',province:'青海省',lat:36.5030,lon:102.1030,tier:'五线'},
  {name_cn:'海北',name_en:'Haibei',province:'青海省',lat:36.9600,lon:100.9000,tier:'五线'},
  {name_cn:'黄南',name_en:'Huangnan',province:'青海省',lat:35.5170,lon:102.0100,tier:'五线'},
  {name_cn:'海南',name_en:'Hainan_Zang',province:'青海省',lat:36.2800,lon:100.6200,tier:'五线'},
  {name_cn:'果洛',name_en:'Golog',province:'青海省',lat:34.4730,lon:100.2340,tier:'五线'},
  {name_cn:'玉树',name_en:'Yushu',province:'青海省',lat:33.0070,lon:97.0090,tier:'五线'},
  {name_cn:'海西',name_en:'Haixi',province:'青海省',lat:37.3700,lon:97.3700,tier:'五线'},

  // === 宁夏回族自治区 ===
  {name_cn:'银川',name_en:'Yinchuan',province:'宁夏',lat:38.4872,lon:106.2309,tier:'三线'},
  {name_cn:'石嘴山',name_en:'Shizuishan',province:'宁夏',lat:39.0140,lon:106.3760,tier:'四线'},
  {name_cn:'吴忠',name_en:'Wuzhong',province:'宁夏',lat:37.9870,lon:106.1970,tier:'四线'},
  {name_cn:'固原',name_en:'Guyuan',province:'宁夏',lat:36.0040,lon:106.2840,tier:'四线'},
  {name_cn:'中卫',name_en:'Zhongwei',province:'宁夏',lat:37.4930,lon:105.1890,tier:'四线'},

  // === 新疆维吾尔自治区 ===
  {name_cn:'乌鲁木齐',name_en:'Urumqi',province:'新疆',lat:43.8256,lon:87.6168,tier:'二线'},
  {name_cn:'克拉玛依',name_en:'Karamay',province:'新疆',lat:45.5790,lon:84.8890,tier:'四线'},
  {name_cn:'吐鲁番',name_en:'Turpan',province:'新疆',lat:42.9480,lon:89.1770,tier:'四线'},
  {name_cn:'哈密',name_en:'Hami',province:'新疆',lat:42.8330,lon:93.5130,tier:'四线'},
  {name_cn:'昌吉',name_en:'Changji',province:'新疆',lat:44.0150,lon:87.3040,tier:'四线'},
  {name_cn:'博尔塔拉',name_en:'Bortala',province:'新疆',lat:44.9030,lon:82.0740,tier:'四线'},
  {name_cn:'巴音郭楞',name_en:'Bayingolin',province:'新疆',lat:41.7680,lon:86.1570,tier:'四线'},
  {name_cn:'阿克苏',name_en:'Aksu',province:'新疆',lat:41.1700,lon:80.2650,tier:'四线'},
  {name_cn:'克孜勒苏',name_en:'Kizilsu',province:'新疆',lat:39.7130,lon:76.1730,tier:'四线'},
  {name_cn:'喀什',name_en:'Kashgar',province:'新疆',lat:39.4700,lon:75.9900,tier:'四线'},
  {name_cn:'和田',name_en:'Hotan',province:'新疆',lat:37.1110,lon:79.9250,tier:'四线'},
  {name_cn:'伊犁',name_en:'Ili',province:'新疆',lat:43.9170,lon:81.3240,tier:'四线'},
  {name_cn:'塔城',name_en:'Tacheng',province:'新疆',lat:46.7470,lon:82.9790,tier:'四线'},
  {name_cn:'阿勒泰',name_en:'Altay',province:'新疆',lat:47.8480,lon:88.1270,tier:'四线'},

  // === 台湾省 ===
  {name_cn:'台北',name_en:'Taipei',province:'台湾',lat:25.0330,lon:121.5654,tier:'二线'},
  {name_cn:'高雄',name_en:'Kaohsiung',province:'台湾',lat:22.6270,lon:120.3000,tier:'三线'},
  {name_cn:'台中',name_en:'Taichung',province:'台湾',lat:24.1470,lon:120.6740,tier:'三线'},
  {name_cn:'台南',name_en:'Tainan',province:'台湾',lat:22.9990,lon:120.2210,tier:'四线'}
];

// 去重
const unique = [];
const seen = new Set();
for (const c of CITIES) {
  if (!seen.has(c.name_cn)) {
    seen.add(c.name_cn);
    unique.push(c);
  }
}
console.log(`Total cities: ${unique.length}`);

// 保存城市列表
fs.writeFileSync(
  path.join(__dirname, 'china_all_cities.json'),
  JSON.stringify(unique, null, 2)
);
console.log('Saved china_all_cities.json');

// 检查哪些城市已有数据
const existingDataPath = path.join(__dirname, 'hotel_prices_booking.json');
let existingData = [];
if (fs.existsSync(existingDataPath)) {
  existingData = JSON.parse(fs.readFileSync(existingDataPath, 'utf-8'));
}
const existingEn = new Set(existingData.map(d => d.city));

// 标记已有数据
const toCollect = unique.map(c => ({
  ...c,
  hasData: existingEn.has(c.name_en)
}));

const newCities = toCollect.filter(c => !c.hasData);
console.log(`Cities with existing data: ${unique.length - newCities.length}`);
console.log(`Cities to collect: ${newCities.length}`);

// 保存待采集列表
fs.writeFileSync(
  path.join(__dirname, 'china_to_collect.json'),
  JSON.stringify(newCities, null, 2)
);
console.log('Saved china_to_collect.json');

// 批量采集
const results = [];
let successCount = 0;
let failCount = 0;

async function searchLocation(cityName) {
  const url = `${BASE}/v1/hotels/locations?locale=en-gb&name=${encodeURIComponent(cityName)}`;
  const resp = await fetch(url, { headers: HEADERS });
  if (!resp.ok) throw new Error(`${resp.status}: ${resp.statusText}`);
  const data = await resp.json();
  return data.find(d => d.cc1 === 'cn') || data[0];
}

async function searchHotels(destId, destType, checkin, checkout) {
  const url = `${BASE}/v1/hotels/search?page_number=0&dest_type=${destType}&dest_id=${destId}&locale=en-gb&units=metric&include_adjacency=true&filter_by_currency=CNY&order_by=popularity&checkin_date=${checkin}&checkout_date=${checkout}&room_number=1&adults_number=2`;
  const resp = await fetch(url, { headers: HEADERS });
  if (!resp.ok) throw new Error(`${resp.status}: ${resp.statusText}`);
  const data = await resp.json();
  
  const prices = data.result
    ?.map(h => h.min_total_price)
    .filter(p => p > 0) || [];
  
  if (prices.length === 0) return null;
  
  return {
    count: prices.length,
    min: Math.round(prices[0]),
    avg: Math.round(prices.slice(0, 20).reduce((a, b) => a + b, 0) / Math.min(prices.length, 20)),
    max: Math.round(prices[prices.length - 1]),
  };
}

async function collectCity(city) {
  console.log(`\n[${successCount + failCount + 1}/${newCities.length}] ${city.name_cn} (${city.name_en})`);
  
  try {
    let loc = await searchLocation(city.name_en);
    if (!loc || loc.dest_type !== 'city') {
      // 尝试用中文名搜索
      const locCn = await searchLocation(city.name_cn);
      if (!locCn || locCn.dest_type !== 'city') {
        console.log(`  ⚠️ 未找到城市数据`);
        failCount++;
        return null;
      }
      loc = locCn;
    }
    
    console.log(`  📍 dest_id: ${loc.dest_id}`);
    
    const normalData = await searchHotels(loc.dest_id, loc.dest_type, CHECKIN, CHECKOUT);
    await new Promise(r => setTimeout(r, 2000)); // 间隔 2 秒
    
    const premiumRate = TIER_PREMIUM[city.tier] || TIER_PREMIUM.default;
    const holidayAvg = normalData ? Math.round(normalData.avg * (1 + premiumRate / 100)) : 0;
    const coldScore = Math.max(0, Math.min(100, 100 - premiumRate));
    
    const result = {
      city_cn: city.name_cn,
      city_en: city.name_en,
      province: city.province,
      lat: city.lat,
      lon: city.lon,
      tier: city.tier,
      dest_id: loc.dest_id,
      hotel_count: loc.nr_hotels || 0,
      normal: normalData ? { avg: normalData.avg, min: normalData.min, max: normalData.max, count: normalData.count } : null,
      holiday: normalData ? { avg: holidayAvg } : null,
      premium_rate: premiumRate + '%',
      cold_score: coldScore,
    };
    
    results.push(result);
    
    if (normalData) {
      console.log(`  ✅ 非节假日均价: ¥${normalData.avg} | 节假日估算: ¥${holidayAvg} | 冷门指数: ${coldScore} | 溢价: ${premiumRate}%`);
      successCount++;
    } else {
      console.log(`  ⚠️ 无价格数据`);
      failCount++;
    }
    
    return result;
  } catch (error) {
    console.log(`  ❌ 采集失败: ${error.message}`);
    failCount++;
    return null;
  }
}

// 批量采集，每 10 个城市保存一次
const BATCH_SIZE = 10;
const SAVE_INTERVAL = 5000; // 5 秒间隔

async function main() {
  console.log('🚀 全量中国城市酒店价格采集');
  console.log(`📋 待采集: ${newCities.length} 个城市`);
  console.log(`📅 非节假日: ${CHECKIN} ~ ${CHECKOUT}`);
  console.log(`📊 节假日溢价: 按城市等级估算`);
  console.log('='.repeat(65));
  
  for (let i = 0; i < newCities.length; i++) {
    await collectCity(newCities[i]);
    
    // 每 10 个城市保存一次
    if ((i + 1) % BATCH_SIZE === 0 || i === newCities.length - 1) {
      const outputPath = path.join(__dirname, `china_prices_batch_${Math.floor(i / BATCH_SIZE) + 1}.json`);
      fs.writeFileSync(outputPath, JSON.stringify(results, null, 2), 'utf-8');
      console.log(`\n💾 批次 ${Math.floor(i / BATCH_SIZE) + 1} 已保存 (${results.length} 条): ${outputPath}`);
    }
    
    if (i < newCities.length - 1) {
      await new Promise(r => setTimeout(r, SAVE_INTERVAL));
    }
  }
  
  // 汇总
  console.log('\n' + '='.repeat(75));
  console.log('📊 采集完成汇总');
  console.log('='.repeat(75));
  console.log(`✅ 成功: ${successCount} | ❌ 失败: ${failCount}`);
  
  // 按冷门指数排序
  const sorted = [...results].sort((a, b) => b.cold_score - a.cold_score);
  console.log('\n🥶 最冷门 TOP 10:');
  sorted.slice(0, 10).forEach((r, i) => {
    console.log(`  ${i + 1}. ${r.city_cn} (${r.province}) 冷门指数: ${r.cold_score} | 溢价: ${r.premium_rate}`);
  });
  
  console.log('\n🔥 最热门 TOP 10:');
  sorted.slice(-10).reverse().forEach((r, i) => {
    console.log(`  ${i + 1}. ${r.city_cn} (${r.province}) 冷门指数: ${r.cold_score} | 溢价: ${r.premium_rate}`);
  });
}

main().catch(console.error);
