# Cold Travel 数据采集器

从多个免费 API 采集真实城市数据，生成符合数据库 schema 的 SQL INSERT 语句或 JSON 文件。

## 📁 文件结构

```
data-collector/
├── README.md           # 本文件
├── config.ts           # 配置文件（API Key、采集参数）
├── types.ts            # TypeScript 类型定义
├── collect.ts          # 主采集脚本
├── seed-cities.json    # 种子城市列表（40 个冷门旅行城市）
├── .env.example        # 环境变量示例
├── package.json        # 项目依赖
└── tsconfig.json       # TypeScript 配置
```

## 🚀 快速开始

### 1. 安装依赖

```bash
cd E:\project\cold-travel\data-collector

# 初始化 npm 项目（如果还没有）
npm init -y

# 安装依赖
npm install typescript ts-node @types/node
```

### 2. 获取 API Key

#### GeoNames（地理信息、坐标）
1. 访问 [http://www.geonames.org/login](http://www.geonames.org/login)
2. 免费注册账号
3. 登录后在 [http://www.geonames.org/manageaccount](http://www.geonames.org/manageaccount) 查看用户名
4. 免费额度：1000 次/小时

#### Unsplash（高质量图片）
1. 访问 [https://unsplash.com/developers](https://unsplash.com/developers)
2. 注册账号并创建新应用
3. 获取 **Access Key**
4. 免费额度：50 次/小时

### 3. 配置环境变量

创建 `.env` 文件（参考 `.env.example`）：

```bash
# GeoNames 用户名（不是邮箱，是登录用户名）
GEONAMES_USERNAME=your_username

# Unsplash Access Key
UNSPLASH_ACCESS_KEY=your_access_key

# 可选配置
OUTPUT_FORMAT=sql          # sql 或 json
OUTPUT_FILE=output.sql     # 输出文件名
WIKIPEDIA_LANG=zh          # Wikipedia 首选语言
```

### 4. 运行采集脚本

```bash
# 使用 ts-node 直接运行
npx ts-node collect.ts

# 或者先编译再运行
npx tsc
node collect.js
```

### 5. 查看结果

采集完成后会生成：
- `output.sql` 或 `output.json` - 采集到的城市数据
- `failed-cities.json` - 采集失败的城市列表（如有）

## 📊 输出格式

### SQL 格式（默认）

```sql
-- Cold Travel 城市数据
-- 采集时间：2026-04-12T04:30:00.000Z
-- 城市数量：35
-- ============================================================

INSERT INTO cities (
  id, name, name_en, country, province,
  latitude, longitude, description, tags, reason,
  best_time, budget_level, safety_level, visa_info,
  cover_image, gallery, view_count, favorite_count, is_featured,
  created_at, updated_at
) VALUES (
  '550e8400-e29b-41d4-a716-446655440000',
  '琅勃拉邦',
  'Luang Prabang',
  '老挝',
  '琅勃拉邦省',
  19.8856,
  102.1354,
  '琅勃拉邦是老挝北部的一座古城...',
  '["小众","东南亚","历史"]',
  '{"summary":"...","highlights":["..."]}',
  '{"months":[11,12,1,2],"reason":"..."}',
  'low',
  'safe',
  '{"type":"落地签/电子签","difficulty":"容易","notes":"..."}',
  'https://images.unsplash.com/...',
  '["https://...", "https://..."]',
  0,
  0,
  0,
  1712900000000,
  1712900000000
);
```

### JSON 格式

设置 `OUTPUT_FORMAT=json` 后生成 JSON 数组。

## ⚙️ 配置选项

### 环境变量

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `GEONAMES_USERNAME` | GeoNames 用户名 | 必填 |
| `UNSPLASH_ACCESS_KEY` | Unsplash Access Key | 必填 |
| `OUTPUT_FORMAT` | 输出格式（sql/json） | `sql` |
| `OUTPUT_FILE` | 输出文件名 | `output.sql` |
| `WIKIPEDIA_LANG` | Wikipedia 首选语言 | `zh` |

### 代码配置（config.ts）

```typescript
export const config: CollectorConfig = {
  batchSize: 5,              // 每批采集城市数量
  delayBetweenRequests: 1200, // 请求间隔 (毫秒)
  maxRetries: 3,             // 最大重试次数
  retryDelay: 2000,          // 重试延迟 (毫秒)
  // ...
};
```

## 🌍 种子城市列表

已包含 40 个冷门旅行城市，涵盖：

- **东南亚**：琅勃拉邦、会安、清迈、蒲甘、暹粒等
- **欧洲**：科尔马、哈尔施塔特、五渔村、辛特拉、安纳西等
- **非洲**：舍夫沙万、索维拉、桑给巴尔、卢克索等
- **南美**：库斯科、卡塔赫纳、乌尤尼、乌斯怀亚等
- **大洋洲**：皇后镇、大溪地、斐济等
- **其他**：朗伊尔城（北极）、开普敦、第比利斯等

可自行编辑 `seed-cities.json` 添加更多城市。

## 🔧 故障排除

### GeoNames API 限流
- 错误信息：`BLOCKED` 或 `503 Service Unavailable`
- 解决：降低 `batchSize` 或增加 `delayBetweenRequests`

### Unsplash API 限流
- 错误信息：`429 Too Many Requests`
- 解决：等待一小时或减少图片采集数量

### Wikipedia API 失败
- 某些城市可能没有对应语言的词条
- 解决：脚本会自动回退到英文 Wikipedia

### 采集结果为空
- 检查 API Key 是否正确
- 检查网络连接
- 查看控制台错误信息

## 📝 注意事项

1. **API Key 安全**：不要将 `.env` 文件提交到 Git
2. **限流保护**：脚本已内置延迟和重试机制，不要随意调快
3. **数据质量**：采集后建议人工审核，特别是：
   - 签证信息（政策可能变化）
   - 预算/安全等级（基于国家估算）
   - 图片（确保符合使用场景）
4. **增量采集**：如需添加新城市，编辑 `seed-cities.json` 后重新运行

## 🛠️ 开发

### 添加新的 API 源

在 `collect.ts` 中添加新的 fetch 函数：

```typescript
async function fetchNewAPI(keyword: string): Promise<any> {
  const url = `https://api.example.com/search?q=${keyword}`;
  const response = await fetch(url);
  const data = await response.json();
  return data;
}
```

### 自定义数据处理

修改 `generateTags()`、`generateReason()`、`getBestTime()` 等函数来调整数据生成逻辑。

## 📄 许可证

本脚本仅供学习和研究使用。采集的数据请遵守各 API 的服务条款和版权要求。

- GeoNames: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- Unsplash: [Unsplash License](https://unsplash.com/license)
- Wikipedia: [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)

## 🤝 贡献

欢迎提交 Issue 和 Pull Request 来改进数据采集器！

---

**项目**：[Cold Travel](https://travel.3tree.top)  
**作者**：大山老师团队  
**日期**：2026-04-12
