// ============================================================
// 携程酒店价格爬虫 - 全量中国城市
// 30 秒间隔，支持断点续传，headless
// ============================================================
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..');

// 日期配置
const HOLIDAY_CHECKIN = '2026-05-01';
const HOLIDAY_CHECKOUT = '2026-05-03';
const NORMAL_CHECKIN = '2026-05-18';
const NORMAL_CHECKOUT = '2026-05-20';

// 间隔 30 秒
const DELAY_MS = 30000;

// 输出文件
const OUTPUT_FILE = path.join(DATA_DIR, 'hotel_prices_all_china.json');
const CHECKPOINT_FILE = path.join(DATA_DIR, 'crawl_checkpoint.json');

// 已有数据城市（跳过）
const SKIP_CITIES = [
  '三亚', '上海', '北京', '成都', '杭州', '厦门', '桂林', '丽江', '大理', '西安'
];

// 城市到 Ctrip cityId 映射（常用城市）
const CITY_ID_MAP = {
  '北京': 1, '上海': 2, '广州': 3, '深圳': 4, '天津': 5, '重庆': 6,
  '南京': 7, '苏州': 8, '武汉': 9, '杭州': 10, '西安': 11, '成都': 12,
  '青岛': 13, '大连': 14, '昆明': 15, '郑州': 16, '济南': 17, '长沙': 18,
  '厦门': 19, '三亚': 20, '桂林': 21, '哈尔滨': 22, '沈阳': 23, '长春': 24,
  '石家庄': 25, '太原': 26, '合肥': 27, '南昌': 28, '福州': 29, '南宁': 30,
  '贵阳': 31, '兰州': 32, '银川': 33, '西宁': 34, '呼和浩特': 35, '乌鲁木齐': 36,
  '拉萨': 37, '温州': 38, '无锡': 39, '宁波': 40, '珠海': 41, '南通': 42,
  '常州': 43, '烟台': 44, '佛山': 45, '东莞': 46, '惠州': 47, '镇江': 48,
  '嘉兴': 49, '绍兴': 50, '台州': 51, '金华': 52, '湖州': 53, '徐州': 54,
  '盐城': 55, '扬州': 56, '泰州': 57, '连云港': 58, '淮安': 59, '宿迁': 60,
  '芜湖': 61, '蚌埠': 62, '马鞍山': 63, '安庆': 64, '黄山': 65, '洛阳': 66,
  '开封': 67, '南阳': 68, '新乡': 69, '焦作': 70, '宜昌': 71, '襄阳': 72,
  '张家界': 73, '大理': 74, '丽江': 75, '西双版纳': 76, '延吉': 77, '丹东': 78,
  '延边': 77, '秦皇岛': 79, '承德': 80, '张家口': 81, '威海': 82, '日照': 83,
  '泰安': 84, '曲阜': 85, '黄山': 65, '九江': 86, '景德镇': 87, '上饶': 88,
  '遵义': 89, '喀什': 90, '伊宁': 91, '阿勒泰': 92, '漠河': 93, '黑河': 94,
  '呼伦贝尔': 95, '满洲里': 96, '长白山': 97, '大同': 98, '平遥': 99,
  '凤凰': 100, '宏村': 101, '婺源': 102, '吐鲁番': 103, '库尔勒': 104,
  '克拉玛依': 105, '阿克苏': 106, '石河子': 107, '博乐': 108, '塔城': 109,
  '和田': 110, '昌吉': 111, '哈密': 112,
};

