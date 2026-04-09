# 冷门旅行平台 (Cold Travel)

发现世界各地的小众旅行目的地，探索不一样的旅行体验。

## 🚀 快速开始

### 前置要求

- Node.js 18+
- Python 3.10+
- APISpace API 密钥

### 安装

#### 1. 克隆项目

```bash
git clone <repository-url>
cd cold-travel
```

#### 2. 前端安装

```bash
cd frontend
npm install
npm run dev
```

访问 http://localhost:3000

#### 3. 后端安装

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt

# 复制环境变量文件
cp .env.example .env
# 编辑 .env 填入你的 APISPACE_API_KEY

# 启动服务
uvicorn app.main:app --reload
```

访问 http://localhost:8000/docs 查看 API 文档

## 📁 项目结构

```
cold-travel/
├── frontend/          # React + TypeScript 前端
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
├── backend/           # FastAPI 后端
│   ├── app/
│   ├── routes/
│   ├── models/
│   └── services/
├── docs/              # 文档
└── scripts/           # 工具脚本
```

## 🔧 技术栈

- **前端**: React 18 + TypeScript + Vite + ECharts
- **后端**: Python 3.10+ + FastAPI
- **数据库**: SQLite (MVP) / PostgreSQL (生产)
- **部署**: Cloudflare Pages + Workers

## 📖 API 文档

启动后端后访问 http://localhost:8000/docs

### 主要接口

- `GET /api/search?q=关键词` - 搜索目的地
- `GET /api/destination/{id}` - 获取目的地详情
- `GET /api/map/data?region=world` - 获取地图数据

## 🌍 部署

### 前端部署到 Cloudflare Pages

```bash
cd frontend
npm run build
# 将 dist 目录部署到 Cloudflare Pages
```

### 后端部署到 Cloudflare Workers

```bash
cd backend
wrangler deploy
```

## 🤝 贡献

欢迎提交 Issue 和 Pull Request!

## 📄 许可证

MIT

---

**MVP 版本** - 2026 年 4 月
