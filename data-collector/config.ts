// ============================================================
// Cold Travel 数据采集配置
// ============================================================
// 所有 API Key 从环境变量读取，不硬编码
// ============================================================

export interface CollectorConfig {
  // API Keys (从环境变量读取)
  geonamesUsername: string;
  unsplashAccessKey: string;

  // 采集参数
  batchSize: number;           // 每批采集城市数量
  delayBetweenRequests: number; // 请求间隔 (毫秒)，避免触发限流
  maxRetries: number;          // 最大重试次数
  retryDelay: number;          // 重试延迟 (毫秒)

  // 输出
  outputFormat: 'sql' | 'json'; // 输出格式
  outputFile: string;          // 输出文件路径

  // Wikipedia
  wikipediaLang: string;       // 首选语言 (zh/en)
  wikipediaFallbackLang: string; // 回退语言
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `环境变量 ${name} 未设置。请在 .env 文件中配置或设置环境变量。`
    );
  }
  return value;
}

export const config: CollectorConfig = {
  // API Keys
  geonamesUsername: process.env.GEONAMES_USERNAME || '', // 已不使用，保留兼容
  unsplashAccessKey: process.env.UNSPLASH_ACCESS_KEY || requireEnv('UNSPLASH_ACCESS_KEY'),

  // 采集参数
  batchSize: 5,
  delayBetweenRequests: 1200,
  maxRetries: 3,
  retryDelay: 2000,

  // 输出
  outputFormat: (process.env.OUTPUT_FORMAT as 'sql' | 'json') || 'sql',
  outputFile: process.env.OUTPUT_FILE || 'output.sql',

  // Wikipedia
  wikipediaLang: process.env.WIKIPEDIA_LANG || 'zh',
  wikipediaFallbackLang: 'en',
};

// ============================================================
// 国家预算等级映射 (基于人均 GDP 和旅行消费水平)
// ============================================================
export const countryBudgetLevel: Record<string, 'low' | 'medium' | 'high'> = {
  // 低预算 (东南亚、南亚、非洲部分国家)
  '老挝': 'low',
  '越南': 'low',
  '柬埔寨': 'low',
  '缅甸': 'low',
  '印度尼西亚': 'low',
  '菲律宾': 'low',
  '尼泊尔': 'low',
  '印度': 'low',
  '埃及': 'low',
  '摩洛哥': 'low',
  '坦桑尼亚': 'low',
  '玻利维亚': 'low',
  '秘鲁': 'low',
  '斐济': 'low',

  // 中预算 (东欧、南美部分、中东)
  '泰国': 'medium',
  '马来西亚': 'medium',
  '哥伦比亚': 'medium',
  '南非': 'medium',
  '土耳其': 'medium',
  '格鲁吉亚': 'medium',
  '塞尔维亚': 'medium',

  // 高预算 (西欧、北欧、大洋洲、日本等)
  '法国': 'high',
  '奥地利': 'high',
  '意大利': 'high',
  '葡萄牙': 'high',
  '德国': 'high',
  '挪威': 'high',
  '新西兰': 'high',
  '阿根廷': 'medium',
  '法属波利尼西亚': 'high',
  '日本': 'high',
  '冰岛': 'high',
  '瑞士': 'high',
  '西班牙': 'medium',
  '希腊': 'medium',
};

// ============================================================
// 国家安全等级映射 (基于旅行安全指数)
// ============================================================
export const countrySafetyLevel: Record<string, 'safe' | 'moderate' | 'caution'> = {
  '老挝': 'safe',
  '越南': 'safe',
  '柬埔寨': 'moderate',
  '缅甸': 'caution',
  '印度尼西亚': 'moderate',
  '菲律宾': 'moderate',
  '尼泊尔': 'moderate',
  '印度': 'caution',
  '埃及': 'moderate',
  '摩洛哥': 'safe',
  '坦桑尼亚': 'moderate',
  '玻利维亚': 'moderate',
  '秘鲁': 'moderate',
  '斐济': 'safe',
  '泰国': 'safe',
  '马来西亚': 'safe',
  '哥伦比亚': 'moderate',
  '南非': 'caution',
  '法国': 'safe',
  '奥地利': 'safe',
  '意大利': 'safe',
  '葡萄牙': 'safe',
  '德国': 'safe',
  '挪威': 'safe',
  '新西兰': 'safe',
  '阿根廷': 'safe',
  '法属波利尼西亚': 'safe',
  '日本': 'safe',
  '冰岛': 'safe',
  '瑞士': 'safe',
  '西班牙': 'safe',
  '希腊': 'safe',
};

