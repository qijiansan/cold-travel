"""
数据模型定义
"""
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
from enum import Enum


class CityTier(str, Enum):
    """城市等级"""
    TIER_1 = "一线"
    TIER_2 = "二线"
    TIER_3 = "三线"
    TIER_4 = "四线"


class City(BaseModel):
    """城市模型"""
    id: int = Field(..., description="城市 ID")
    name: str = Field(..., description="城市名称")
    province: str = Field(..., description="所属省份")
    tier: CityTier = Field(..., description="城市等级")
    popularity_score: float = Field(..., ge=0, le=100, description="热度评分 (0-100)")
    avg_temperature: Optional[float] = Field(None, description="平均气温")
    attractions: List[str] = Field(default_factory=list, description="热门景点")
    description: Optional[str] = Field(None, description="城市描述")
    image_url: Optional[str] = Field(None, description="城市图片 URL")
    
    class Config:
        json_schema_extra = {
            "example": {
                "id": 1,
                "name": "北京",
                "province": "北京市",
                "tier": "一线",
                "popularity_score": 95.5,
                "avg_temperature": 15.2,
                "attractions": ["故宫", "长城", "天坛"],
                "description": "中国首都，历史文化名城",
                "image_url": "https://example.com/beijing.jpg"
            }
        }


class CityDetail(City):
    """城市详情（扩展信息）"""
    weather: Optional[str] = Field(None, description="当前天气")
    best_season: List[str] = Field(default_factory=list, description="最佳旅游季节")
    avg_cost: Optional[float] = Field(None, description="人均消费（元）")
    travel_tips: List[str] = Field(default_factory=list, description="旅行贴士")


class HeatmapData(BaseModel):
    """热力图数据点"""
    city_id: int = Field(..., description="城市 ID")
    city_name: str = Field(..., description="城市名称")
    latitude: float = Field(..., description="纬度")
    longitude: float = Field(..., description="经度")
    heat_value: float = Field(..., ge=0, le=100, description="热度值")
    trend: str = Field(..., description="趋势 (rising/falling/stable)")
    search_count: int = Field(..., description="搜索次数")
    booking_count: int = Field(..., description="预订次数")


class HeatmapResponse(BaseModel):
    """热力图响应"""
    data: List[HeatmapData] = Field(..., description="热力图数据")
    update_time: datetime = Field(default_factory=datetime.now, description="更新时间")
    total_cities: int = Field(..., description="城市总数")


class SearchFilter(BaseModel):
    """搜索过滤条件"""
    max_price: Optional[float] = Field(None, description="最高价格")
    min_popularity: Optional[float] = Field(None, description="最低热度")
    tier: Optional[CityTier] = Field(None, description="城市等级")


class SearchResult(City):
    """搜索结果"""
    estimated_price: Optional[float] = Field(None, description="预估价格（元）")
    price_trend: str = Field(default="stable", description="价格趋势")
    distance: Optional[int] = Field(None, description="距离（公里）")
    travel_time: Optional[str] = Field(None, description="行程时间")
    recommendation_reason: Optional[str] = Field(None, description="推荐理由")


class SearchResponse(BaseModel):
    """搜索响应"""
    results: List[SearchResult] = Field(..., description="搜索结果列表")
    origin: str = Field(..., description="出发地")
    total: int = Field(..., description="结果总数")
    filters: Optional[SearchFilter] = Field(None, description="应用的过滤条件")
