#!/bin/bash

# Cold Travel 一键部署脚本
# 用法：bash deploy-quick.sh

set -e

echo "🚀 Cold Travel 一键部署脚本"
echo "=============================="
echo ""

cd ~/cold-travel/frontend

# Step 1: 安装依赖
echo "📦 Step 1: 安装依赖..."
npm install
echo "✅ 依赖安装完成"
echo ""

# Step 2: 构建
echo "🔨 Step 2: 构建生产版本..."
npm run build
echo "✅ 构建完成"
echo ""

# Step 3: 验证构建产物
echo "🔍 Step 3: 验证构建产物..."
echo ""

# 检查关键文件
if [ -f "dist/_routes.json" ]; then
    echo "✅ _routes.json 存在"
    echo "   内容预览:"
    cat dist/_routes.json | head -5
else
    echo "❌ _routes.json 不存在！"
    exit 1
fi

echo ""

if [ -f "dist/sw.js" ]; then
    echo "✅ sw.js 存在 (Vite PWA 生成)"
    echo "   文件大小：$(wc -c < dist/sw.js) bytes"
else
    echo "❌ sw.js 不存在！"
    exit 1
fi

echo ""

if [ -f "dist/manifest.json" ]; then
    echo "✅ manifest.json 存在"
else
    echo "❌ manifest.json 不存在！"
    exit 1
fi

echo ""

# 列出生成的文件
echo "📂 dist/ 目录内容:"
ls -lh dist/ | tail -20
echo ""

# Step 4: 部署
echo "🌐 Step 4: 部署到 Cloudflare Pages..."
echo ""
echo "请选择部署方式:"
echo "1) 使用 wrangler CLI (如果已安装)"
echo "2) 通过 Cloudflare Dashboard 手动上传"
echo ""
read -p "选择 (1/2): " deploy_method

if [ "$deploy_method" = "1" ]; then
    if command -v wrangler &> /dev/null; then
        echo "✨ 使用 wrangler 部署..."
        wrangler pages deploy dist --project-name=cold-travel-prod --commit-dirty=true
        echo ""
        echo "✅ 部署成功！"
        echo ""
        echo "🌐 访问：https://travel.3tree.top"
        echo ""
        
        # Step 5: 验证
        echo "🔍 Step 5: 验证部署..."
        echo ""
        echo "请手动验证以下内容:"
        echo "1. 访问 https://travel.3tree.top - 页面正常加载"
        echo "2. 访问 https://travel.3tree.top/api/health - 应返回 JSON"
        echo "3. 访问 https://travel.3tree.top/sw.js - 应返回 Service Worker"
        echo ""
        echo "或者运行以下命令验证:"
        echo "  curl https://travel.3tree.top/api/health"
        echo ""
    else
        echo "❌ wrangler 未安装"
        echo ""
        echo "请手动安装 wrangler:"
        echo "  npm install -g wrangler"
        echo ""
        echo "或者选择方式 2：通过 Dashboard 上传"
    fi
else
    echo ""
    echo "📋 Dashboard 部署步骤:"
    echo ""
    echo "1. 访问 https://dash.cloudflare.com"
    echo "2. 进入 Workers & Pages → cold-travel-prod"
    echo "3. 点击 Deployments 标签"
    echo "4. 点击 Create new deployment"
    echo "5. 选择 Manual upload"
    echo "6. 上传 dist/ 目录的所有文件"
    echo "7. 等待部署完成"
    echo ""
    echo "💡 dist/ 目录位置：$(pwd)/dist"
    echo ""
fi

echo ""
echo "=============================="
echo "✅ 部署流程完成！"
echo "=============================="
echo ""
echo "📊 部署检查清单:"
echo "  [ ] 网站正常访问"
echo "  [ ] API 路由正常 (/api/health 返回 JSON)"
echo "  [ ] Service Worker 注册成功"
echo "  [ ] PWA 安装提示显示"
echo ""
echo "详细验证指南：docs/DEPLOYMENT_CHECKLIST.md"
echo ""
