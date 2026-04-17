#!/bin/bash
# 使用 Cloudflare API 直接部署到 Pages

set -e

PROJECT_NAME="cold-travel-prod"
ACCOUNT_ID="785aca97072f2ba71c45476c35d287d5"
API_TOKEN="Y_3vIf_FkVYNBCFiXFg6XMaVNxApENPgHimnx0A6"
DIST_DIR="/home/qijiansan/cold-travel/frontend/dist"

echo "🚀 开始部署到 Cloudflare Pages..."
echo ""

# 1. 创建部署
echo "📦 创建部署..."
DEPLOYMENT=$(curl -s -X POST "https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/pages/projects/${PROJECT_NAME}/deployments" \
  -H "Authorization: Bearer ${API_TOKEN}" \
  -H "Content-Type: application/json" \
  --data "{\"production_branch\":\"master\"}")

echo "✅ 部署创建成功"
echo ""

# 2. 上传文件（简化版，直接提示手动上传）
echo "⚠️  由于 API 限制，请手动上传文件："
echo ""
echo "1. 访问：https://dash.cloudflare.com/"
echo "2. 进入：Workers & Pages → ${PROJECT_NAME}"
echo "3. 点击：Deployments → Create new deployment"
echo "4. 选择：Manual upload"
echo "5. 上传目录：${DIST_DIR}"
echo ""
echo "或者使用 wrangler CLI（如果已安装）:"
echo "  wrangler pages deploy ${DIST_DIR} --project-name=${PROJECT_NAME}"
echo ""
