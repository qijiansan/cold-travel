"""
API 测试脚本
"""
import pytest
import httpx
from fastapi.testclient import TestClient
import sys
from pathlib import Path

# 添加 src 到路径
sys.path.insert(0, str(Path(__file__).parent.parent / "src"))

from main import app

client = TestClient(app)


def test_health_check():
    """测试健康检查"""
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "version" in data


def test_root():
    """测试根路径"""
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert "冷门旅行平台 API" in data["name"]


def test_get_cities():
    """测试获取城市列表"""
    response = client.get("/api/cities")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) > 0
    assert "id" in data[0]
    assert "name" in data[0]
    assert "popularity_score" in data[0]


def test_get_cities_with_filter():
    """测试城市列表筛选"""
    response = client.get("/api/cities?tier=一线&min_popularity=90")
    assert response.status_code == 200
    data = response.json()
    assert len(data) > 0
    for city in data:
        assert city["tier"] == "一线"
        assert city["popularity_score"] >= 90


def test_get_city_detail():
    """测试获取城市详情"""
    response = client.get("/api/cities/1")
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == 1
    assert "attractions" in data
    assert "description" in data


def test_get_city_not_found():
    """测试城市不存在"""
    response = client.get("/api/cities/999")
    assert response.status_code == 404


def test_get_heatmap():
    """测试热力图数据"""
    response = client.get("/api/heatmap")
    assert response.status_code == 200
    data = response.json()
    assert "data" in data
    assert "update_time" in data
    assert "total_cities" in data
    assert len(data["data"]) > 0
    
    # 验证热力图数据点结构
    heatmap_point = data["data"][0]
    assert "city_id" in heatmap_point
    assert "latitude" in heatmap_point
    assert "longitude" in heatmap_point
    assert "heat_value" in heatmap_point
    assert "trend" in heatmap_point


def test_search_destinations():
    """测试搜索目的地"""
    response = client.get("/api/search?origin=北京")
    assert response.status_code == 200
    data = response.json()
    assert "results" in data
    assert "origin" in data
    assert data["origin"] == "北京"
    assert len(data["results"]) > 0
    
    # 验证搜索结果结构
    result = data["results"][0]
    assert "estimated_price" in result
    assert "price_trend" in result
    assert "recommendation_reason" in result


def test_search_with_filters():
    """测试带筛选的搜索"""
    response = client.get("/api/search?origin=上海&max_price=1000&min_popularity=80")
    assert response.status_code == 200
    data = response.json()
    for result in data["results"]:
        assert result["estimated_price"] <= 1000
        assert result["popularity_score"] >= 80


def test_search_exclude_origin():
    """测试搜索结果不包含出发地"""
    response = client.get("/api/search?origin=北京")
    assert response.status_code == 200
    data = response.json()
    for result in data["results"]:
        assert result["name"] != "北京"


def test_openapi_schema():
    """测试 OpenAPI  schema"""
    response = client.get("/openapi.json")
    assert response.status_code == 200
    data = response.json()
    assert "openapi" in data
    assert "info" in data
    assert data["info"]["title"] == "冷门旅行平台 API"
    assert "paths" in data
    
    # 验证 API 路径
    assert "/api/cities" in data["paths"]
    assert "/api/cities/{city_id}" in data["paths"]
    assert "/api/heatmap" in data["paths"]
    assert "/api/search" in data["paths"]


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
