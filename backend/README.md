# 冷门旅行平台后端 API

基于 FastAPI 的冷门旅行平台后端服务，提供城市信息、热力图数据和智能搜索功能。

## 🚀 快速开始

### 1. 安装依赖

```bash
cd E:\project\cold-travel\backend
pip install -r requirements.txt
```

### 2. 启动服务

```bash
cd src
python main.py
```

或使用 uvicorn 直接启动：

```bash
uvicorn src.main:app --reload --host 0.0.0.0 --port 8000
```

### 3. 访问文档

服务启动后，访问以下地址：

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **OpenAPI JSON**: http://localhost:8000/openapi.json
- **健康检查**: http://localhost:8000/health

## 📚 API 接口

### 城市相关

#### GET /api/cities
获取城市列表，支持筛选和排序

**参数:**
- `tier` (可选): 城市等级筛选 (一线/二线/三线/四线)
- `min_popularity` (可选): 最低热度评分 (0-100)
- `limit` (可选): 返回数量限制 (默认 50)

**示例:**
```bash
curl "http://localhost:8000/api/cities?tier=二线&min_popularity=80"
```

#### GET /api/cities/{city_id}
获取城市详细信息

**参数:**
- `city_id`: 城市 ID

**示例:**
```bash
curl http://localhost:8000/api/cities/1
```

### 热力图

#### GET /api/heatmap
获取全国旅游热力图数据

**示例:**
```bash
curl http://localhost:8000/api/heatmap
```

### 搜索

#### GET /api/search
根据出发地搜索推荐目的地

**参数:**
- `origin` (必填): 出发地
- `max_price` (可选): 最高预算
- `min_popularity` (可选): 最低热度要求
- `tier` (可选): 城市等级偏好

**示例:**
```bash
curl "http://localhost:8000/api/search?origin=北京&max_price=1500"
```

## 🏗️ 项目结构

```
backend/
├── src/
│   ├── main.py              # FastAPI 应用入口
│   ├── models.py            # Pydantic 数据模型
│   ├── routes.py            # API 路由定义
│   └── services/
│       └── heat_calculator.py  # 热度计算服务
├── requirements.txt         # Python 依赖
└── README.md               # 项目文档
```

## 🔧 开发配置

### CORS 配置

在 `src/main.py` 中配置允许的前端域名：

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",  # React 开发服务器
        "http://localhost:5173",  # Vite 开发服务器
        "https://coldtravel.com",  # 生产环境
    ],
    # ...
)
```

### 环境变量（可选）

创建 `.env` 文件：

```env
APP_ENV=development
DEBUG=True
LOG_LEVEL=info
```

## 🧪 测试

运行测试：

```bash
pytest tests/ -v
```

## 📊 热度计算模型

热度评分基于以下因素加权计算：

- **搜索量** (30%): 用户搜索次数
- **预订率** (25%): 搜索到预订的转化率
- **社交媒体** (20%): 社交平台提及数
- **季节因素** (15%): 当前月份的旅游旺季系数
- **价格竞争力** (10%): 相对市场平均价格的优势

评分范围：0-100

## 🛡️ 安全建议

生产环境部署时：

1. 启用 HTTPS
2. 配置速率限制
3. 添加 API 认证
4. 隐藏详细错误信息
5. 定期更新依赖包

## 📝 版本历史

- **v1.0.0** (2026-04): 初始版本
  - 城市列表和详情 API
  - 热力图数据接口
  - 智能搜索功能
  - Swagger 文档

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License
