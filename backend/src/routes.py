"""
API 路由定义
"""
from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from datetime import datetime

from models import (
    City, CityDetail, CityTier,
    HeatmapResponse, HeatmapData,
    SearchResponse, SearchResult, SearchFilter
)
from services.heat_calculator import heat_calculator


router = APIRouter(prefix="/api", tags=["旅行平台 API"])


# 模拟城市数据库
CITIES_DB = [
    {
        "id": 1,
        "name": "北京",
        "province": "北京市",
        "tier": "一线",
        "popularity_score": 95.5,
        "avg_temperature": 15.2,
        "attractions": ["故宫", "长城", "天坛", "颐和园"],
        "description": "中国首都，历史文化名城，拥有三千多年历史",
        "image_url": "https://example.com/beijing.jpg",
        "weather": "晴朗",
        "best_season": ["春季", "秋季"],
        "avg_cost": 800,
        "travel_tips": ["避开国庆黄金周", "提前预约故宫门票"],
        "latitude": 39.9042,
        "longitude": 116.4074,
        "base_price": 1200
    },
    {
        "id": 2,
        "name": "上海",
        "province": "上海市",
        "tier": "一线",
        "popularity_score": 92.3,
        "avg_temperature": 18.5,
        "attractions": ["外滩", "东方明珠", "迪士尼", "豫园"],
        "description": "国际大都市，现代化与历史交融",
        "image_url": "https://example.com/shanghai.jpg",
        "weather": "多云",
        "best_season": ["春季", "秋季"],
        "avg_cost": 1000,
        "travel_tips": ["外滩夜景最美", "迪士尼建议工作日去"],
        "latitude": 31.2304,
        "longitude": 121.4737,
        "base_price": 1100
    },
    {
        "id": 3,
        "name": "成都",
        "province": "四川省",
        "tier": "二线",
        "popularity_score": 88.7,
        "avg_temperature": 16.8,
        "attractions": ["大熊猫基地", "宽窄巷子", "锦里", "都江堰"],
        "description": "天府之国，美食与熊猫的故乡",
        "image_url": "https://example.com/chengdu.jpg",
        "weather": "阴天",
        "best_season": ["春季", "秋季"],
        "avg_cost": 600,
        "travel_tips": ["火锅必吃", "看熊猫要趁早"],
        "latitude": 30.5728,
        "longitude": 104.0668,
        "base_price": 900
    },
    {
        "id": 4,
        "name": "西安",
        "province": "陕西省",
        "tier": "二线",
        "popularity_score": 85.2,
        "avg_temperature": 14.3,
        "attractions": ["兵马俑", "大雁塔", "古城墙", "回民街"],
        "description": "十三朝古都，丝绸之路起点",
        "image_url": "https://example.com/xian.jpg",
        "weather": "晴朗",
        "best_season": ["春季", "秋季"],
        "avg_cost": 550,
        "travel_tips": ["兵马俑请讲解", "城墙建议骑行"],
        "latitude": 34.3416,
        "longitude": 108.9398,
        "base_price": 850
    },
    {
        "id": 5,
        "name": "杭州",
        "province": "浙江省",
        "tier": "二线",
        "popularity_score": 87.9,
        "avg_temperature": 17.6,
        "attractions": ["西湖", "灵隐寺", "千岛湖", "宋城"],
        "description": "人间天堂，西湖美景甲天下",
        "image_url": "https://example.com/hangzhou.jpg",
        "weather": "小雨",
        "best_season": ["春季", "秋季"],
        "avg_cost": 700,
        "travel_tips": ["西湖建议骑行", "龙井茶可品尝"],
        "latitude": 30.2741,
        "longitude": 120.1551,
        "base_price": 950
    },
    {
        "id": 6,
        "name": "重庆",
        "province": "重庆市",
        "tier": "二线",
        "popularity_score": 86.4,
        "avg_temperature": 18.2,
        "attractions": ["洪崖洞", "解放碑", "武隆天坑", "磁器口"],
        "description": "山城火锅之都，8D 魔幻城市",
        "image_url": "https://example.com/chongqing.jpg",
        "weather": "雾",
        "best_season": ["春季", "秋季"],
        "avg_cost": 550,
        "travel_tips": ["火锅微辣即可", "导航可能不准"],
        "latitude": 29.4316,
        "longitude": 106.9123,
        "base_price": 880
    },
    {
        "id": 7,
        "name": "广州",
        "province": "广东省",
        "tier": "一线",
        "popularity_score": 84.1,
        "avg_temperature": 22.5,
        "attractions": ["广州塔", "长隆", "沙面", "陈家祠"],
        "description": "千年商都，美食之都",
        "image_url": "https://example.com/guangzhou.jpg",
        "weather": "晴朗",
        "best_season": ["秋季", "冬季"],
        "avg_cost": 750,
        "travel_tips": ["早茶必体验", "广州塔夜景美"],
        "latitude": 23.1291,
        "longitude": 113.2644,
        "base_price": 1000
    },
    {
        "id": 8,
        "name": "深圳",
        "province": "广东省",
        "tier": "一线",
        "popularity_score": 82.6,
        "avg_temperature": 23.1,
        "attractions": ["世界之窗", "欢乐谷", "大梅沙", "华侨城"],
        "description": "创新之都，现代化国际城市",
        "image_url": "https://example.com/shenzhen.jpg",
        "weather": "晴朗",
        "best_season": ["秋季", "冬季"],
        "avg_cost": 900,
        "travel_tips": ["主题公园很多", "海边适合度假"],
        "latitude": 22.5431,
        "longitude": 114.0579,
        "base_price": 1050
    },
    {
        "id": 9,
        "name": "大理",
        "province": "云南省",
        "tier": "三线",
        "popularity_score": 79.3,
        "avg_temperature": 15.9,
        "attractions": ["洱海", "大理古城", "苍山", "双廊"],
        "description": "风花雪月，文艺青年聚集地",
        "image_url": "https://example.com/dali.jpg",
        "weather": "晴朗",
        "best_season": ["春季", "夏季", "秋季"],
        "avg_cost": 500,
        "travel_tips": ["洱海骑行", "古城夜生活"],
        "latitude": 25.6065,
        "longitude": 100.2679,
        "base_price": 1300
    },
    {
        "id": 10,
        "name": "丽江",
        "province": "云南省",
        "tier": "三线",
        "popularity_score": 81.5,
        "avg_temperature": 14.7,
        "attractions": ["丽江古城", "玉龙雪山", "泸沽湖", "束河古镇"],
        "description": "柔软时光，艳遇之都",
        "image_url": "https://example.com/lijiang.jpg",
        "weather": "多云",
        "best_season": ["春季", "秋季"],
        "avg_cost": 600,
        "travel_tips": ["注意高反", "古城维护费"],
        "latitude": 26.8721,
        "longitude": 100.2299,
        "base_price": 1400
    }
]


