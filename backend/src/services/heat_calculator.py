"""
热度计算服务
计算城市旅游热度评分
"""
import math
from datetime import datetime, timedelta
from typing import Dict, List, Optional


class HeatCalculator:
    """热度计算器"""
    
    def __init__(self):
        # 基础权重配置
        self.weights = {
            "search_volume": 0.30,      # 搜索量权重
            "booking_rate": 0.25,       # 预订率权重
            "social_mentions": 0.20,    # 社交媒体提及
            "seasonal_factor": 0.15,    # 季节因素
            "price_competitiveness": 0.10  # 价格竞争力
        }
        
        # 季节因子（月份 -> 旅游旺季系数）
        self.seasonal_factors = {
            1: 0.7,   # 一月 - 淡季
            2: 0.8,   # 二月 - 春节
            3: 0.9,   # 三月
            4: 1.0,   # 四月 - 春游
            5: 1.1,   # 五月 - 劳动节
            6: 0.95,  # 六月
            7: 1.2,   # 七月 - 暑假
            8: 1.2,   # 八月 - 暑假
            9: 1.0,   # 九月
            10: 1.15, # 十月 - 国庆
            11: 0.85, # 十一月
            12: 0.75, # 十二月
        }
    
    def calculate_popularity_score(
        self,
        search_volume: int,
        booking_rate: float,
        social_mentions: int,
        avg_price: float,
        market_avg_price: float,
        city_tier: str = "二线"
    ) -> float:
        """
        计算城市热度评分
        
        Args:
            search_volume: 搜索量（日均）
            booking_rate: 预订转化率（0-1）
            social_mentions: 社交媒体提及数（日均）
            avg_price: 平均价格
            market_avg_price: 市场平均价格
            city_tier: 城市等级
            
        Returns:
            热度评分 (0-100)
        """
        # 1. 搜索量得分 (log 缩放，避免极端值)
        search_score = min(100, math.log10(search_volume + 1) * 25)
        
        # 2. 预订率得分
        booking_score = booking_rate * 100
        
        # 3. 社交媒体得分
        social_score = min(100, math.log10(social_mentions + 1) * 20)
        
        # 4. 季节因子
        current_month = datetime.now().month
        seasonal_multiplier = self.seasonal_factors.get(current_month, 1.0)
        seasonal_score = 50 * seasonal_multiplier
        
        # 5. 价格竞争力得分
        if market_avg_price > 0:
            price_ratio = market_avg_price / avg_price if avg_price > 0 else 1
            price_score = min(100, max(0, 50 + (price_ratio - 1) * 50))
        else:
            price_score = 50
        
        # 6. 城市等级加成
        tier_bonus = {
            "一线": 10,
            "二线": 5,
            "三线": 0,
            "四线": -5
        }.get(city_tier, 0)
        
        # 加权计算
        total_score = (
            search_score * self.weights["search_volume"] +
            booking_score * self.weights["booking_rate"] +
            social_score * self.weights["social_mentions"] +
            seasonal_score * self.weights["seasonal_factor"] +
            price_score * self.weights["price_competitiveness"] +
            tier_bonus
        )
        
        # 确保在 0-100 范围内
        return max(0, min(100, round(total_score, 2)))
    
    def calculate_price_comparison(
        self,
        origin: str,
        destination: str,
        base_price: float,
        historical_prices: List[float]
    ) -> Dict:
        """
        计算价格对比
        
        Args:
            origin: 出发地
            destination: 目的地
            base_price: 当前价格
            historical_prices: 历史价格列表
            
        Returns:
            价格对比信息
        """
        if not historical_prices:
            return {
                "current_price": base_price,
                "avg_price": base_price,
                "min_price": base_price,
                "max_price": base_price,
                "price_trend": "stable",
                "discount_rate": 0,
                "recommendation": "当前价格为参考价格"
            }
        
        avg_price = sum(historical_prices) / len(historical_prices)
        min_price = min(historical_prices)
        max_price = max(historical_prices)
        
        # 计算趋势
        if len(historical_prices) >= 3:
            recent_avg = sum(historical_prices[-3:]) / 3
            if recent_avg > avg_price * 1.1:
                trend = "rising"
            elif recent_avg < avg_price * 0.9:
                trend = "falling"
            else:
                trend = "stable"
        else:
            trend = "stable"
        
        # 计算折扣率
        if max_price > 0:
            discount_rate = round((max_price - base_price) / max_price * 100, 2)
        else:
            discount_rate = 0
        
        # 生成建议
        if base_price < avg_price * 0.9:
            recommendation = "价格低于平均水平，建议尽快预订"
        elif base_price > avg_price * 1.1:
            recommendation = "价格高于平均水平，建议观望"
        else:
            recommendation = "价格处于正常范围"
        
        return {
            "current_price": base_price,
            "avg_price": round(avg_price, 2),
            "min_price": min_price,
            "max_price": max_price,
            "price_trend": trend,
            "discount_rate": discount_rate,
            "recommendation": recommendation
        }
    
    def get_trend_description(self, trend: str) -> str:
        """获取趋势描述"""
        descriptions = {
            "rising": "热度上升中 🔥",
            "falling": "热度下降中 📉",
            "stable": "热度稳定 ✨"
        }
        return descriptions.get(trend, "数据不足")
    
    def generate_heatmap_data(self, cities: List[Dict]) -> List[Dict]:
        """
        生成热力图数据
        
        Args:
            cities: 城市列表
            
        Returns:
            热力图数据列表
        """
        heatmap_data = []
        
        for city in cities:
            # 模拟坐标数据（实际应从数据库获取）
            lat_lng_map = {
                "北京": (39.9042, 116.4074),
                "上海": (31.2304, 121.4737),
                "广州": (23.1291, 113.2644),
                "深圳": (22.5431, 114.0579),
                "成都": (30.5728, 104.0668),
                "杭州": (30.2741, 120.1551),
                "西安": (34.3416, 108.9398),
                "重庆": (29.4316, 106.9123),
            }
            
            lat, lng = lat_lng_map.get(city.get("name", ""), (35.0, 105.0))
            
            # 计算趋势
            popularity = city.get("popularity_score", 50)
            if popularity > 70:
                trend = "rising"
            elif popularity < 40:
                trend = "falling"
            else:
                trend = "stable"
            
            heatmap_data.append({
                "city_id": city.get("id", 0),
                "city_name": city.get("name", "未知"),
                "latitude": lat,
                "longitude": lng,
                "heat_value": popularity,
                "trend": trend,
                "search_count": int(popularity * 100),
                "booking_count": int(popularity * 50)
            })
        
        return heatmap_data


# 全局实例
heat_calculator = HeatCalculator()
