#!/bin/bash

# ============================================================
# Cold Travel - 部署验证脚本
# 用途：验证部署是否成功
# ============================================================

DOMAIN="https://travel.3tree.top"

echo "🔍 Cold Travel 部署验证"
echo "======================="
echo ""
echo "目标域名：$DOMAIN"
echo ""

# 1. 检查首页
echo "1️⃣  检查首页..."
if curl -s -o /dev/null -w "%{http_code}" "$DOMAIN/" | grep -q "200"; then
    echo "✅ 首页可访问"
else
    echo "❌ 首页无法访问"
fi

# 2. 检查五一页面
echo ""
echo "2️⃣  检查五一推荐页面..."
if curl -s -o /dev/null -w "%{http_code}" "$DOMAIN/#mayday" | grep -q "200"; then
    echo "✅ 五一页面可访问"
else
    echo "❌ 五一页面无法访问"
fi

# 3. 检查数据文件
echo ""
echo "3️⃣  检查数据文件..."
DATA_URL="$DOMAIN/may-day-data.json"
if curl -s -o /dev/null -w "%{http_code}" "$DATA_URL" | grep -q "200"; then
    echo "✅ 数据文件可访问"
    echo ""
    echo "📊 数据预览:"
    curl -s "$DATA_URL" | head -c 500
    echo ""
    echo "..."
else
    echo "❌ 数据文件无法访问"
fi

# 4. 检查 PWA 文件
echo ""
echo "4️⃣  检查 PWA 文件..."
if curl -s -o /dev/null -w "%{http_code}" "$DOMAIN/manifest.json" | grep -q "200"; then
    echo "✅ manifest.json 可访问"
else
    echo "❌ manifest.json 无法访问"
fi

if curl -s -o /dev/null -w "%{http_code}" "$DOMAIN/sw.js" | grep -q "200"; then
    echo "✅ Service Worker 可访问"
else
    echo "❌ Service Worker 无法访问"
fi

echo ""
echo "======================="
echo "✅ 验证完成！"
echo ""
echo "🌐 访问地址:"
echo "  首页：$DOMAIN/"
echo "  五一推荐：$DOMAIN/#mayday"
echo "  数据文件：$DATA_URL"
echo ""
