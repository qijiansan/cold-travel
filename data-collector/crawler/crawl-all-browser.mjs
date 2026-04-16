// 携程酒店价格全量爬虫 - 使用浏览器控制
// 用户已登录，模拟人工操作
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..');
const OUTPUT_FILE = path.join(DATA_DIR, 'hotel_prices_ctrip_full.json');
const CHECKPOINT_FILE = path.join(DATA_DIR, 'ctrip_crawl_checkpoint.json');

const HOLIDAY_CHECKIN = '2026-05-01';
const HOLIDAY_CHECKOUT = '2026-05-03';
const NORMAL_CHECKIN = '2026-05-18';
const NORMAL_CHECKOUT = '2026-05-20';

// 城市列表（带携程 cityId）
const ALL_CITIES = [
  {name_cn:'哈尔滨',cityId:5,province:'黑龙江省'},
  {name_cn:'天津',cityId:5,province:'天津市'},
  {name_cn:'重庆',cityId:6,province:'重庆市'},
  {name_cn:'石家庄',cityId:25,province:'河北省'},
  {name_cn:'唐山',cityId:null,province:'河北省'},
  {name_cn:'秦皇岛',cityId:79,province:'河北省'},
  {name_cn:'邯郸',cityId:null,province:'河北省'},
  {name_cn:'邢台',cityId:null,province:'河北省'},
  {name_cn:'保定',cityId:null,province:'河北省'},
  {name_cn:'张家口',cityId:null,province:'河北省'},
  {name_cn:'承德',cityId:80,province:'河北省'},
  {name_cn:'沧州',cityId:null,province:'河北省'},
  {name_cn:'廊坊',cityId:null,province:'河北省'},
  {name_cn:'衡水',cityId:null,province:'河北省'},
  {name_cn:'太原',cityId:26,province:'山西省'},
  {name_cn:'大同',cityId:98,province:'山西省'},
  {name_cn:'阳泉',cityId:null,province:'山西省'},
  {name_cn:'长治',cityId:null,province:'山西省'},
  {name_cn:'晋城',cityId:null,province:'山西省'},
  {name_cn:'朔州',cityId:null,province:'山西省'},
  {name_cn:'晋中',cityId:null,province:'山西省'},
  {name_cn:'运城',cityId:null,province:'山西省'},
  {name_cn:'忻州',cityId:null,province:'山西省'},
  {name_cn:'临汾',cityId:null,province:'山西省'},
  {name_cn:'吕梁',cityId:null,province:'山西省'},
  {name_cn:'呼和浩特',cityId:35,province:'内蒙古'},
  {name_cn:'包头',cityId:null,province:'内蒙古'},
  {name_cn:'乌海',cityId:null,province:'内蒙古'},
  {name_cn:'赤峰',cityId:null,province:'内蒙古'},
  {name_cn:'通辽',cityId:null,province:'内蒙古'},
  {name_cn:'鄂尔多斯',cityId:null,province:'内蒙古'},
  {name_cn:'呼伦贝尔',cityId:95,province:'内蒙古'},
  {name_cn:'巴彦淖尔',cityId:null,province:'内蒙古'},
  {name_cn:'乌兰察布',cityId:null,province:'内蒙古'},
  {name_cn:'兴安盟',cityId:null,province:'内蒙古'},
  {name_cn:'锡林郭勒盟',cityId:null,province:'内蒙古'},
  {name_cn:'阿拉善盟',cityId:null,province:'内蒙古'},
  {name_cn:'沈阳',cityId:23,province:'辽宁省'},
  {name_cn:'大连',cityId:14,province:'辽宁省'},
  {name_cn:'鞍山',cityId:null,province:'辽宁省'},
  {name_cn:'抚顺',cityId:null,province:'辽宁省'},
  {name_cn:'本溪',cityId:null,province:'辽宁省'},
  {name_cn:'丹东',cityId:78,province:'辽宁省'},
  {name_cn:'锦州',cityId:null,province:'辽宁省'},
  {name_cn:'营口',cityId:null,province:'辽宁省'},
  {name_cn:'阜新',cityId:null,province:'辽宁省'},
  {name_cn:'辽阳',cityId:null,province:'辽宁省'},
  {name_cn:'盘锦',cityId:null,province:'辽宁省'},
  {name_cn:'铁岭',cityId:null,province:'辽宁省'},
  {name_cn:'朝阳',cityId:null,province:'辽宁省'},
  {name_cn:'葫芦岛',cityId:null,province:'辽宁省'},
  {name_cn:'长春',cityId:24,province:'吉林省'},
  {name_cn:'吉林',cityId:null,province:'吉林省'},
  {name_cn:'四平',cityId:null,province:'吉林省'},
  {name_cn:'辽源',cityId:null,province:'吉林省'},
  {name_cn:'通化',cityId:null,province:'吉林省'},
  {name_cn:'白山',cityId:null,province:'吉林省'},
  {name_cn:'松原',cityId:null,province:'吉林省'},
  {name_cn:'白城',cityId:null,province:'吉林省'},
  {name_cn:'延边',cityId:77,province:'吉林省'},
  {name_cn:'齐齐哈尔',cityId:null,province:'黑龙江省'},
  {name_cn:'鸡西',cityId:null,province:'黑龙江省'},
  {name_cn:'鹤岗',cityId:null,province:'黑龙江省'},
  {name_cn:'双鸭山',cityId:null,province:'黑龙江省'},
  {name_cn:'大庆',cityId:null,province:'黑龙江省'},
  {name_cn:'伊春',cityId:null,province:'黑龙江省'},
  {name_cn:'佳木斯',cityId:null,province:'黑龙江省'},
  {name_cn:'七台河',cityId:null,province:'黑龙江省'},
  {name_cn:'牡丹江',cityId:null,province:'黑龙江省'},
  {name_cn:'黑河',cityId:94,province:'黑龙江省'},
  {name_cn:'绥化',cityId:null,province:'黑龙江省'},
  {name_cn:'大兴安岭',cityId:null,province:'黑龙江省'},
  {name_cn:'南京',cityId:7,province:'江苏省'},
  {name_cn:'无锡',cityId:null,province:'江苏省'},
  {name_cn:'徐州',cityId:null,province:'江苏省'},
  {name_cn:'常州',cityId:null,province:'江苏省'},
  {name_cn:'苏州',cityId:8,province:'江苏省'},
  {name_cn:'南通',cityId:null,province:'江苏省'},
  {name_cn:'连云港',cityId:null,province:'江苏省'},
  {name_cn:'淮安',cityId:null,province:'江苏省'},
  {name_cn:'盐城',cityId:null,province:'江苏省'},
  {name_cn:'扬州',cityId:null,province:'江苏省'},
  {name_cn:'镇江',cityId:null,province:'江苏省'},
  {name_cn:'泰州',cityId:null,province:'江苏省'},
  {name_cn:'宿迁',cityId:null,province:'江苏省'},
  {name_cn:'杭州',cityId:10,province:'浙江省'},
  {name_cn:'宁波',cityId:null,province:'浙江省'},
  {name_cn:'温州',cityId:38,province:'浙江省'},
  {name_cn:'嘉兴',cityId:null,province:'浙江省'},
  {name_cn:'湖州',cityId:null,province:'浙江省'},
  {name_cn:'绍兴',cityId:null,province:'浙江省'},
  {name_cn:'金华',cityId:null,province:'浙江省'},
  {name_cn:'衢州',cityId:null,province:'浙江省'},
  {name_cn:'舟山',cityId:null,province:'浙江省'},
  {name_cn:'台州',cityId:null,province:'浙江省'},
  {name_cn:'丽水',cityId:null,province:'浙江省'},
  {name_cn:'合肥',cityId:27,province:'安徽省'},
  {name_cn:'芜湖',cityId:null,province:'安徽省'},
  {name_cn:'蚌埠',cityId:null,province:'安徽省'},
  {name_cn:'淮南',cityId:null,province:'安徽省'},
  {name_cn:'马鞍山',cityId:null,province:'安徽省'},
  {name_cn:'淮北',cityId:null,province:'安徽省'},
  {name_cn:'铜陵',cityId:null,province:'安徽省'},
  {name_cn:'安庆',cityId:null,province:'安徽省'},
  {name_cn:'黄山',cityId:65,province:'安徽省'},
  {name_cn:'滁州',cityId:null,province:'安徽省'},
  {name_cn:'阜阳',cityId:null,province:'安徽省'},
  {name_cn:'宿州',cityId:null,province:'安徽省'},
  {name_cn:'六安',cityId:null,province:'安徽省'},
  {name_cn:'亳州',cityId:null,province:'安徽省'},
  {name_cn:'池州',cityId:null,province:'安徽省'},
  {name_cn:'宣城',cityId:null,province:'安徽省'},
  {name_cn:'福州',cityId:29,province:'福建省'},
  {name_cn:'厦门',cityId:19,province:'福建省'},
  {name_cn:'莆田',cityId:null,province:'福建省'},
  {name_cn:'三明',cityId:null,province:'福建省'},
  {name_cn:'泉州',cityId:null,province:'福建省'},
  {name_cn:'漳州',cityId:null,province:'福建省'},
  {name_cn:'南平',cityId:null,province:'福建省'},
  {name_cn:'龙岩',cityId:null,province:'福建省'},
  {name_cn:'宁德',cityId:null,province:'福建省'},
  {name_cn:'南昌',cityId:28,province:'江西省'},
  {name_cn:'景德镇',cityId:87,province:'江西省'},
  {name_cn:'萍乡',cityId:null,province:'江西省'},
  {name_cn:'九江',cityId:86,province:'江西省'},
  {name_cn:'新余',cityId:null,province:'江西省'},
  {name_cn:'鹰潭',cityId:null,province:'江西省'},
  {name_cn:'赣州',cityId:null,province:'江西省'},
  {name_cn:'吉安',cityId:null,province:'江西省'},
  {name_cn:'宜春',cityId:null,province:'江西省'},
  {name_cn:'抚州',cityId:null,province:'江西省'},
  {name_cn:'上饶',cityId:88,province:'江西省'},
  {name_cn:'济南',cityId:17,province:'山东省'},
  {name_cn:'青岛',cityId:13,province:'山东省'},
  {name_cn:'淄博',cityId:null,province:'山东省'},
  {name_cn:'枣庄',cityId:null,province:'山东省'},
  {name_cn:'东营',cityId:null,province:'山东省'},
  {name_cn:'烟台',cityId:44,province:'山东省'},
  {name_cn:'潍坊',cityId:null,province:'山东省'},
  {name_cn:'济宁',cityId:null,province:'山东省'},
  {name_cn:'泰安',cityId:84,province:'山东省'},
  {name_cn:'威海',cityId:82,province:'山东省'},
  {name_cn:'日照',cityId:83,province:'山东省'},
  {name_cn:'临沂',cityId:null,province:'山东省'},
  {name_cn:'德州',cityId:null,province:'山东省'},
  {name_cn:'聊城',cityId:null,province:'山东省'},
  {name_cn:'滨州',cityId:null,province:'山东省'},
  {name_cn:'菏泽',cityId:null,province:'山东省'},
  {name_cn:'郑州',cityId:16,province:'河南省'},
  {name_cn:'开封',cityId:67,province:'河南省'},
  {name_cn:'洛阳',cityId:66,province:'河南省'},
  {name_cn:'平顶山',cityId:null,province:'河南省'},
  {name_cn:'安阳',cityId:null,province:'河南省'},
  {name_cn:'鹤壁',cityId:null,province:'河南省'},
  {name_cn:'新乡',cityId:null,province:'河南省'},
  {name_cn:'焦作',cityId:70,province:'河南省'},
  {name_cn:'濮阳',cityId:null,province:'河南省'},
  {name_cn:'许昌',cityId:null,province:'河南省'},
  {name_cn:'漯河',cityId:null,province:'河南省'},
  {name_cn:'三门峡',cityId:null,province:'河南省'},
  {name_cn:'南阳',cityId:null,province:'河南省'},
  {name_cn:'商丘',cityId:null,province:'河南省'},
  {name_cn:'信阳',cityId:null,province:'河南省'},
  {name_cn:'周口',cityId:null,province:'河南省'},
  {name_cn:'驻马店',cityId:null,province:'河南省'},
  {name_cn:'武汉',cityId:9,province:'湖北省'},
  {name_cn:'黄石',cityId:null,province:'湖北省'},
  {name_cn:'十堰',cityId:null,province:'湖北省'},
  {name_cn:'宜昌',cityId:71,province:'湖北省'},
  {name_cn:'襄阳',cityId:72,province:'湖北省'},
  {name_cn:'鄂州',cityId:null,province:'湖北省'},
  {name_cn:'荆门',cityId:null,province:'湖北省'},
  {name_cn:'孝感',cityId:null,province:'湖北省'},
  {name_cn:'荆州',cityId:null,province:'湖北省'},
  {name_cn:'黄冈',cityId:null,province:'湖北省'},
  {name_cn:'咸宁',cityId:null,province:'湖北省'},
  {name_cn:'随州',cityId:null,province:'湖北省'},
  {name_cn:'恩施',cityId:null,province:'湖北省'},
  {name_cn:'长沙',cityId:18,province:'湖南省'},
  {name_cn:'株洲',cityId:null,province:'湖南省'},
  {name_cn:'湘潭',cityId:null,province:'湖南省'},
  {name_cn:'衡阳',cityId:null,province:'湖南省'},
  {name_cn:'邵阳',cityId:null,province:'湖南省'},
  {name_cn:'岳阳',cityId:null,province:'湖南省'},
  {name_cn:'常德',cityId:null,province:'湖南省'},
  {name_cn:'张家界',cityId:73,province:'湖南省'},
  {name_cn:'益阳',cityId:null,province:'湖南省'},
  {name_cn:'郴州',cityId:null,province:'湖南省'},
  {name_cn:'永州',cityId:null,province:'湖南省'},
  {name_cn:'怀化',cityId:null,province:'湖南省'},
  {name_cn:'娄底',cityId:null,province:'湖南省'},
  {name_cn:'湘西',cityId:null,province:'湖南省'},
  {name_cn:'广州',cityId:3,province:'广东省'},
  {name_cn:'深圳',cityId:4,province:'广东省'},
  {name_cn:'珠海',cityId:41,province:'广东省'},
  {name_cn:'汕头',cityId:null,province:'广东省'},
  {name_cn:'佛山',cityId:45,province:'广东省'},
  {name_cn:'韶关',cityId:null,province:'广东省'},
  {name_cn:'湛江',cityId:null,province:'广东省'},
  {name_cn:'肇庆',cityId:null,province:'广东省'},
  {name_cn:'江门',cityId:null,province:'广东省'},
  {name_cn:'茂名',cityId:null,province:'广东省'},
  {name_cn:'惠州',cityId:null,province:'广东省'},
  {name_cn:'梅州',cityId:null,province:'广东省'},
  {name_cn:'汕尾',cityId:null,province:'广东省'},
  {name_cn:'河源',cityId:null,province:'广东省'},
  {name_cn:'阳江',cityId:null,province:'广东省'},
  {name_cn:'清远',cityId:null,province:'广东省'},
  {name_cn:'东莞',cityId:46,province:'广东省'},
  {name_cn:'中山',cityId:null,province:'广东省'},
  {name_cn:'潮州',cityId:null,province:'广东省'},
  {name_cn:'揭阳',cityId:null,province:'广东省'},
  {name_cn:'云浮',cityId:null,province:'广东省'},
  {name_cn:'南宁',cityId:30,province:'广西'},
  {name_cn:'柳州',cityId:null,province:'广西'},
  {name_cn:'桂林',cityId:19,province:'广西'},
  {name_cn:'梧州',cityId:null,province:'广西'},
  {name_cn:'北海',cityId:null,province:'广西'},
  {name_cn:'防城港',cityId:null,province:'广西'},
  {name_cn:'钦州',cityId:null,province:'广西'},
  {name_cn:'贵港',cityId:null,province:'广西'},
  {name_cn:'玉林',cityId:null,province:'广西'},
  {name_cn:'百色',cityId:null,province:'广西'},
  {name_cn:'贺州',cityId:null,province:'广西'},
  {name_cn:'河池',cityId:null,province:'广西'},
  {name_cn:'来宾',cityId:null,province:'广西'},
  {name_cn:'崇左',cityId:null,province:'广西'},
  {name_cn:'海口',cityId:null,province:'海南省'},
  {name_cn:'三亚',cityId:13,province:'海南省'},
  {name_cn:'三沙',cityId:null,province:'海南省'},
  {name_cn:'儋州',cityId:null,province:'海南省'},
  {name_cn:'文昌',cityId:null,province:'海南省'},
  {name_cn:'琼海',cityId:null,province:'海南省'},
  {name_cn:'万宁',cityId:null,province:'海南省'},
  {name_cn:'成都',cityId:12,province:'四川省'},
  {name_cn:'自贡',cityId:null,province:'四川省'},
  {name_cn:'攀枝花',cityId:null,province:'四川省'},
  {name_cn:'泸州',cityId:null,province:'四川省'},
  {name_cn:'德阳',cityId:null,province:'四川省'},
  {name_cn:'绵阳',cityId:null,province:'四川省'},
  {name_cn:'广元',cityId:null,province:'四川省'},
  {name_cn:'遂宁',cityId:null,province:'四川省'},
  {name_cn:'内江',cityId:null,province:'四川省'},
  {name_cn:'乐山',cityId:null,province:'四川省'},
  {name_cn:'南充',cityId:null,province:'四川省'},
  {name_cn:'眉山',cityId:null,province:'四川省'},
  {name_cn:'宜宾',cityId:null,province:'四川省'},
  {name_cn:'广安',cityId:null,province:'四川省'},
  {name_cn:'达州',cityId:null,province:'四川省'},
  {name_cn:'雅安',cityId:null,province:'四川省'},
  {name_cn:'巴中',cityId:null,province:'四川省'},
  {name_cn:'资阳',cityId:null,province:'四川省'},
  {name_cn:'阿坝',cityId:null,province:'四川省'},
  {name_cn:'甘孜',cityId:null,province:'四川省'},
  {name_cn:'凉山',cityId:null,province:'四川省'},
  {name_cn:'贵阳',cityId:31,province:'贵州省'},
  {name_cn:'六盘水',cityId:null,province:'贵州省'},
  {name_cn:'遵义',cityId:89,province:'贵州省'},
  {name_cn:'安顺',cityId:null,province:'贵州省'},
  {name_cn:'毕节',cityId:null,province:'贵州省'},
  {name_cn:'铜仁',cityId:null,province:'贵州省'},
  {name_cn:'黔西南',cityId:null,province:'贵州省'},
  {name_cn:'黔东南',cityId:null,province:'贵州省'},
  {name_cn:'黔南',cityId:null,province:'贵州省'},
  {name_cn:'昆明',cityId:15,province:'云南省'},
  {name_cn:'曲靖',cityId:null,province:'云南省'},
  {name_cn:'玉溪',cityId:null,province:'云南省'},
  {name_cn:'保山',cityId:null,province:'云南省'},
  {name_cn:'昭通',cityId:null,province:'云南省'},
  {name_cn:'丽江',cityId:20,province:'云南省'},
  {name_cn:'普洱',cityId:null,province:'云南省'},
  {name_cn:'临沧',cityId:null,province:'云南省'},
  {name_cn:'大理',cityId:21,province:'云南省'},
  {name_cn:'楚雄',cityId:null,province:'云南省'},
  {name_cn:'红河',cityId:null,province:'云南省'},
  {name_cn:'文山',cityId:null,province:'云南省'},
  {name_cn:'西双版纳',cityId:76,province:'云南省'},
  {name_cn:'迪庆',cityId:null,province:'云南省'},
  {name_cn:'怒江',cityId:null,province:'云南省'},
  {name_cn:'德宏',cityId:null,province:'云南省'},
  {name_cn:'拉萨',cityId:37,province:'西藏'},
  {name_cn:'日喀则',cityId:null,province:'西藏'},
  {name_cn:'昌都',cityId:null,province:'西藏'},
  {name_cn:'林芝',cityId:null,province:'西藏'},
  {name_cn:'山南',cityId:null,province:'西藏'},
  {name_cn:'那曲',cityId:null,province:'西藏'},
  {name_cn:'阿里',cityId:null,province:'西藏'},
  {name_cn:'兰州',cityId:32,province:'甘肃省'},
  {name_cn:'嘉峪关',cityId:null,province:'甘肃省'},
  {name_cn:'金昌',cityId:null,province:'甘肃省'},
  {name_cn:'白银',cityId:null,province:'甘肃省'},
  {name_cn:'天水',cityId:null,province:'甘肃省'},
  {name_cn:'武威',cityId:null,province:'甘肃省'},
  {name_cn:'张掖',cityId:null,province:'甘肃省'},
  {name_cn:'平凉',cityId:null,province:'甘肃省'},
  {name_cn:'酒泉',cityId:null,province:'甘肃省'},
  {name_cn:'庆阳',cityId:null,province:'甘肃省'},
  {name_cn:'定西',cityId:null,province:'甘肃省'},
  {name_cn:'陇南',cityId:null,province:'甘肃省'},
  {name_cn:'临夏',cityId:null,province:'甘肃省'},
  {name_cn:'甘南',cityId:null,province:'甘肃省'},
  {name_cn:'西宁',cityId:34,province:'青海省'},
  {name_cn:'海东',cityId:null,province:'青海省'},
  {name_cn:'海北',cityId:null,province:'青海省'},
  {name_cn:'黄南',cityId:null,province:'青海省'},
  {name_cn:'海南',cityId:null,province:'青海省'},
  {name_cn:'果洛',cityId:null,province:'青海省'},
  {name_cn:'玉树',cityId:null,province:'青海省'},
  {name_cn:'海西',cityId:null,province:'青海省'},
  {name_cn:'银川',cityId:33,province:'宁夏'},
  {name_cn:'石嘴山',cityId:null,province:'宁夏'},
  {name_cn:'吴忠',cityId:null,province:'宁夏'},
  {name_cn:'固原',cityId:null,province:'宁夏'},
  {name_cn:'中卫',cityId:null,province:'宁夏'},
  {name_cn:'乌鲁木齐',cityId:36,province:'新疆'},
  {name_cn:'克拉玛依',cityId:105,province:'新疆'},
  {name_cn:'吐鲁番',cityId:103,province:'新疆'},
  {name_cn:'哈密',cityId:112,province:'新疆'},
  {name_cn:'昌吉',cityId:111,province:'新疆'},
  {name_cn:'博尔塔拉',cityId:null,province:'新疆'},
  {name_cn:'巴音郭楞',cityId:null,province:'新疆'},
  {name_cn:'阿克苏',cityId:106,province:'新疆'},
  {name_cn:'克孜勒苏',cityId:null,province:'新疆'},
  {name_cn:'喀什',cityId:90,province:'新疆'},
  {name_cn:'和田',cityId:110,province:'新疆'},
  {name_cn:'伊犁',cityId:null,province:'新疆'},
  {name_cn:'塔城',cityId:109,province:'新疆'},
  {name_cn:'阿勒泰',cityId:92,province:'新疆'},
];

