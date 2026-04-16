# 冷门旅行 - 酒店价格爬虫

用真实酒店价格数据判断旅行地热门/冷门程度。

## 核心逻辑

1. **爬取数据**：每个城市 Top 20 酒店价格
2. **对比基准**：非节假日均价 vs 节假日均价
3. **判断热度**：
   - 涨幅 > 50% → 热门 (5)
   - 涨幅 20-50% → 较热 (4)
   - 涨幅 0-20% → 中等 (3)
   - 跌幅 0-20% → 冷门 (2)
   - 跌幅 > 20% → 超冷门 (1)

## 快速开始

### 1. 安装依赖

```bash
cd crawler
npm install
```

### 2. 安装浏览器（首次运行需要）

```bash
npm run install-browsers
# 或手动安装
npx playwright install chromium
```

### 3. 爬取数据

```bash
npm run crawl
```

输出：`hotel-prices.json`

### 4. 更新前端数据

```bash
npm run update
```

这会更新 `frontend/src/data/cityData.ts` 中的 `reason` 字段。

### 5. 一键执行（爬取 + 更新）

```bash
npm run full
```

## 输出文件

| 文件 | 说明 |
|------|------|
| `hotel-prices.json` | 原始爬取数据（城市、均价、涨幅等） |
| `report.json` | 数据分析报告 |
| `frontend/src/data/cityData.ts` | 更新后的前端数据 |

## 数据源

默认使用 **美团酒店**（价格公开，无需登录）。

如果美团反爬严格，可以修改 `crawl.mjs` 中的 `source` 配置切换到其他源。

## 配置说明

编辑 `cities.js` 修改：

```js
// 测试日期
export const dateConfig = {
  baseline: { checkIn: '2026-05-12', checkOut: '2026-05-13' }, // 非节假日
  holiday: { checkIn: '2026-05-01', checkOut: '2026-05-02' }   // 节假日
};

// 爬取配置
const CONFIG = {
  topHotels: 20,      // 每城市爬取酒店数量
  delayMs: 2000,      // 请求间隔（避免被封）
  timeoutMs: 30000,   // 超时时间
};
```

## 注意事项

1. **反爬措施**：设置了 2 秒延迟，不要随意调快
2. **数据时效**：酒店价格实时波动，建议定期更新（如每周）
3. **失败处理**：如果某个城市爬取失败，会跳过并继续下一个
4. **手动验证**：首次运行后，建议抽查几个城市验证数据准确性

## 故障排查

### 问题：所有城市都爬取失败

可能是美团反爬升级。解决方案：
1. 增加延迟：修改 `delayMs` 为 3000-5000
2. 切换数据源：修改 `crawl.mjs` 使用其他酒店平台
3. 使用代理：添加代理配置

### 问题：部分城市价格为 0

该城市酒店数据不足。可以：
1. 手动补充数据
2. 使用附近大城市价格作为参考
3. 标记为"数据不足"

### 问题：浏览器无法启动

确保已安装 Playwright 浏览器：
```bash
npx playwright install chromium
```

## 扩展功能

### 添加新城市

编辑 `cities.js`，在对应热度等级下添加：

```js
{ id: '51', name: '新城市', province: '省份', searchKeyword: '搜索关键词' },
```

### 定时更新

可以设置 cron 任务定期更新数据：

```bash
# 每周日凌晨 2 点更新
0 2 * * 0 cd /path/to/crawler && npm run full
```

## 数据示例

`hotel-prices.json` 输出格式：

```json
[
  {
    "id": "1",
    "name": "阿里",
    "province": "西藏",
    "baselineAvg": 380,
    "holidayAvg": 520,
    "priceIncrease": 36.84,
    "heatLevel": 4,
    "sampleSize": 38,
    "timestamp": "2026-04-11T09:30:00.000Z"
  }
]
```

## 技术栈

- **Playwright** - 浏览器自动化
- **Node.js (ESM)** - 运行环境
- **美团酒店** - 数据源
