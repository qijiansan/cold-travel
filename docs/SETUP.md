# 环境配置说明

## 快速开始

### 1. 获取 APISpace API 密钥

1. 访问 [APISpace](https://apispace.com)
2. 注册账号
3. 创建应用获取 API Key
4. 将 API Key 填入后端配置文件

### 2. 后端配置

```bash
cd backend

# 复制环境变量模板
cp .env.example .env

# 编辑 .env 文件，填入你的 API 密钥
# APISPACE_API_KEY=your_actual_api_key
```

### 3. 前端配置

前端通过 Vite 代理连接后端，无需额外配置。

如需修改 API 地址，编辑 `frontend/vite.config.ts`:

```typescript
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:8000',  // 修改为你的后端地址
      changeOrigin: true,
    }
  }
}
```

## 开发环境

### 启动后端

```bash
cd backend

# 激活虚拟环境 (首次需要创建)
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # macOS/Linux

# 安装依赖
pip install -r requirements.txt

# 初始化数据库
python ../scripts/init_db.py

# 启动服务
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

访问 http://localhost:8000/docs 查看 API 文档

### 启动前端

```bash
cd frontend

# 安装依赖 (首次)
npm install

# 启动开发服务器
npm run dev
```

访问 http://localhost:3000

## 生产环境

### 前端部署 (Cloudflare Pages)

```bash
cd frontend

# 构建
npm run build

# 使用 Wrangler 部署
wrangler pages deploy dist --project-name=cold-travel
```

### 后端部署 (Cloudflare Workers)

```bash
cd backend

# 设置环境变量
wrangler secret put APISPACE_API_KEY

# 部署
wrangler deploy
```

## 环境变量说明

| 变量名 | 说明 | 默认值 | 必填 |
|--------|------|--------|------|
| `APISPACE_API_KEY` | APISpace API 密钥 | - | ✅ |
| `APISPACE_BASE_URL` | APISpace API 地址 | `https://apispace.com/api/v1` | ❌ |
| `DATABASE_URL` | 数据库连接字符串 | `sqlite+aiosqlite:///data/destinations.db` | ❌ |
| `DEBUG` | 调试模式 | `true` | ❌ |
| `LOG_LEVEL` | 日志级别 | `INFO` | ❌ |
| `CORS_ORIGINS` | CORS 允许的源 | `["*"]` | ❌ |

## 常见问题

### 1. 后端启动失败

检查 Python 版本：
```bash
python --version  # 需要 3.10+
```

检查依赖安装：
```bash
pip install -r requirements.txt
```

### 2. 前端无法连接后端

检查 Vite 代理配置：
```typescript
// frontend/vite.config.ts
proxy: {
  '/api': {
    target: 'http://localhost:8000',
    changeOrigin: true,
  }
}
```

### 3. 数据库错误

确保数据目录存在：
```bash
mkdir -p backend/data
```

重新初始化数据库：
```bash
python scripts/init_db.py
```

## 测试

### 后端测试

```bash
cd backend
pytest tests/ -v
```

### API 测试

使用 curl 测试：

```bash
# 健康检查
curl http://localhost:8000/health

# 搜索目的地
curl "http://localhost:8000/api/search?q=巴黎"

# 获取详情
curl http://localhost:8000/api/destination/123

# 地图数据
curl "http://localhost:8000/api/map/data?region=asia"
```

---

**更新时间**: 2026-04-10