// 已采集城市（跳过）
const SKIP_CITIES = ['北京','上海','成都','杭州','厦门','桂林','丽江','大理','西安','三亚'];

function loadCheckpoint() {
  if (fs.existsSync(CHECKPOINT_FILE)) {
    return JSON.parse(fs.readFileSync(CHECKPOINT_FILE, 'utf-8'));
  }
  return { completed: [], results: [], successCount: 0, failCount: 0 };
}

function saveCheckpoint(cp) {
  fs.writeFileSync(CHECKPOINT_FILE, JSON.stringify(cp, null, 2));
}

function saveResults(results) {
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(results, null, 2));
}

async function extractPrices() {
  const result = await browser.evaluate(() => {
    const found = new Set();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    let node;
    while (node = walker.nextNode()) {
      const text = node.textContent;
      const matches = text.match(/¥\s*([\d,]+)/g);
      if (matches) {
        matches.forEach(m => {
          const num = parseInt(m.replace(/[¥,\s]/g, ''));
          if (num > 50 && num < 20000) found.add(num);
        });
      }
    }
    return [...found].sort((a, b) => a - b);
  });
  return result;
}

async function navigateAndWait(url, waitMs = 8000) {
  await browser.navigate({ url });
  await new Promise(r => setTimeout(r, waitMs));
}

