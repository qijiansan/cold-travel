import httpx
from typing import List, Dict, Optional
from app.config import settings


class APISpaceClient:
    """APISpace API 客户端"""
    
    def __init__(self):
        self.api_key = settings.apispace_api_key
        self.base_url = settings.apispace_base_url
        self.headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
    
    async def search_destinations(
        self, 
        query: str, 
        limit: int = 20,
        offset: int = 0
    ) -> List[Dict]:
        """
        搜索旅行目的地
        
        Args:
            query: 搜索关键词
            limit: 返回数量限制
            offset: 偏移量
            
        Returns:
            目的地列表
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.base_url}/travel/destinations/search",
                headers=self.headers,
                params={
                    "q": query,
                    "limit": limit,
                    "offset": offset
                }
            )
            response.raise_for_status()
            return response.json().get("data", [])
    
    async def get_destination_detail(self, dest_id: str) -> Optional[Dict]:
        """
        获取目的地详情
        
        Args:
            dest_id: 目的地 ID
            
        Returns:
            目的地详情
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.base_url}/travel/destinations/{dest_id}",
                headers=self.headers
            )
            response.raise_for_status()
            return response.json().get("data")
    
    async def get_map_data(self, region: str = "world") -> List[Dict]:
        """
        获取地图数据
        
        Args:
            region: 区域名称
            
        Returns:
            地图数据列表
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.base_url}/travel/map/data",
                headers=self.headers,
                params={"region": region}
            )
            response.raise_for_status()
            return response.json().get("data", [])
    
    async def get_popular_destinations(self, limit: int = 10) -> List[Dict]:
        """
        获取热门目的地
        
        Args:
            limit: 返回数量限制
            
        Returns:
            热门目的地列表
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.base_url}/travel/destinations/popular",
                headers=self.headers,
                params={"limit": limit}
            )
            response.raise_for_status()
            return response.json().get("data", [])


# 全局客户端实例
apispace_client = APISpaceClient()