@router.get("/cities", response_model=List[City], summary="获取城市列表")
async def get_cities(
    tier: Optional[CityTier] = Query(None, description="城市等级筛选"),
    min_popularity: Optional[float] = Query(None, ge=0, le=100, description="最低热度评分"),
    limit: int = Query(50, ge=1, le=100, description="返回数量限制")
) -> List[City]:
    """
    获取城市列表，支持筛选和排序
    
    - **tier**: 按城市等级筛选
    - **min_popularity**: 最低热度评分
    - **limit**: 返回结果数量限制
    """
    results = CITIES_DB.copy()
    
    # 筛选
    if tier:
        results = [c for c in results if c["tier"] == tier.value]
    
    if min_popularity is not None:
        results = [c for c in results if c["popularity_score"] >= min_popularity]
    
    # 按热度排序
    results.sort(key=lambda x: x["popularity_score"], reverse=True)
    
    # 限制数量
    results = results[:limit]
    
    return [City(**city) for city in results]


@router.get("/cities/{city_id}", response_model=CityDetail, summary="获取城市详情")
async def get_city_detail(city_id: int) -> CityDetail:
    """
    获取指定城市的详细信息
    
    - **city_id**: 城市 ID
    """
    city = next((c for c in CITIES_DB if c["id"] == city_id), None)
    
    if not city:
        raise HTTPException(status_code=404, detail=f"城市 {city_id} 不存在")
    
    return CityDetail(**city)