// ============================================================
// 国家签证信息 (中国护照)
// ============================================================
export const countryVisaInfo: Record<string, { type: string; difficulty: string; notes: string }> = {
  '老挝': { type: '落地签/电子签', difficulty: '容易', notes: '可办理落地签，费用约20-30美元' },
  '越南': { type: '电子签/落地批文', difficulty: '容易', notes: '电子签约25美元，3个工作日' },
  '泰国': { type: '免签', difficulty: '免签', notes: '中国护照免签，最长30天' },
  '柬埔寨': { type: '落地签/电子签', difficulty: '容易', notes: '落地签30美元，电子签36美元' },
  '缅甸': { type: '电子签', difficulty: '中等', notes: '需提前申请电子签，约50美元' },
  '印度尼西亚': { type: '免签/落地签', difficulty: '容易', notes: '部分口岸免签，落地签35美元' },
  '菲律宾': { type: '免签', difficulty: '免签', notes: '中国护照免签，最长7天（需返程机票）' },
  '尼泊尔': { type: '落地签', difficulty: '容易', notes: '落地签免费（15天），15-50美元（30-90天）' },
  '马来西亚': { type: '电子签/免签', difficulty: '容易', notes: 'eNTRI电子登记免签或eVISA电子签' },
  '摩洛哥': { type: '免签', difficulty: '免签', notes: '中国护照免签，最长90天' },
  '埃及': { type: '落地签', difficulty: '容易', notes: '落地签25美元，需准备现金和酒店订单' },
  '土耳其': { type: '电子签', difficulty: '容易', notes: '电子签约60美元，即时出签' },
  '格鲁吉亚': { type: '免签', difficulty: '免签', notes: '中国护照免签，最长30天' },
  '塞尔维亚': { type: '免签', difficulty: '免签', notes: '中国护照免签，最长30天' },
  '法国': { type: '申根签证', difficulty: '中等', notes: '需申请申根签证，约80欧元，提前15天申请' },
  '奥地利': { type: '申根签证', difficulty: '中等', notes: '需申请申根签证，约80欧元' },
  '意大利': { type: '申根签证', difficulty: '中等', notes: '需申请申根签证，约80欧元' },
  '葡萄牙': { type: '申根签证', difficulty: '中等', notes: '需申请申根签证，约80欧元' },
  '德国': { type: '申根签证', difficulty: '中等', notes: '需申请申根签证，约80欧元' },
  '挪威': { type: '申根签证', difficulty: '中等', notes: '需申请申根签证，约80欧元' },
  '新西兰': { type: '电子签', difficulty: '中等', notes: '需申请电子签证，约165新西兰元' },
  '日本': { type: '签证', difficulty: '中等', notes: '需申请单次/多次旅游签证' },
  '冰岛': { type: '申根签证', difficulty: '中等', notes: '需申请申根签证，约80欧元' },
  '瑞士': { type: '申根签证', difficulty: '中等', notes: '需申请申根签证，约80欧元' },
  '西班牙': { type: '申根签证', difficulty: '中等', notes: '需申请申根签证，约80欧元' },
  '希腊': { type: '申根签证', difficulty: '中等', notes: '需申请申根签证，约80欧元' },
  '秘鲁': { type: '免签', difficulty: '免签', notes: '持有效美/加/英/申根签证可免签入境，最长180天' },
  '哥伦比亚': { type: '免签', difficulty: '免签', notes: '持有效美/申根签证可免签入境，最长90天' },
  '玻利维亚': { type: '落地签', difficulty: '中等', notes: '落地签约30-50美元，需黄热病疫苗证明' },
  '阿根廷': { type: '电子签', difficulty: '中等', notes: '持有效美签可申请AVE电子授权，约50美元' },
  '坦桑尼亚': { type: '电子签/落地签', difficulty: '容易', notes: '电子签50美元或落地签50美元' },
  '南非': { type: '签证', difficulty: '中等', notes: '需申请旅游签证，材料较多' },
  '法属波利尼西亚': { type: '申根签证', difficulty: '中等', notes: '需法国海外领地签证或有效申根签' },
  '斐济': { type: '免签', difficulty: '免签', notes: '中国护照免签，最长120天' },
};
