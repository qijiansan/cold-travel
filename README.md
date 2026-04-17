# 🧊 Cold Travel - 冷门旅行

> 发现冷门目的地，规划高性价比旅行

**线上地址**: https://travel.3tree.top

一个专注于发现和推荐小众旅行目的地的 Web 应用，提供城市探索、热度排行、行程规划、酒店价格对比等功能。

---

## ✨ 功能特性

- 🗺️ **地图探索** — ECharts 中国地图可视化，支持省份下钻和城市散点
- 📊 **热度排行** — 冷门/热门城市排行，热力图数据
- 🔍 **高级搜索** — 多维度筛选（省份/热度/标签/价格/季节/排序）
- ❤️ **收藏管理** — 收藏心仪城市，随时查看
- 📅 **行程规划** — 创建和管理旅行行程，添加活动节点
- 🏨 **酒店价格** — 节假日 vs 非节假日价格对比，溢价率分析
- ❄️ **Cold Score** — 冷门指数评分，帮你找到最冷门的目的地
- 🔐 **用户系统** — 注册/登录/JWT 认证
- 📱 **PWA 支持** — 离线访问、添加到主屏幕、自动更新
- 🔍 **SEO 优化** — 结构化数据、Open Graph 分享、动态 Meta 标签
- 📲 **移动端优化** — 触摸友好、响应式设计、iOS 安全区域适配

---

## 🏗️ 技术架构

| 层级 | 技术 | 说明 |
|------|------|------|
| **前端** | React 18 + TypeScript | 组件化开发，类型安全 |
| **UI** | Tailwind CSS | 原子化 CSS 框架 |
| **可视化** | ECharts 5 | 地图展示、数据可视化 |
| **路由** | React Router 7 | SPA 路由管理 |
| **状态** | Zustand 5 | 轻量级状态管理 |
| **后端** | Hono 4 | 边缘计算 API 框架 |
| **数据库** | Cloudflare D1 | 基于 SQLite 的边缘数据库 |
| **认证** | JWT (jose) + bcrypt | 无状态认证 |
| **部署** | Cloudflare Pages + Workers | 全球 CDN，边缘计算 |

```
┌─────────────────────────────────────┐
│        Cloudflare Pages             │
│     React + TypeScript SPA          │
│    https://travel.3tree.top         │
└────────────────┬────────────────────┘
                 │ HTTPS
                 ▼
┌─────────────────────────────────────┐
│    Cloudflare Workers (Hono)        │
│   /api/cities  /api/heat            │
│   /api/auth    /api/favorites       │
│   /api/itineraries /api/prices      │
└────────────────┬────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────┐
│      Cloudflare D1 (SQLite)         │
│  users | cities | favorites          │
│  itineraries | activities            │
│  heat_analytics | price_cache        │
└─────────────────────────────────────┘
```

---

## 📁 项目结构

```
cold-travel/
├── frontend/              # 前端 + Workers API
│   ├── src/               # React 源码
│   │   ├── pages/         # 页面组件 (10 个页面)
│   │   ├── components/    # 可复用组件 (20+ 个)
│   │   ├── api/           # API 客户端层
│   │   ├── store/         # Zustand 状态管理 (5 个 store)
│   │   └── types/         # TypeScript 类型定义
│   ├── functions/         # Cloudflare Workers API (Hono)
│   │   ├── [[path]].js    # 统一路由入口
│   │   ├── utils/         # db.ts / auth.ts / validation.ts
│   │   └── types/         # Workers 类型定义
│   ├── public/            # 静态资源
│   │   ├── china-full-map.json  # 中国地图 GeoJSON
│   │   └── provinces.json       # 省份 GeoJSON
│   ├── wrangler.toml      # Cloudflare 配置
│   └── package.json
├── database/              # 数据库 schema 和种子数据
│   ├── schema.sql         # 9 张表
│   └── seed/
│       └── cities.seed.sql
├── data-collector/        # 价格数据采集工具
│   ├── collect-real-prices.mjs  # Booking API 采集
│   └── COLLECTION_REPORT.md
├── scripts/               # 数据导入和维护脚本
└── docs/                  # 项目文档
```

---

## 🚀 快速开始

