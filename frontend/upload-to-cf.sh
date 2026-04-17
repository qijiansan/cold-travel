#!/bin/bash
# 使用 wrangler 直接上传

export CLOUDFLARE_API_TOKEN="Y_3vIfKbqzD6x0ySsH1lY79SNNg0x0A6"
export CLOUDFLARE_ACCOUNT_ID="785aca97072f2ba71c45476c35d287d5"

echo "🚀 上传到 Cloudflare Pages..."
npx wrangler pages deploy dist \
  --project-name=cold-travel-prod \
  --commit-dirty=true \
  --message="数据校准 + 透明标注"
