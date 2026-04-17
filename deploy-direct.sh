#!/bin/bash

# 直接上传到 Cloudflare Pages API

ACCOUNT_ID="785aca97072f2ba71c45476c35d287d5"
PROJECT_NAME="cold-travel-prod"
API_TOKEN="Y_3vIfKbqzD6x0ySsH1lY79SNNg0x0A6"

cd ~/cold-travel/frontend/dist

echo "📦 打包文件..."
tar -czf /tmp/deploy.tar.gz .

echo "🚀 上传到 Cloudflare Pages..."

# 创建部署
DEPLOYMENT=$(curl -s -X POST \
  "https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/pages/projects/${PROJECT_NAME}/deployments" \
  -H "Authorization: Bearer ${API_TOKEN}" \
  -H "Content-Type: application/json" \
  --data-binary @/tmp/deploy.tar.gz)

echo "$DEPLOYMENT" | python3 -m json.tool

echo ""
echo "✅ 部署完成！"
echo "访问：https://travel.3tree.top/"
