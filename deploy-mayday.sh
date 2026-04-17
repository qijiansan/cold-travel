#!/bin/bash

# ============================================================
# Cold Travel - 五一推荐功能部署脚本
# 用途：快速构建并部署到 Cloudflare Pages
# ============================================================

set -e

echo "🚀 Cold Travel 五一推荐功能部署脚本"
echo "======================================"
echo ""

# 1. 检查 Node.js
echo "📦 检查 Node.js..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装 Node.js"
    exit 1
fi
echo "✅ Node.js 版本：$(node --version)"

# 2. 进入前端目录
echo ""
echo "📁 进入前端目录..."
cd ~/cold-travel/frontend

# 3. 安装依赖（如果需要）
if [ ! -d "node_modules" ]; then
    echo "📦 安装依赖..."
    npm install --registry=https://registry.npmmirror.com
fi

# 4. 构建
echo ""
echo "🔨 开始构建..."
npx vite build

# 5. 验证构建结果
echo ""
echo "✅ 验证构建结果..."
if [ -f "dist/may-day-data.json" ]; then
    echo "✅ 数据文件存在：dist/may-day-data.json"
    ls -lh dist/may-day-data.json
else
    echo "❌ 数据文件缺失！"
    exit 1
fi

if [ -f "dist/index.html" ]; then
    echo "✅ 主页面存在：dist/index.html"
else
    echo "❌ 主页面缺失！"
    exit 1
fi

# 6. 显示部署选项
echo ""
echo "======================================"
echo "🎉 构建完成！"
echo "======================================"
echo ""
echo "📂 构建输出目录：~/cold-travel/frontend/dist/"
echo "📊 总大小：$(du -sh dist | cut -f1)"
echo ""
echo "🚀 部署选项："
echo ""
echo "  方式 1: 手动上传（推荐）"
echo "  1. 访问 https://dash.cloudflare.com/"
echo "  2. Workers & Pages → cold-travel-prod → Deployments"
echo "  3. 点击 'Create new deployment' → 上传 dist/ 目录"
echo ""
echo "  方式 2: 使用 wrangler"
echo "  wrangler pages deploy dist --project-name=cold-travel-prod --commit-dirty=true"
echo ""
echo "🌐 访问地址："
echo "  首页：https://travel.3tree.top/"
echo "  五一推荐：https://travel.3tree.top/#mayday"
echo ""
echo "📝 详细文档：docs/MAYDAY-DEPLOYMENT-2026-04-17.md"
echo ""
