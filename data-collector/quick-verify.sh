#!/bin/bash

# ============================================================
# 快速验证脚本 - 生成手动查询链接
# ============================================================

echo "🔍 五一酒店价格验证"
echo "===================="
echo ""

# 要验证的城市
CITIES=("平遥" "长春" "安顺" "阿尔山" "呼和浩特")

echo "请打开以下链接查询真实价格："
echo ""

for city in "${CITIES[@]}"; do
  encoded=$(python3 -c "from urllib.parse import quote; print(quote('$city'))")
  
  echo "📍 $city"
  echo "   五一价格：https://hotels.ctrip.com/hotel/$encoded?checkin=2026-05-01&checkout=2026-05-03"
  echo "   平时价格：https://hotels.ctrip.com/hotel/$encoded?checkin=2026-05-18&checkout=2026-05-20"
  echo ""
done

echo "===================="
echo ""
echo "查询方法:"
echo "1. 打开每个城市的两个链接（五一 vs 平时）"
echo "2. 记录平均价格（取前 20 家酒店的中位数）"
echo "3. 计算涨幅：(五一价格 - 平时价格) / 平时价格 × 100"
echo "4. 告诉我结果，我帮你修正数据"
echo ""
