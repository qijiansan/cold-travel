# 冷门旅行平台 - 技术架构文档

## 1. 系统概述

冷门旅行平台是一个专注于发现和推荐小众旅行目的地的 Web 应用。MVP 版本使用 APISpace API 作为数据源，提供旅行目的地的搜索、展示和可视化功能。

## 2. 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| 前端 | React + TypeScript | 组件化开发，类型安全 |
| 可视化 | ECharts | 地图展示、数据可视化 |
| 后端 | Python FastAPI | 高性能异步 API |
| 数据库 | SQLite | 轻量级，MVP 首选 |
| 部署 | Cloudflare Pages + Workers | 全球 CDN，边缘计算 |
| 数据源 | APISpace API | 旅行数据接口 |

## 3. 系统架构图

```
┌─────────────────────────────────────────────────────────────────┐
│                        用户浏览器                                │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   Cloudflare Pages (前端)                        │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  React SPA + TypeScript + ECharts                         │  │
│  │  - 首页/搜索页/详情页                                      │  │
│  │  - 地图可视化组件                                          │  │
│  │  - API 调用 (通过 Workers 代理)                              │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                  Cloudflare Workers (后端)                       │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  FastAPI 应用 (Python)                                     │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐   │  │
│  │  │   Routes    │  │  Services   │  │     Models      │   │  │
│  │  │  /api/search│  │ APISpace    │  │  Destination    │   │  │
│  │  │  /api/detail│  │  Service    │  │  UserFavorite   │   │  │
│  │  │  /api/map   │  │  Cache      │  │  SearchHistory  │   │  │
│  │  └─────────────┘  └─────────────┘  └─────────────────┘   │  │
│  └───────────────────────────────────────────────────────────┘  │
│                              │                                   │
│                              ▼                                   │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                      SQLite 数据库                         │  │
│  │  - destinations.db (缓存的目的地数据)                       │  │
│  │  - users.db (用户收藏/搜索历史)                            │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      APISpace API (外部)                         │
│  - 旅行目的地数据接口                                            │
│  - 景点信息接口                                                  │
│  - 天气/交通数据接口                                             │
└─────────────────────────────────────────────────────────────────┘
```

## 4. 目录结构

```
cold-travel/
├── docs/                    # 文档
│   └── TECH_ARCHITECTURE.md
├── frontend/                # 前端项目 (React + TS)
│   ├── public/              # 静态资源
│   │   └── index.html
│   ├── src/                 # 源代码
│   │   ├── components/      # 可复用组件
│   │   ├── pages/           # 页面组件
│   │   ├── hooks/           # 自定义 Hooks
│   │   ├── services/        # API 服务
│   │   ├── types/           # TypeScript 类型
│   │   ├── utils/           # 工具函数
│   │   ├── App.tsx          # 根组件
│   │   └── main.tsx         # 入口文件
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── backend/                 # 后端项目 (FastAPI)
│   ├── app/                 # 应用代码
│   │   ├── main.py          # FastAPI 入口
│   │   ├── config.py        # 配置
│   │   └── database.py      # 数据库连接
│   ├── routes/              # API 路由
│   │   ├── search.py        # 搜索接口
│   │   ├── detail.py        # 详情接口
│   │   └── map.py           # 地图数据接口
│   ├── models/              # 数据模型
│   │   ├── destination.py   # 目的地模型
│   │   └── user.py          # 用户模型
│   ├── services/            # 业务服务
│   │   ├── apispace.py      # APISpace 客户端
│   │   └── cache.py         # 缓存服务
│   ├── tests/               # 测试
│   ├── requirements.txt
│   └── wrangler.toml        # Cloudflare Workers 配置
├── scripts/                 # 脚本工具
│   ├── init_db.py           # 数据库初始化
│   └── seed_data.py         # 种子数据
├── .gitignore
└── README.md
```

## 5. 核心 API 设计

### 5.1 前端 API 接口

| 端点 | 方法 | 描述 |
|------|------|------|
| `/api/search` | GET | 搜索旅行目的地 |
| `/api/destination/:id` | GET | 获取目的地详情 |
| `/api/map/data` | GET | 获取地图可视化数据 |
| `/api/favorites` | GET/POST | 用户收藏管理 |

### 5.2 APISpace 集成

```python
# services/apispace.py
class APISpaceClient:
    def __init__(self, api_key: str):
        self.api_key = api_key
        self.base_url = "https://apispace.com/api/v1"
    
    async def search_destinations(self, query: str) -> list:
        """搜索目的地"""
        pass
    
    async def get_destination_detail(self, dest_id: str) -> dict:
        """获取目的地详情"""
        pass
    
    async def get_map_data(self, region: str) -> list:
        """获取地图数据"""
        pass
```

## 6. 数据库设计

### 6.1 destinations 表

```sql
CREATE TABLE destinations (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    country TEXT,
    region TEXT,
    latitude REAL,
    longitude REAL,
    description TEXT,
    tags TEXT,  -- JSON 数组
    popularity INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 6.2 user_favorites 表

```sql
CREATE TABLE user_favorites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    destination_id TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (destination_id) REFERENCES destinations(id)
);
```

## 7. 部署配置

### 7.1 Cloudflare Pages (前端)

```json
// frontend/package.json 构建配置
{
  "scripts": {
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

### 7.2 Cloudflare Workers (后端)

```toml
// backend/wrangler.toml
name = "cold-travel-api"
main = "app/main.py"
compatibility_flags = ["python_workers"]

[vars]
DATABASE_URL = "sqlite:///data/destinations.db"
APISPACE_API_KEY = "your-api-key"
```

## 8. 开发环境配置

### 8.1 前端

```bash
cd frontend
npm install
npm run dev
```

### 8.2 后端

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## 9. 环境变量

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `APISPACE_API_KEY` | APISpace API 密钥 | - |
| `DATABASE_URL` | 数据库连接字符串 | `sqlite:///data/destinations.db` |
| `CORS_ORIGINS` | CORS 允许的源 | `["*"]` |
| `LOG_LEVEL` | 日志级别 | `INFO` |

## 10. 安全考虑

- ✅ APISpace API 密钥通过环境变量管理
- ✅ CORS 配置限制跨域请求
- ✅ 输入验证和参数化查询防止 SQL 注入
- ✅ 请求频率限制（Cloudflare 内置）

## 11. 性能优化

- ✅ SQLite 查询结果缓存
- ✅ ECharts 按需加载
- ✅ Cloudflare CDN 静态资源加速
- ✅ 数据库索引优化

## 12. 后续扩展

- [ ] 用户认证系统
- [ ] PostgreSQL 替代 SQLite
- [ ] Redis 缓存层
- [ ] 推荐算法
- [ ] 用户生成内容 (UGC)

---

**文档版本**: 1.0  
**最后更新**: 2026-04-10  
**维护者**: 技术团队
