from fastapi import APIRouter, Query
from typing import List, Dict
from services.apispace import apispace_client

router = APIRouter()


@router.get("/data", summary="获取地图数据")
async def get_map_data(
    region: str = Query("world", description="区域名称")
) -> Dict:
    """
    获取地图可视化数据
    
    - **region**: 区域名称 (world, asia, europe, etc.)
    """
    try:
        results = await apispace_client.get_map_data(region)
        return {
            "success": True,
            "data": results,
            "region": region
        }
    except Exception as e:
        return {
            "success": False,
            "error": str(e),
            "data": []
        }
