#!/bin/bash

# Cold Travel 快速部署脚本
# 用法：./deploy.sh [dev|build|deploy]

set -e

cd "$(dirname "$0")/../frontend"

echo "🚀 Cold Travel 部署脚本"
echo "========================"
echo ""

case "${1:-dev}" in
  dev)
    echo "📦 启动开发服务器..."
    npm install
    npm run dev
    ;;
  
  build)
    echo "🔨 构建生产版本..."
    npm install
    npm run build
    echo "✅ 构建完成！输出目录：dist/"
    echo ""
    echo "预览构建结果：npm run preview"
    ;;
  
  deploy)
    echo "🌐 部署到 Cloudflare Pages..."
    npm install
    npm run build
    
    echo ""
    echo "准备部署..."
    wrangler pages deploy dist --project-name=cold-travel-prod --commit-dirty=true
    
    echo ""
    echo "✅ 部署成功！"
    echo "访问：https://travel.3tree.top"
    ;;
  
  *)
    echo "用法：$0 [dev|build|deploy]"
    echo ""
    echo "  dev      - 启动开发服务器"
    echo "  build    - 构建生产版本"
    echo "  deploy   - 部署到 Cloudflare Pages"
    exit 1
    ;;
esac
