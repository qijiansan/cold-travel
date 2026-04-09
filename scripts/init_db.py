#!/usr/bin/env python3
"""
数据库初始化脚本
创建必要的数据库表和初始数据
"""

import asyncio
import sys
from pathlib import Path

# 添加项目根目录到路径
sys.path.insert(0, str(Path(__file__).parent.parent / "backend"))

from app.database import init_db, engine, Base
from models.destination import Destination, UserFavorite, SearchHistory


async def main():
    """初始化数据库"""
    print("🔧 开始初始化数据库...")
    
    try:
        # 创建数据目录
        data_dir = Path(__file__).parent.parent / "backend" / "data"
        data_dir.mkdir(exist_ok=True)
        
        # 创建所有表
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        
        print("✅ 数据库表创建成功")
        print(f"📁 数据库位置：{data_dir / 'destinations.db'}")
        
    except Exception as e:
        print(f"❌ 初始化失败：{e}")
        raise


if __name__ == "__main__":
    asyncio.run(main())
