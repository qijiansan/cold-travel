# 中国 341 个城市数据导入任务

## 背景
- 项目：travel.3tree.top（冷门旅行决策平台）
- 数据源文件：`E:\project\cold-travel\data-collector\china_all_cities.json`（341 个城市）
- 当前数据库：仅 27 个中国城市，需要补充到 341 个
- 目标数据库：Cloudflare D1（SQLite）

## 数据源格式

`china_all_cities.json` 包含 341 个城市，格式如下：
```json
[
  {
    "name": "北京",
    "name_en": "Beijing", 
    "province": "北京市",
    "latitude": 39.9042,
    "longitude": 116.4074,
    ...
  }
]
```

## 数据库表结构（cities 表）

```sql
CREATE TABLE cities (
    id TEXT PRIMARY KEY,
    name_cn TEXT NOT NULL,
    name_en TEXT NOT NULL,
    country TEXT NOT NULL,
    province TEXT,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,
    timezone TEXT,
    description TEXT,
    best_season TEXT,           -- JSON: {"months":[],"reason":""}
    tags TEXT,                  -- JSON array: ["历史","文化"]
    image_url TEXT,
    image_gallery TEXT,         -- JSON array of URLs
    heat_score INTEGER DEFAULT 0,
    view_count INTEGER DEFAULT 0,
    favorite_count INTEGER DEFAULT 0,
    is_featured INTEGER DEFAULT 0,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    avg_flight_price INTEGER,
    avg_hotel_price INTEGER,
    cold_score INTEGER
);
```

## 任务要求

### 1. 数据转换
将 `china_all_cities.json` 转换为 SQL INSERT 语句，字段映射：
- `name` → `name_cn`
- `name_en` → `name_en`
- `province` → `province`
- `country` 固定为 `"中国"`
- `latitude` → `latitude`
- `longitude` → `longitude`
- `id` 格式：`city_cn_{城市名拼音或缩写}_{序号}`，如 `city_cn_beijing_001`
- `description`：需要为每个城市生成 50-150 字的冷门旅行描述（突出特色）
- `tags`：JSON 数组，如 `["历史","文化","美食"]`
- `best_season`：JSON 格式 `{"months":[3,4,5,9,10],"reason":"春秋最佳"}`
- `image_url`：`/images/cities/{城市名拼音}.jpg`（占位符）
- `image_gallery`：JSON 数组，3-4 张占位图片
- `heat_score`：0-100（知名城市低分如 20-40，冷门城市高分如 60-80）
- `is_featured`：特色城市设为 1，其他为 0
- `created_at` / `updated_at`：`strftime('%s', 'now') * 1000`
- `avg_flight_price` / `avg_hotel_price` / `cold_score`：可设为 NULL 或估算值

### 2. 去重检查
- 数据库中已有 27 个中国城市，需要排除已存在的（通过 name_cn 匹配）
- 只导入缺失的城市

### 3. 输出文件
生成 SQL 文件：`E:\project\cold-travel\scripts\seed_china_cities.sql`

### 4. 导入数据库
```bash
cd E:\project\cold-travel\frontend
npx wrangler d1 execute cold-travel-db --remote --file=..\scripts\seed_china_cities.sql
```

## 验证
导入后执行：
```sql
SELECT COUNT(*) FROM cities WHERE country = '中国';
-- 应该返回 341
```

## 注意事项
- 城市描述要突出"冷门"特色，不是常规旅游介绍
- 热门城市（北上广深）heat_score 设低（20-40）
- 冷门城市（如延吉、芒市、建水等）heat_score 设高（70-90）
- 特色城市（is_featured=1）选 10-15 个最有代表性的
