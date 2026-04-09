from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.config import settings
from app.database import init_db

@asynccontextmanager
async def lifespan(app: FastAPI):
    # 启动时初始化数据库
    await init_db()
    yield
    # 关闭时清理资源

app = FastAPI(
    title="冷门旅行平台 API",
    description="提供旅行目的地搜索、详情和地图数据接口",
    version="0.1.0",
    lifespan=lifespan
)

# CORS 配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 注册路由
from routes import search, detail, map_data

app.include_router(search.router, prefix="/api/search", tags=["搜索"])
app.include_router(detail.router, prefix="/api/destination", tags=["详情"])
app.include_router(map_data.router, prefix="/api/map", tags=["地图"])

@app.get("/")
async def root():
    return {
        "message": "冷门旅行平台 API",
        "version": "0.1.0",
        "docs": "/docs"
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
