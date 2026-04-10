"""
冷门旅行平台 - FastAPI 后端服务
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
import time

from routes import router
from models import City, HeatmapResponse, SearchResponse


@asynccontextmanager
async def lifespan(app: FastAPI):
    """应用生命周期管理"""
    # 启动时执行
    print("[STARTUP] 冷门旅行平台 API 启动中...")
    print("[INFO] 服务地址：http://localhost:8000")
    print("[INFO] Swagger 文档：http://localhost:8000/docs")
    print("[INFO] ReDoc 文档：http://localhost:8000/redoc")
    yield
    # 关闭时执行
    print("[SHUTDOWN] 服务正在关闭...")


# 创建 FastAPI 应用
app = FastAPI(
    title="冷门旅行平台 API",
    description="""
## 冷门旅行平台后端 API
    
发现小众旅行目的地，获取实时热力图数据，智能推荐旅行路线。

### 主要功能
- 🏙️ **城市列表** - 获取带热度评级的城市信息
- 📍 **城市详情** - 查看城市详细信息和旅行贴士
- 🔥 **热力图** - 全国旅游热度实时数据
- 🔍 **智能搜索** - 根据出发地推荐目的地

### 技术栈
- **框架**: FastAPI
- **文档**: OpenAPI/Swagger
- **数据**: 模拟数据（可扩展为数据库）
    """,
    version="1.0.0",
    contact={
        "name": "冷门旅行平台技术团队",
        "email": "tech@coldtravel.com",
    },
    license_info={
        "name": "MIT",
        "url": "https://opensource.org/licenses/MIT",
    },
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json"
)


# 配置 CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
        "https://coldtravel.com",  # 生产环境
    ],
    allow_credentials=True,
    allow_methods=["*"],  # 允许所有 HTTP 方法
    allow_headers=["*"],  # 允许所有 HTTP 头
)


# 全局异常处理
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """全局异常处理器"""
    return JSONResponse(
        status_code=500,
        content={
            "error": "internal_server_error",
            "message": "服务器内部错误",
            "detail": str(exc)
        }
    )


# 请求日志中间件
@app.middleware("http")
async def log_requests(request, call_next):
    """记录请求日志"""
    start_time = time.time()
    
    response = await call_next(request)
    
    duration = time.time() - start_time
    print(f"[{request.method}] {request.url.path} - {response.status_code} - {duration:.3f}s")
    
    return response


# 健康检查端点
@app.get("/health", tags=["系统"])
async def health_check():
    """健康检查"""
    return {
        "status": "healthy",
        "timestamp": time.time(),
        "version": "1.0.0"
    }


# 根路径
@app.get("/", tags=["系统"])
async def root():
    """根路径 - API 信息"""
    return {
        "name": "冷门旅行平台 API",
        "version": "1.0.0",
        "description": "发现小众旅行目的地的智能平台",
        "docs": "/docs",
        "redoc": "/redoc",
        "health": "/health"
    }


# 注册路由
app.include_router(router)


if __name__ == "__main__":
    import uvicorn
    
    # 启动服务
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,  # 开发模式自动重载
        log_level="info"
    )