// 全量中国城市列表
const ALL_CITIES = [
  {name_cn:'北京',name_en:'Beijing',province:'北京市',tier:'一线'},
  {name_cn:'上海',name_en:'Shanghai',province:'上海市',tier:'一线'},
  {name_cn:'天津',name_en:'Tianjin',province:'天津市',tier:'新一线'},
  {name_cn:'重庆',name_en:'Chongqing',province:'重庆市',tier:'新一线'},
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
  {name_cn:'长春',name_en:'Changchun',province:'吉林省',tier:'二线'},
  {name_cn:'吉林',name_en:'Jilin',province:'吉林省',tier:'三线'},
  {name_cn:'四平',name_en:'Siping',province:'吉林省',tier:'四线'},
  {name_cn:'辽源',name_en:'Liaoyuan',province:'吉林省',tier:'四线'},
  {name_cn:'通化',name_en:'Tonghua',province:'吉林省',tier:'四线'},
  {name_cn:'白山',name_en:'Baishan',province:'吉林省',tier:'四线'},
  {name_cn:'松原',name_en:'Songyuan',province:'吉林省',tier:'四线'},
  {name_cn:'白城',name_en:'Baicheng',province:'吉林省',tier:'四线'},
  {name_cn:'延边',name_en:'Yanbian',province:'吉林省',tier:'四线'},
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
  {name_cn:'南京',name_en:'Nanjing',province:'江苏省',tier:'新一线'},
  {name_cn:'无锡',name_en:'Wuxi',province:'江苏省',tier:'三线'},
  {name_cn:'徐州',name_en:'Xuzhou',province:'江苏省',tier:'三线'},
  {name_cn:'常州',name_en:'Changzhou',province:'江苏省',tier:'三线'},
  {name_cn:'苏州',name_en:'Suzhou',province:'江苏省',tier:'新一线'},
  {name_cn:'南通',name_en:'Nantong',province:'江苏省',tier:'三线'},
  {name_cn:'连云港',name_en:'Lianyungang',province:'江苏省',tier:'四线'},
  {name_cn:'淮安',name_en:'Huaian',province:'江苏省',tier:'四线'},
  {name_cn:'盐城',name_en:'Yancheng',province:'江苏省',tier:'四线'},
  {name_cn:'扬州',name_en:'Yangzhou',province:'江苏省',tier:'三线'},
  {name_cn:'镇江',name_en:'Zhenjiang',province:'江苏省',tier:'三线'},
  {name_cn:'泰州',name_en:'Taizhou_Jiangsu',province:'江苏省',tier:'四线'},
  {name_cn:'宿迁',name_en:'Suqian',province:'江苏省',tier:'四线'},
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
  {name_cn:'六安',name_en:'Luan',province:'安徽省',tier:'四线'},
  {name_cn:'亳州',name_en:'Bozhou',province:'安徽省',tier:'四线'},
  {name_cn:'池州',name_en:'Chizhou',province:'安徽省',tier:'四线'},
  {name_cn:'宣城',name_en:'Xuancheng',province:'安徽省',tier:'四线'},
  {name_cn:'福州',name_en:'Fuzhou',province:'福建省',tier:'二线'},
  {name_cn:'厦门',name_en:'Xiamen',province:'福建省',tier:'二线'},
  {name_cn:'莆田',name_en:'Putian',province:'福建省',tier:'四线'},
  {name_cn:'三明',name_en:'Sanming',province:'福建省',tier:'四线'},
  {name_cn:'泉州',name_en:'Quanzhou',province:'福建省',tier:'三线'},
  {name_cn:'漳州',name_en:'Zhangzhou',province:'福建省',tier:'四线'},
  {name_cn:'南平',name_en:'Nanping',province:'福建省',tier:'四线'},
  {name_cn:'龙岩',name_en:'Longyan',province:'福建省',tier:'四线'},
  {name_cn:'宁德',name_en:'Ningde',province:'福建省',tier:'四线'},
  {name_cn:'南昌',name_en:'Nanchang',province:'江西省',tier:'二线'},
  {name_cn:'景德镇',name_en:'Jingdezhen',province:'江西省',tier:'四线'},
  {name_cn:'萍乡',name_en:'Pingxiang',province:'江西省',tier:'四线'},
  {name_cn:'九江',name_en:'Jiujiang',province:'江西省',tier:'四线'},
  {name_cn:'新余',name_en:'Xinyu',province:'江西省',tier:'四线'},
  {name_cn:'鹰潭',name_en:'Yingtan',province:'江西省',tier:'四线'},
  {name_cn:'赣州',name_en:'Ganzhou',province:'江西省',tier:'四线'},
  {name_cn:'吉安',name_en:'Jian',province:'江西省',tier:'四线'},
  {name_cn:'宜春',name_en:'Yichun_Jiangxi',province:'江西省',tier:'四线'},
  {name_cn:'抚州',name_en:'Fuzhou_Jiangxi',province:'江西省',tier:'四线'},
  {name_cn:'上饶',name_en:'Shangrao',province:'江西省',tier:'四线'},
  {name_cn:'济南',name_en:'Jinan',province:'山东省',tier:'二线'},
  {name_cn:'青岛',name_en:'Qingdao',province:'山东省',tier:'新一线'},
  {name_cn:'淄博',name_en:'Zibo',province:'山东省',tier:'三线'},
  {name_cn:'枣庄',name_en:'Zaozhuang',province:'山东省',tier:'四线'},
  {name_cn:'东营',name_en:'Dongying',province:'山东省',tier:'四线'},
  {name_cn:'烟台',name_en:'Yantai',province:'山东省',tier:'二线'},
  {name_cn:'潍坊',name_en:'Weifang',province:'山东省',tier:'三线'},
  {name_cn:'济宁',name_en:'Jining',province:'山东省',tier:'四线'},
  {name_cn:'泰安',name_en:'Taian',province:'山东省',tier:'四线'},
  {name_cn:'威海',name_en:'Weihai',province:'山东省',tier:'三线'},
  {name_cn:'日照',name_en:'Rizhao',province:'山东省',tier:'四线'},
  {name_cn:'临沂',name_en:'Linyi',province:'山东省',tier:'四线'},
  {name_cn:'德州',name_en:'Dezhou',province:'山东省',tier:'四线'},
  {name_cn:'聊城',name_en:'Liaocheng',province:'山东省',tier:'四线'},
  {name_cn:'滨州',name_en:'Binzhou',province:'山东省',tier:'四线'},
  {name_cn:'菏泽',name_en:'Heze',province:'山东省',tier:'四线'},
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
  {name_cn:'湘西',name_en:'Xiangxi',province:'湖南省',tier:'五线'},
  {name_cn:'广州',name_en:'Guangzhou',province:'广东省',tier:'一线'},
  {name_cn:'深圳',name_en:'Shenzhen',province:'广东省',tier:'一线'},
  {name_cn:'珠海',name_en:'Zhuhai',province:'广东省',tier:'三线'},
  {name_cn:'汕头',name_en:'Shantou',province:'广东省',tier:'四线'},
  {name_cn:'佛山',name_en:'Foshan',province:'广东省',tier:'二线'},
  {name_cn:'韶关',name_en:'Shaoguan',province:'广东省',tier:'四线'},
  {name_cn:'湛江',name_en:'Zhanjiang',province:'广东省',tier:'四线'},
  {name_cn:'肇庆',name_en:'Zhaoqing',province:'广东省',tier:'四线'},
  {name_cn:'江门',name_en:'Jiangmen',province:'广东省',tier:'三线'},
  {name_cn:'茂名',name_en:'Maoming',province:'广东省',tier:'四线'},
  {name_cn:'惠州',name_en:'Huizhou',province:'广东省',tier:'三线'},
  {name_cn:'梅州',name_en:'Meizhou',province:'广东省',tier:'四线'},
  {name_cn:'汕尾',name_en:'Shanwei',province:'广东省',tier:'四线'},
  {name_cn:'河源',name_en:'Heyuan',province:'广东省',tier:'四线'},
  {name_cn:'阳江',name_en:'Yangjiang',province:'广东省',tier:'四线'},
  {name_cn:'清远',name_en:'Qingyuan',province:'广东省',tier:'四线'},
  {name_cn:'东莞',name_en:'Dongguan',province:'广东省',tier:'二线'},
  {name_cn:'中山',name_en:'Zhongshan',province:'广东省',tier:'三线'},
  {name_cn:'潮州',name_en:'Chaozhou',province:'广东省',tier:'四线'},
  {name_cn:'揭阳',name_en:'Jieyang',province:'广东省',tier:'四线'},
  {name_cn:'云浮',name_en:'Yunfu',province:'广东省',tier:'五线'},
  {name_cn:'南宁',name_en:'Nanning',province:'广西',tier:'二线'},
  {name_cn:'柳州',name_en:'Liuzhou',province:'广西',tier:'四线'},
  {name_cn:'桂林',name_en:'Guilin',province:'广西',tier:'三线'},
  {name_cn:'梧州',name_en:'Wuzhou',province:'广西',tier:'五线'},
  {name_cn:'北海',name_en:'Beihai',province:'广西',tier:'四线'},
  {name_cn:'防城港',name_en:'Fangchenggang',province:'广西',tier:'五线'},
  {name_cn:'钦州',name_en:'Qinzhou',province:'广西',tier:'五线'},
  {name_cn:'贵港',name_en:'Guigang',province:'广西',tier:'五线'},
  {name_cn:'玉林',name_en:'Yulin_Guangxi',province:'广西',tier:'五线'},
  {name_cn:'百色',name_en:'Baise',province:'广西',tier:'五线'},
  {name_cn:'贺州',name_en:'Hezhou',province:'广西',tier:'五线'},
  {name_cn:'河池',name_en:'Hechi',province:'广西',tier:'五线'},
  {name_cn:'来宾',name_en:'Laibin',province:'广西',tier:'五线'},
  {name_cn:'崇左',name_en:'Chongzuo',province:'广西',tier:'五线'},
  {name_cn:'海口',name_en:'Haikou',province:'海南省',tier:'三线'},
  {name_cn:'三亚',name_en:'Sanya',province:'海南省',tier:'二线'},
  {name_cn:'三沙',name_en:'Sansha',province:'海南省',tier:'五线'},
  {name_cn:'儋州',name_en:'Danzhou',province:'海南省',tier:'五线'},
  {name_cn:'文昌',name_en:'Wenchang',province:'海南省',tier:'五线'},
  {name_cn:'琼海',name_en:'Qionghai',province:'海南省',tier:'五线'},
  {name_cn:'万宁',name_en:'Wanning',province:'海南省',tier:'五线'},
  {name_cn:'成都',name_en:'Chengdu',province:'四川省',tier:'新一线'},
  {name_cn:'自贡',name_en:'Zigong',province:'四川省',tier:'四线'},
  {name_cn:'攀枝花',name_en:'Panzhihua',province:'四川省',tier:'五线'},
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
  {name_cn:'广安',name_en:'Guangan',province:'四川省',tier:'五线'},
  {name_cn:'达州',name_en:'Dazhou',province:'四川省',tier:'四线'},
  {name_cn:'雅安',name_en:'Yaan',province:'四川省',tier:'五线'},
  {name_cn:'巴中',name_en:'Bazhong',province:'四川省',tier:'五线'},
  {name_cn:'资阳',name_en:'Ziyang',province:'四川省',tier:'五线'},
  {name_cn:'阿坝',name_en:'Aba',province:'四川省',tier:'五线'},
  {name_cn:'甘孜',name_en:'Ganzi',province:'四川省',tier:'五线'},
  {name_cn:'凉山',name_en:'Liangshan',province:'四川省',tier:'五线'},
  {name_cn:'贵阳',name_en:'Guiyang',province:'贵州省',tier:'二线'},
  {name_cn:'六盘水',name_en:'Liupanshui',province:'贵州省',tier:'五线'},
  {name_cn:'遵义',name_en:'Zunyi',province:'贵州省',tier:'四线'},
  {name_cn:'安顺',name_en:'Anshun',province:'贵州省',tier:'五线'},
  {name_cn:'毕节',name_en:'Bijie',province:'贵州省',tier:'五线'},
  {name_cn:'铜仁',name_en:'Tongren',province:'贵州省',tier:'五线'},
  {name_cn:'黔西南',name_en:'Qianxinan',province:'贵州省',tier:'五线'},
  {name_cn:'黔东南',name_en:'Qiandongnan',province:'贵州省',tier:'五线'},
  {name_cn:'黔南',name_en:'Qiannan',province:'贵州省',tier:'五线'},
  {name_cn:'昆明',name_en:'Kunming',province:'云南省',tier:'二线'},
  {name_cn:'曲靖',name_en:'Qujing',province:'云南省',tier:'四线'},
  {name_cn:'玉溪',name_en:'Yuxi',province:'云南省',tier:'四线'},
  {name_cn:'保山',name_en:'Baoshan',province:'云南省',tier:'五线'},
  {name_cn:'昭通',name_en:'Zhaotong',province:'云南省',tier:'五线'},
  {name_cn:'丽江',name_en:'Lijiang',province:'云南省',tier:'三线'},
  {name_cn:'普洱',name_en:'Puer',province:'云南省',tier:'五线'},
  {name_cn:'临沧',name_en:'Lincang',province:'云南省',tier:'五线'},
  {name_cn:'大理',name_en:'Dali',province:'云南省',tier:'三线'},
  {name_cn:'楚雄',name_en:'Chuxiong',province:'云南省',tier:'五线'},
  {name_cn:'红河',name_en:'Honghe',province:'云南省',tier:'五线'},
  {name_cn:'文山',name_en:'Wenshan',province:'云南省',tier:'五线'},
  {name_cn:'西双版纳',name_en:'Xishuangbanna',province:'云南省',tier:'三线'},
  {name_cn:'迪庆',name_en:'Diqing',province:'云南省',tier:'五线'},
  {name_cn:'怒江',name_en:'Nujiang',province:'云南省',tier:'五线'},
  {name_cn:'德宏',name_en:'Dehong',province:'云南省',tier:'五线'},
  {name_cn:'拉萨',name_en:'Lhasa',province:'西藏',tier:'三线'},
  {name_cn:'日喀则',name_en:'Xigaze',province:'西藏',tier:'五线'},
  {name_cn:'昌都',name_en:'Chamdo',province:'西藏',tier:'五线'},
  {name_cn:'林芝',name_en:'Nyingchi',province:'西藏',tier:'五线'},
  {name_cn:'山南',name_en:'Shannan_Tibet',province:'西藏',tier:'五线'},
  {name_cn:'那曲',name_en:'Nagqu',province:'西藏',tier:'五线'},
  {name_cn:'阿里',name_en:'Ngari',province:'西藏',tier:'五线'},
  {name_cn:'兰州',name_en:'Lanzhou',province:'甘肃省',tier:'二线'},
  {name_cn:'嘉峪关',name_en:'Jiayuguan',province:'甘肃省',tier:'五线'},
  {name_cn:'金昌',name_en:'Jinchang',province:'甘肃省',tier:'五线'},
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
  {name_cn:'西宁',name_en:'Xining',province:'青海省',tier:'三线'},
  {name_cn:'海东',name_en:'Haidong',province:'青海省',tier:'五线'},
  {name_cn:'海北',name_en:'Haibei',province:'青海省',tier:'五线'},
  {name_cn:'黄南',name_en:'Huangnan',province:'青海省',tier:'五线'},
  {name_cn:'海南',name_en:'Hainan_Zang',province:'青海省',tier:'五线'},
  {name_cn:'果洛',name_en:'Golog',province:'青海省',tier:'五线'},
  {name_cn:'玉树',name_en:'Yushu',province:'青海省',tier:'五线'},
  {name_cn:'海西',name_en:'Haixi',province:'青海省',tier:'五线'},
  {name_cn:'银川',name_en:'Yinchuan',province:'宁夏',tier:'三线'},
  {name_cn:'石嘴山',name_en:'Shizuishan',province:'宁夏',tier:'四线'},
  {name_cn:'吴忠',name_en:'Wuzhong',province:'宁夏',tier:'四线'},
  {name_cn:'固原',name_en:'Guyuan',province:'宁夏',tier:'四线'},
  {name_cn:'中卫',name_en:'Zhongwei',province:'宁夏',tier:'四线'},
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
];

