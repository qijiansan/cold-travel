#!/bin/bash

# Cloudflare Pages API 部署

ACCOUNT_ID="785aca97072f2ba71c45476c35d287d5"
PROJECT_NAME="cold-travel-prod"
API_TOKEN="Y_3vIfKbqzD6x0ySsH1lY79SNNg0x0A6"

cd ~/cold-travel/frontend/dist

echo "📦 打包..."
tar -czf /tmp/cf-deploy.tar.gz .

echo "🚀 上传..."

# 第一步：创建部署
DEPLOY_RESULT=$(curl -s -X POST \
  "https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/pages/projects/${PROJECT_NAME}/deployments" \
  -H "Authorization: Bearer ${API_TOKEN}" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@/tmp/cf-deploy.tar.gz")

echo "$DEPLOY_RESULT" | python3 -m json.tool 2>/dev/null || echo "$DEPLOY_RESULT"

# 检查是否成功
if echo "$DEPLOY_RESULT" | grep -q '"success":true'; then
    echo ""
    echo "✅ 部署成功！"
    echo "访问：https://travel.3tree.top/"
else
    echo ""
    echo "❌ 部署失败，尝试其他方式..."
fi
