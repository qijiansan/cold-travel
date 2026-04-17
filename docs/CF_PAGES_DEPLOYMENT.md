# Cloudflare Pages PWA 部署指南

## ⚠️ 重要说明

你的项目部署在 **Cloudflare Pages + Workers** 环境，PWA 配置需要特殊处理以避免与 CF 路由冲突。

---

## 📋 已完成的适配配置

### 1. vite.config.ts 调整

```typescript
VitePWA({
  registerType: 'autoUpdate',
  workbox: {
    // ⚠️ 关键配置
    navigateFallback: undefined,  // 不使用 navigateFallback，避免与 CF Pages 路由冲突
    navigateFallbackDenylist: [/^\/api\//],  // API 请求不走 Service Worker
    
    // 缓存策略
    runtimeCaching: [
      {
        urlPattern: /^\/api\//i,  // API 请求
        handler: 'NetworkFirst',   // 优先网络，失败时用缓存
        options: {
          cacheName: 'api-cache',
          maxAgeSeconds: 60 * 60 * 24  // 1 天
        }
      },
      {
        urlPattern: /\.[js|css|woff2|woff]$/i,  // 静态资源
        handler: 'CacheFirst',  // 优先缓存
        options: {
          cacheName: 'static-resources-cache',
          maxAgeSeconds: 60 * 60 * 24 * 365  // 1 年
        }
      }
    ]
  }
})
```

### 2. _routes.json 更新

```json
{
  "version": 1,
  "include": ["/api/*"],
  "exclude": [
    "/assets/*",
    "/vite.svg",
    "/icon-*.png",
    "/manifest.json",
    "/sw.js",        // ← Service Worker 文件
    "/workbox-*.js"  // ← Workbox 库文件
  ]
}
```

**作用**: 确保 Service Worker 相关文件不会被路由到 Workers API

---

## 🚀 部署步骤

### 方法 1: 使用部署脚本

```bash
cd ~/cold-travel
./scripts/deploy.sh deploy
```

### 方法 2: 手动部署

```bash
cd ~/cold-travel/frontend

# 1. 安装依赖（首次需要）
npm install

# 2. 构建（会生成 sw.js 和 manifest.json）
npm run build

# 3. 检查生成的文件
ls dist/*.js dist/manifest.json 2>/dev/null

# 4. 部署到 Cloudflare Pages
wrangler pages deploy dist --project-name=cold-travel-prod --commit-dirty=true
```

---

## ✅ 验证清单

### 1. 构建后检查

```bash
# 检查是否生成了 Service Worker 文件
ls dist/sw.js
ls dist/workbox-*.js
ls dist/manifest.json

# 检查 _routes.json 是否正确
cat dist/_routes.json
```

**预期输出**:
```
dist/sw.js          ✓ 存在
dist/workbox-*.js   ✓ 存在
dist/manifest.json  ✓ 存在
```

### 2. 部署后验证

访问 https://travel.3tree.top

**浏览器 DevTools 检查**:
1. F12 → Application → Service Workers
   - 状态：`Activated and running`
   - Scope: `https://travel.3tree.top/`

2. Application → Cache Storage
   - `static-resources-cache` - JS/CSS 缓存
   - `images-cache` - 图片缓存
   - `api-cache` - API 响应缓存

3. Network 面板
   - 刷新页面，查看 sw.js 加载状态码：`200`
   - 断网刷新，查看缓存是否生效

### 3. 功能测试

| 测试项 | 操作 | 预期结果 |
|--------|------|----------|
| 离线访问 | 断网后刷新首页 | 页面正常显示 |
| 安装提示 | 访问 30 秒后 | 显示安装弹窗 |
| API 缓存 | 断网后访问 API | 返回缓存数据 |
| 自动更新 | 重新部署后刷新 | SW 自动更新 |

---

## 🔧 故障排查

### 问题 1: Service Worker 未注册

**现象**: Application 面板看不到 Service Worker

**检查**:
```bash
# 查看构建输出
npm run build 2>&1 | grep -i "pwa\|service\|sw"
```

**解决**:
1. 确认 `vite.config.ts` 配置正确
2. 检查 `dist/sw.js` 是否存在
3. 清除浏览器缓存和 SW

### 问题 2: API 请求失败

**现象**: 断网后 API 调用报错

**检查**:
```javascript
// 浏览器 Console 运行
caches.keys().then(keys => console.log(keys))
```

**解决**:
1. 确认 `navigateFallbackDenylist` 包含 `/api/`
2. 检查 API 缓存策略是否为 `NetworkFirst`

### 问题 3: 安装提示不显示

**现象**: 访问后不显示 PWA 安装提示

**可能原因**:
- 不是 HTTPS 环境（CF Pages 默认 HTTPS ✓）
- manifest.json 配置不完整
- Service Worker 未激活

**检查**:
```javascript
// Console 运行
window.matchMedia('(display-mode: standalone)').matches
```

### 问题 4: _routes.json 冲突

**现象**: Service Worker 文件返回 404

**解决**:
```bash
# 检查 _routes.json 排除规则
cat dist/_routes.json
```

确保包含：
```json
"exclude": ["/sw.js", "/workbox-*.js"]
```

---

## 📊 Cloudflare 缓存层级

```
用户请求
    ↓
┌─────────────────────────┐
│  Browser Cache          │  ← 浏览器缓存
│  (Service Worker)       │
└───────────┬─────────────┘
            ↓ (未命中)
┌─────────────────────────┐
│  Cloudflare Edge Cache  │  ← CF 边缘缓存
│  (CDN)                  │
└───────────┬─────────────┘
            ↓ (未命中)
┌─────────────────────────┐
│  Cloudflare Pages       │  ← 源站
│  (静态资源)             │
└───────────┬─────────────┘
            ↓ (API 请求)
┌─────────────────────────┐
│  Cloudflare Workers     │  ← API 后端
│  (Hono + D1)            │
└─────────────────────────┘
```

**优化策略**:
- 静态资源（JS/CSS/图片）：SW CacheFirst + CF CDN 缓存
- API 请求：SW NetworkFirst + 不经过 CF CDN
- HTML 页面：不缓存，每次获取最新版本

---

## 🎯 性能目标

| 指标 | 目标值 | 测量工具 |
|------|--------|----------|
| Lighthouse PWA | ≥90 | DevTools |
| SW 注册时间 | <1s | Performance |
| 离线可用性 | 100% | 手动测试 |
| 缓存命中率 | >80% | SW Console |

---

## 📝 更新日志

### v1.1.0 (2026-04-16)
- ✅ 适配 Cloudflare Pages 路由
- ✅ 更新 _routes.json 排除 SW 文件
- ✅ 调整缓存策略（API 使用 NetworkFirst）
- ✅ 移除 navigateFallback 避免冲突

---

## 🔗 相关文档

- [Cloudflare Pages 路由配置](https://developers.cloudflare.com/pages/platform/functions/routing/#create-a-file)
- [Vite PWA 插件文档](https://vite-pwa-org.netlify.app/)
- [Workbox 缓存策略](https://developers.google.com/web/tools/workbox/modules/workbox-strategies)

---

**最后更新**: 2026-04-16  
**部署环境**: Cloudflare Pages + Workers