// 获取 cityId，如果没有映射则用中文名搜索
async function getCityId(page, cityName) {
  if (CITY_ID_MAP[cityName]) {
    return CITY_ID_MAP[cityName];
  }
  // 尝试通过搜索获取 cityId
  try {
    const searchUrl = `https://hotels.ctrip.com/hotels/list?keyword=${encodeURIComponent(cityName)}`;
    await page.goto(searchUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.waitForTimeout(3000);
    const currentUrl = page.url();
    const match = currentUrl.match(/city=(\d+)/);
    if (match) {
      return parseInt(match[1]);
    }
  } catch (e) {
    console.log(`    ⚠️ 搜索获取 cityId 失败: ${e.message}`);
  }
  return null;
}

// 提取酒店价格
async function extractPrices(page) {
  try {
    await page.waitForTimeout(8000);
    
    const prices = await page.evaluate(() => {
      const prices = new Set();
      const text = document.body.innerText;
      // 匹配价格模式
      const patterns = [
        /¥\s*(\d+)/g,
        /(\d+)\s*元/g,
      ];
      
      for (const pattern of patterns) {
        let match;
        while ((match = pattern.exec(text)) !== null) {
          const price = parseInt(match[1]);
          if (price > 50 && price < 20000) {
            prices.add(price);
          }
        }
      }
      
      return [...prices].sort((a, b) => a - b);
    });
    
    return prices;
  } catch (e) {
    console.log(`    ⚠️ 提取价格失败: ${e.message}`);
    return [];
  }
}

// 采集单个城市的价格
async function crawlCityPrice(browser, city, checkin, checkout) {
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    viewport: { width: 1280, height: 900 },
    locale: 'zh-CN',
  });
  
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
  });
  
  const page = await context.newPage();
  
  try {
    let cityId = CITY_ID_MAP[city.name_cn];
    
    if (!cityId) {
      console.log(`    🔍 未找到 cityId，尝试搜索...`);
      cityId = await getCityId(page, city.name_cn);
    }
    
    if (!cityId) {
      console.log(`    ❌ 无法获取 cityId`);
      await context.close();
      return null;
    }
    
    const url = `https://hotels.ctrip.com/hotels/list?city=${cityId}&checkin=${checkin}&checkout=${checkout}`;
    console.log(`    📍 cityId=${cityId}`);
    console.log(`    🔗 ${url}`);
    
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    
    const priceList = await extractPrices(page);
    
    await context.close();
    
    if (priceList.length > 0) {
      const top20 = priceList.slice(0, 20);
      const avg = Math.round(top20.reduce((a, b) => a + b, 0) / top20.length);
      return {
        min: priceList[0],
        avg,
        max: priceList[priceList.length - 1],
        count: priceList.length
      };
    }
    
    return null;
  } catch (e) {
    console.log(`    ❌ 采集失败: ${e.message}`);
    try { await context.close(); } catch {}
    return null;
  }
}