async function sleep(ms) {
  await new Promise(r => setTimeout(r, ms));
}

// 主循环
const checkpoint = loadCheckpoint();
const completedSet = new Set(checkpoint.completed);
const results = checkpoint.results || [];

const citiesToCrawl = ALL_CITIES.filter(c => {
  if (SKIP_CITIES.includes(c.name_cn)) return false;
  if (completedSet.has(c.name_cn)) return false;
  return true;
});

console.log(`待采集城市：${citiesToCrawl.length} 个`);
console.log(`已采集：${checkpoint.completed.length} 个（含跳过）`);
console.log(`已有数据：10 携程 + 40 Booking = 50 个`);
console.log('');

// 哈尔滨已采集
const harbinData = {
  name_cn: '哈尔滨',
  cityId: 5,
  province: '黑龙江省',
  normalPrice: { min: 100, avg: 275, max: 1343, count: 31 },
  holidayPrice: { min: 100, avg: 327, max: 1104, count: 27 },
  premiumRate: 18.9,
  coldScore: 81.1,
};

if (!completedSet.has('哈尔滨')) {
  results.push(harbinData);
  completedSet.add('哈尔滨');
}

let successCount = results.length;
let failCount = 0;

for (let i = 0; i < citiesToCrawl.length; i++) {
  const city = citiesToCrawl[i];
  if (completedSet.has(city.name_cn)) continue;
  
  console.log(`\n[${successCount + 1}/~${citiesToCrawl.length}] ${city.name_cn} (${city.province})`);
  console.log('-'.repeat(60));
  
  // 构造 URL
  let url;
  if (city.cityId) {
    url = `https://hotels.ctrip.com/hotels/list?city=${city.cityId}&checkin=${NORMAL_CHECKIN}&checkout=${NORMAL_CHECKOUT}&v2_mod=83&v2_version=E`;
  } else {
    url = `https://hotels.ctrip.com/hotels/list?keyword=${encodeURIComponent(city.name_cn)}&checkin=${NORMAL_CHECKIN}&checkout=${NORMAL_CHECKOUT}&v2_mod=83&v2_version=E`;
  }
  
  try {
    // 非节假日
    console.log(`  📅 非节假日 (${NORMAL_CHECKIN})`);
    await navigateAndWait(url, 8000);
    let normalPrices = await extractPrices();
    
    let normalData = null;
    if (normalPrices.length > 3) {
      const top20 = normalPrices.slice(0, 20);
      const avg = Math.round(top20.reduce((a, b) => a + b, 0) / top20.length);
      normalData = { min: normalPrices[0], avg, max: normalPrices[normalPrices.length - 1], count: normalPrices.length };
      console.log(`  💰 均价¥${normalData.avg} (${normalData.count}个价格)`);
    } else {
      console.log(`  ⚠️ 非节假日价格不足，等待更久...`);
      await sleep(5000);
      normalPrices = await extractPrices();
      if (normalPrices.length > 3) {
        const top20 = normalPrices.slice(0, 20);
        const avg = Math.round(top20.reduce((a, b) => a + b, 0) / top20.length);
        normalData = { min: normalPrices[0], avg, max: normalPrices[normalPrices.length - 1], count: normalPrices.length };
        console.log(`  💰 均价¥${normalData.avg} (${normalData.count}个价格)`);
      } else {
        console.log(`  ❌ 非节假日仍无足够价格`);
      }
    }
    
    if (!normalData) {
      failCount++;
      completedSet.add(city.name_cn);
      const cp = { completed: [...completedSet], results, successCount, failCount };
      saveCheckpoint(cp);
      continue;
    }
    
    // 模拟人工停留
    await sleep(3000 + Math.random() * 2000);
    
    // 节假日
    const holidayUrl = url.replace(`checkin=${NORMAL_CHECKIN}`, `checkin=${HOLIDAY_CHECKIN}`).replace(`checkout=${NORMAL_CHECKOUT}`, `checkout=${HOLIDAY_CHECKOUT}`);
    console.log(`  📅 节假日 (${HOLIDAY_CHECKIN})`);
    await navigateAndWait(holidayUrl, 8000);
    const holidayPrices = await extractPrices();
    
    let holidayData = null;
    let premiumRate = 0;
    let coldScore = 100;
    
    if (holidayPrices.length > 3) {
      const top20 = holidayPrices.slice(0, 20);
      const avg = Math.round(top20.reduce((a, b) => a + b, 0) / top20.length);
      holidayData = { min: holidayPrices[0], avg, max: holidayPrices[holidayPrices.length - 1], count: holidayPrices.length };
      console.log(`  💰 均价¥${holidayData.avg} (${holidayData.count}个价格)`);
      
      premiumRate = parseFloat((((holidayData.avg - normalData.avg) / normalData.avg) * 100).toFixed(1));
      coldScore = parseFloat(Math.max(0, Math.min(100, 100 - premiumRate)).toFixed(1));
    } else {
      console.log(`  ⚠️ 节假日价格不足`);
    }
    
    console.log(`  📊 溢价率：${premiumRate}%, Cold Score: ${coldScore}`);
    
    results.push({
      name_cn: city.name_cn,
      cityId: city.cityId,
      province: city.province,
      normalPrice: normalData,
      holidayPrice: holidayData,
      premiumRate,
      coldScore,
    });
    
    successCount++;
    completedSet.add(city.name_cn);
    
    // 每 5 个城市保存
    if (successCount % 5 === 0) {
      const cp = { completed: [...completedSet], results, successCount, failCount };
      saveCheckpoint(cp);
      saveResults(results);
      console.log(`\n📦 已保存进度（${successCount} 成功，${failCount} 失败）`);
    }
    
  } catch (e) {
    console.log(`  ❌ 错误: ${e.message}`);
    failCount++;
    completedSet.add(city.name_cn);
  }
  
  // 保存检查点
  const cp = { completed: [...completedSet], results, successCount, failCount };
  saveCheckpoint(cp);
  
  // 间隔 30-45 秒
  if (i < citiesToCrawl.length - 1) {
    const waitTime = 30000 + Math.random() * 15000;
    console.log(`\n⏳ 等待 ${Math.round(waitTime / 1000)}秒...`);
    await sleep(waitTime);
  }
}

console.log('\n' + '='.repeat(70));
console.log('🎉 采集完成！');
console.log(`成功：${successCount}，失败：${failCount}`);
saveResults(results);
