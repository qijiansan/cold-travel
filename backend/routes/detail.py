from fastapi import APIRouter, HTTPException
from typing import Dict
from services.apispace import apispace_client

router = APIRouter()


@router.get("/{dest_id}", summary="获取目的地详情")
async def get_destination_detail(dest_id: str) -> Dict:
    """
    获取旅行目的地详细信息
    
    - **dest_id**: 目的地 ID
    """
    try:
        result = await apispace_client.get_destination_detail(dest_id)
        if not result:
            raise HTTPException(status_code=404, detail="目的地不存在")
        
        return {
            "success": True,
            "data": result
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