// 加载断点
function loadCheckpoint() {
  if (fs.existsSync(CHECKPOINT_FILE)) {
    const checkpoint = JSON.parse(fs.readFileSync(CHECKPOINT_FILE, 'utf-8'));
    console.log(`📂 加载断点：已采集 ${checkpoint.completed.length}/${checkpoint.total} 个城市`);
    return checkpoint;
  }
  return { completed: [], total: ALL_CITIES.length };
}

// 保存断点
function saveCheckpoint(checkpoint) {
  fs.writeFileSync(CHECKPOINT_FILE, JSON.stringify(checkpoint, null, 2));
}

// 保存结果
function saveResults(results) {
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(results, null, 2));
}

// 主流程
async function main() {
  console.log('='.repeat(70));
  console.log('🏨 携程酒店价格爬虫 - 全量中国城市');
  console.log('='.repeat(70));
  console.log(`五一节假日：${HOLIDAY_CHECKIN} ~ ${HOLIDAY_CHECKOUT}`);
  console.log(`非节假日：${NORMAL_CHECKIN} ~ ${NORMAL_CHECKOUT}`);
  console.log(`请求间隔：${DELAY_MS / 1000}秒`);
  console.log('');
  
  const checkpoint = loadCheckpoint();
  const completedSet = new Set(checkpoint.completed);
  const results = checkpoint.results || [];
  
  // 过滤待采集城市
  const citiesToCrawl = ALL_CITIES.filter((c, i) => {
    const key = `${i}_${c.name_cn}`;
    if (SKIP_CITIES.includes(c.name_cn)) return false;
    if (completedSet.has(key)) return false;
    return true;
  });
  
  console.log(`总城市数：${ALL_CITIES.length}`);
  console.log(`跳过（已有数据）：${SKIP_CITIES.length}`);
  console.log(`已采集：${checkpoint.completed.length}`);
  console.log(`待采集：${citiesToCrawl.length}`);
  console.log('');
  
  const browser = await chromium.launch({ headless: true });
  
  let successCount = checkpoint.successCount || 0;
  let failCount = checkpoint.failCount || 0;
  
  for (let i = 0; i < citiesToCrawl.length; i++) {
    const city = citiesToCrawl[i];
    const originalIndex = ALL_CITIES.findIndex(c => c.name_cn === city.name_cn);
    const key = `${originalIndex}_${city.name_cn}`;
    
    console.log(`\n[${i + 1}/${citiesToCrawl.length}] ${city.name_cn} (${city.province}, ${city.tier})`);
    console.log('-'.repeat(60));
    
    // 采集非节假日价格
    console.log(`  📅 非节假日 (${NORMAL_CHECKIN})`);
    const normalPrice = await crawlCityPrice(browser, city, NORMAL_CHECKIN, NORMAL_CHECKOUT);
    await new Promise(r => setTimeout(r, DELAY_MS));
    
    if (!normalPrice) {
      console.log(`  ⚠️ 非节假日无价格数据，跳过节假日采集`);
      failCount++;
      // 仍然保存记录
      results.push({
        name_cn: city.name_cn,
        name_en: city.name_en,
        province: city.province,
        tier: city.tier,
        normalPrice: null,
        holidayPrice: null,
        error: 'no_data'
      });
      checkpoint.completed.push(key);
      checkpoint.results = results;
      checkpoint.successCount = successCount;
      checkpoint.failCount = failCount;
      saveCheckpoint(checkpoint);
      continue;
    }
    
    console.log(`  💰 非节假日均价：¥${normalPrice.avg} (¥${normalPrice.min}-¥${normalPrice.max}, ${normalPrice.count}家)`);
    
    // 等待 30 秒后采集节假日价格
    console.log(`  ⏳ 等待 ${DELAY_MS / 1000}秒后采集节假日价格...`);
    await new Promise(r => setTimeout(r, DELAY_MS));
    
    // 采集节假日价格
    console.log(`  📅 节假日 (${HOLIDAY_CHECKIN})`);
    const holidayPrice = await crawlCityPrice(browser, city, HOLIDAY_CHECKIN, HOLIDAY_CHECKOUT);
    
    let premiumRate = 0;
    let coldScore = 100;
    
    if (holidayPrice) {
      premiumRate = parseFloat((((holidayPrice.avg - normalPrice.avg) / normalPrice.avg) * 100).toFixed(1));
      coldScore = parseFloat(Math.max(0, Math.min(100, 100 - premiumRate)).toFixed(1));
      console.log(`  💰 节假日均价：¥${holidayPrice.avg} (¥${holidayPrice.min}-¥${holidayPrice.max}, ${holidayPrice.count}家)`);
    } else {
      console.log(`  ⚠️ 节假日无价格数据`);
    }
    
    console.log(`  📊 溢价率：${premiumRate}%, Cold Score: ${coldScore}`);
    
    results.push({
      name_cn: city.name_cn,
      name_en: city.name_en,
      province: city.province,
      tier: city.tier,
      normalPrice,
      holidayPrice,
      premiumRate,
      coldScore,
    });
    
    successCount++;
    checkpoint.completed.push(key);
    checkpoint.results = results;
    checkpoint.successCount = successCount;
    checkpoint.failCount = failCount;
    saveCheckpoint(checkpoint);
    
    // 每 10 个城市保存一次完整结果
    if ((i + 1) % 10 === 0) {
      console.log(`\n📦 保存中间结果...`);
      saveResults(results);
      console.log(`📊 当前进度：${successCount} 成功，${failCount} 失败`);
    }
    
    // 等待 30 秒后继续下一个城市
    console.log(`\n⏳ 等待 ${DELAY_MS / 1000}秒后继续下一个城市...`);
    await new Promise(r => setTimeout(r, DELAY_MS));
  }
  
  await browser.close();
  
  // 最终保存
  console.log('\n' + '='.repeat(70));
  console.log('🎉 采集完成！');
  console.log('='.repeat(70));
  
  saveResults(results);
  saveCheckpoint(checkpoint);
  
  console.log(`成功：${successCount}，失败：${failCount}`);
  console.log(`数据已保存：${OUTPUT_FILE}`);
}

main().catch(console.error);
