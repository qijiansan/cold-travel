from fastapi import APIRouter, Query, HTTPException
from typing import List, Dict
from services.apispace import apispace_client

router = APIRouter()


@router.get("", summary="搜索目的地")
async def search_destinations(
    q: str = Query(..., min_length=1, description="搜索关键词"),
    limit: int = Query(20, ge=1, le=100, description="返回数量限制"),
    offset: int = Query(0, ge=0, description="偏移量")
) -> Dict:
    """
    搜索旅行目的地
    
    - **q**: 搜索关键词
    - **limit**: 返回数量限制 (1-100)
    - **offset**: 偏移量
    """
    try:
        results = await apispace_client.search_destinations(q, limit, offset)
        return {
            "success": True,
            "data": results,
            "total": len(results),
            "limit": limit,
            "offset": offset
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/popular", summary="热门目的地")
async def get_popular_destinations(
    limit: int = Query(10, ge=1, le=50, description="返回数量限制")
) -> Dict:
    """获取热门目的地列表"""
    try:
        results = await apispace_client.get_popular_destinations(limit)
        return {
            "success": True,
            "data": results,
            "total": len(results)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