@router.get("/heatmap", response_model=HeatmapResponse, summary="获取热力图数据")
async def get_heatmap() -> HeatmapResponse:
    """
    获取全国旅游热力图数据
    
    返回各城市的热度值、趋势和地理坐标
    """
    # 生成热力图数据
    heatmap_data = heat_calculator.generate_heatmap_data(CITIES_DB)
    
    return HeatmapResponse(
        data=[HeatmapData(**item) for item in heatmap_data],
        update_time=datetime.now(),
        total_cities=len(CITIES_DB)
    )


@router.get("/search", response_model=SearchResponse, summary="搜索目的地")
async def search_destinations(
    origin: str = Query(..., description="出发地"),
    max_price: Optional[float] = Query(None, ge=0, description="最高价格"),
    min_popularity: Optional[float] = Query(None, ge=0, le=100, description="最低热度"),
    tier: Optional[CityTier] = Query(None, description="城市等级")
) -> SearchResponse:
    """
    根据出发地搜索推荐目的地
    
    - **origin**: 出发地（必填）
    - **max_price**: 最高预算
    - **min_popularity**: 最低热度要求
    - **tier**: 城市等级偏好
    """
    results = []
    
    # 模拟价格计算和推荐
    for city in CITIES_DB:
        # 跳过出发地本身
        if city["name"] == origin:
            continue
        
        # 计算预估价格（基于距离和热度）
        base_price = city.get("base_price", 1000)
        
        # 模拟距离计算（实际应使用地理距离公式）
        distance_map = {
            "北京": 1000,
            "上海": 1200,
            "广州": 1500,
            "深圳": 1400,
            "成都": 800,
            "杭州": 1100,
            "西安": 900,
            "重庆": 850,
            "大理": 1600,
            "丽江": 1700
        }
        distance = distance_map.get(origin, 1000)
        
        # 根据距离调整价格
        estimated_price = base_price * (1 + distance / 10000)
        
        # 价格趋势
        if estimated_price < base_price * 0.9:
            price_trend = "falling"
        elif estimated_price > base_price * 1.1:
            price_trend = "rising"
        else:
            price_trend = "stable"
        
        # 生成推荐理由
        reasons = {
            "高热度": city["popularity_score"] > 85,
            "性价比": estimated_price < 1000,
            "小众": city["tier"] in ["三线", "四线"],
            "当季适宜": True  # 简化处理
        }
        
        recommendation = []
        if reasons["高热度"]:
            recommendation.append("热门目的地")
        if reasons["性价比"]:
            recommendation.append("性价比高")
        if reasons["小众"]:
            recommendation.append("小众秘境")
        
        result = {
            **city,
            "estimated_price": round(estimated_price, 2),
            "price_trend": price_trend,
            "distance": distance,
            "travel_time": f"{distance // 800 + 1}小时",
            "recommendation_reason": "、".join(recommendation) if recommendation else "常规推荐"
        }
        
        results.append(result)
    
    # 应用筛选
    if max_price is not None:
        results = [r for r in results if r["estimated_price"] <= max_price]
    
    if min_popularity is not None:
        results = [r for r in results if r["popularity_score"] >= min_popularity]
    
    if tier:
        results = [r for r in results if r["tier"] == tier.value]
    
    # 按热度排序
    results.sort(key=lambda x: x["popularity_score"], reverse=True)
    
    return SearchResponse(
        results=[SearchResult(**r) for r in results],
        origin=origin,
        total=len(results),
        filters=SearchFilter(
            max_price=max_price,
            min_popularity=min_popularity,
            tier=tier
        ) if any([max_price, min_popularity, tier]) else None
    )