### 环境要求

- Node.js 18+
- npm 9+
- Wrangler CLI (`npm install -g wrangler`)

### 安装

```bash
git clone https://github.com/qijiansan/cold-travel.git
cd cold-travel/frontend
npm install
```

### 开发

```bash
npm run dev       # 启动开发服务器 (http://localhost:5173)
```

### 构建

```bash
npm run build     # 构建生产版本
```

### 部署

#### 方法 1: 使用部署脚本（推荐）
```bash
cd ~/cold-travel
./scripts/deploy.sh deploy
```

#### 方法 2: 手动部署
```bash
cd ~/cold-travel/frontend

# 构建
npm run build

# 部署到 Cloudflare Pages
wrangler pages deploy dist --project-name=cold-travel-prod --commit-dirty=true
```

#### 部署验证
- 访问：https://travel.3tree.top
- 检查 Service Worker：DevTools → Application → Service Workers
- 性能测试：DevTools → Lighthouse

📄 **详细部署指南**: [CF Pages 部署指南](docs/CF_PAGES_DEPLOYMENT.md) | [部署检查清单](docs/DEPLOYMENT_CHECKLIST.md)

---

## 📊 数据库

项目使用 Cloudflare D1 数据库，包含 9 张表：

| 表名 | 说明 |
|------|------|
| `users` | 用户信息 |
| `cities` | 城市数据（224 个城市，覆盖 50+ 国家） |
| `favorites` | 用户收藏 |
| `itineraries` | 行程 |
| `activities` | 行程活动节点 |
| `heat_analytics` | 热度分析 |
| `price_cache` | 酒店/机票价格缓存 |
| `sessions` | 用户会话 |
| `audit_logs` | 审计日志 |

---

## 🔌 API 端点

| 模块 | 端点 | 说明 |
|------|------|------|
| 健康 | `GET /api/health` | 健康检查 |
| 城市 | `GET /api/cities` | 列表（分页/筛选/搜索） |
| 城市 | `GET /api/cities/:id` | 详情 |
| 热度 | `GET /api/heat/rankings` | 排行 |
| 热度 | `GET /api/heat/heatmap` | 热力图数据 |
| 认证 | `POST /api/auth/register` | 注册 |
| 认证 | `POST /api/auth/login` | 登录 |
| 认证 | `GET /api/auth/me` | 当前用户 |
| 收藏 | `POST /api/favorites` | 添加收藏 |
| 收藏 | `GET /api/favorites` | 收藏列表 |
| 收藏 | `DELETE /api/favorites/:id` | 删除收藏 |
| 行程 | `GET /api/itineraries` | 行程列表 |
| 行程 | `POST /api/itineraries` | 创建行程 |
| 行程 | `GET /api/itineraries/:id` | 行程详情 |
| 活动 | `POST /api/itineraries/:id/activities` | 添加活动 |
| 活动 | `GET /api/itineraries/:id/activities` | 活动列表 |

---

## 📝 开发进度

- [x] **阶段一：后端基础** — D1 数据库、21 个 API 端点、224 个城市数据
- [x] **阶段二：前端功能** — 注册/收藏/行程/地图/搜索/详情页
- [x] **阶段三：数据与体验** — PWA、SEO、移动端优化 ✅ (2026-04-16)
- [ ] **阶段四：功能扩展** — 更多城市数据、实时价格、社交分享

### 最新优化 (v1.1.0 - 2026-04-16)

**PWA 支持**
- ✅ Service Worker 离线缓存
- ✅ 一键安装到主屏幕
- ✅ 自动更新机制
- ✅ 运行时缓存策略

**SEO 优化**
- ✅ 动态 Meta 标签管理
- ✅ JSON-LD 结构化数据
- ✅ Open Graph / Twitter Card
- ✅ Canonical URL

**移动端优化**
- ✅ 触摸区域优化 (≥44px)
- ✅ iOS 安全区域适配
- ✅ 响应式设计增强
- ✅ 防双击缩放

📄 **详细文档**: [优化报告](docs/OPTIMIZATION_COMPLETE.md) | [验收测试](docs/ACCEPTANCE_TEST.md)

---

## 📄 License

MIT
