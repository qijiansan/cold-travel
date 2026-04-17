# ✅ Cloudflare Pages 部署检查清单

## 📋 部署前检查

### 1. 依赖安装
- [ ] `npm install` 成功完成
- [ ] `vite-plugin-pwa` 已安装
- [ ] `workbox-window` 已安装
- [ ] `lucide-react` 已安装

### 2. 构建验证
```bash
cd ~/cold-travel/frontend
npm run build
```

**检查输出文件**:
- [ ] `dist/sw.js` - Service Worker 文件 ✓
- [ ] `dist/workbox-*.js` - Workbox 库 ✓
- [ ] `dist/manifest.json` - PWA manifest ✓
- [ ] `dist/_routes.json` - CF 路由配置 ✓
- [ ] `dist/assets/*.js` - 打包的 JS 文件 ✓
- [ ] `dist/assets/*.css` - 打包的 CSS 文件 ✓

### 3. 配置文件检查

#### vite.config.ts
- [ ] `navigateFallback: undefined` ✓
- [ ] `navigateFallbackDenylist: [/^\/api\//]` ✓
- [ ] API 缓存策略：`NetworkFirst` ✓
- [ ] 静态资源缓存策略：`CacheFirst` ✓

#### _routes.json
- [ ] 包含 `/sw.js` 在 exclude 中 ✓
- [ ] 包含 `/workbox-*.js` 在 exclude 中 ✓
- [ ] 包含 `/manifest.json` 在 exclude 中 ✓
- [ ] API 路由：`/api/*` ✓

#### wrangler.toml
- [ ] `pages_build_output_dir = "./dist"` ✓
- [ ] D1 数据库配置正确 ✓
- [ ] 环境变量配置完整 ✓

---

## 🚀 部署执行

### 步骤 1: 备份当前版本（可选）
```bash
# 记录当前部署版本
wrangler pages deployment list --project-name=cold-travel-prod
```

### 步骤 2: 执行部署
```bash
cd ~/cold-travel
./scripts/deploy.sh deploy
```

**预期输出**:
```
🚀 Cold Travel 部署脚本
========================

🌐 部署到 Cloudflare Pages...
npm install...
npm run build...
✅ 构建完成！

准备部署...
✨ Success! Uploaded 100 assets...
✅ 部署成功！
访问：https://travel.3tree.top
```

### 步骤 3: 验证部署
```bash
# 检查部署状态
wrangler pages deployment list --project-name=cold-travel-prod
```

---

## ✅ 部署后验证

### 1. 网站访问测试
- [ ] https://travel.3tree.top 正常访问
- [ ] 页面加载无错误
- [ ] 地图正常显示
- [ ] API 请求正常

### 2. PWA 功能验证

#### Service Worker 注册
```
打开浏览器 DevTools → Application → Service Workers
```
- [ ] 状态：`Activated and running`
- [ ] Scope: `https://travel.3tree.top/`
- [ ] Update on reload: ✓ (可选)

#### 缓存验证
```
Application → Cache Storage
```
- [ ] `static-resources-cache` 存在
- [ ] `images-cache` 存在
- [ ] `api-cache` 存在
- [ ] 缓存中有资源

#### 离线测试
```
DevTools → Network → Offline
```
- [ ] 刷新页面，首页正常显示
- [ ] 已访问的页面可离线访问
- [ ] 未访问的页面显示离线提示

#### 安装测试
- [ ] 访问 30 秒后显示安装提示
- [ ] 点击"立即安装"弹出安装对话框
- [ ] 安装后以独立应用模式运行

### 3. SEO 验证

#### Meta 标签检查
```
DevTools → Elements → <head>
```
- [ ] `<title>` 包含页面名称
- [ ] `<meta name="description">` 存在
- [ ] `<meta property="og:title">` 存在
- [ ] `<link rel="canonical">` 存在

#### 结构化数据验证
- [ ] 访问 [Google Rich Results Test](https://search.google.com/test/rich-results)
- [ ] 输入 https://travel.3tree.top
- [ ] TravelAgency Schema 识别成功
- [ ] 无错误警告

### 4. 性能测试

#### Lighthouse
```
DevTools → Lighthouse → Run audit
```
**目标评分**:
- [ ] Performance: ≥90
- [ ] Accessibility: ≥90
- [ ] Best Practices: ≥90
- [ ] SEO: ≥90
- [ ] PWA: ≥90

#### Core Web Vitals
- [ ] FCP (First Contentful Paint): <1.8s
- [ ] LCP (Largest Contentful Paint): <2.5s
- [ ] CLS (Cumulative Layout Shift): <0.1
- [ ] TTI (Time to Interactive): <3.5s

### 5. 移动端测试

#### iOS Safari
- [ ] iPhone 访问正常
- [ ] 触摸区域 ≥44px
- [ ] 底部安全区域适配
- [ ] 字体大小适中

#### Android Chrome
- [ ] Android 访问正常
- [ ] 响应式布局正确
- [ ] 触摸交互流畅

---

## 🔍 故障排查

### 问题：构建失败

```bash
# 查看详细错误
npm run build 2>&1 | tail -50

# 清除缓存重试
rm -rf node_modules package-lock.json
npm install
npm run build
```

### 问题：Service Worker 未注册

```bash
# 检查构建输出
ls dist/sw.js
ls dist/workbox-*.js

# 检查 vite.config.ts
cat vite.config.ts | grep -A 5 "navigateFallback"
```

**解决**:
1. 清除浏览器缓存和 SW
2. 检查 vite.config.ts 配置
3. 重新构建部署

### 问题：API 请求失败

```javascript
// Console 检查
fetch('/api/health').then(r => r.json()).then(console.log)
```

**检查**:
- [ ] _routes.json 配置正确
- [ ] Workers 部署正常
- [ ] D1 数据库连接正常

### 问题：_routes.json 冲突

```bash
# 检查部署后的 _routes.json
curl https://travel.3tree.top/_routes.json
```

**解决**:
1. 确认 public/_routes.json 配置正确
2. 重新构建部署

---

## 📊 部署记录

| 日期 | 版本 | 部署人 | 状态 | 备注 |
|------|------|--------|------|------|
| 2026-04-16 | v1.1.0 | | ⏳ 待部署 | PWA + SEO + 移动端优化 |

---

## 🎯 成功标准

部署成功当且仅当：

- ✅ 网站正常访问 (HTTPS)
- ✅ Service Worker 激活
- ✅ 离线可访问核心页面
- ✅ Lighthouse PWA ≥90
- ✅ Lighthouse SEO ≥90
- ✅ 移动端体验流畅
- ✅ 结构化数据验证通过

---

**检查清单版本**: 1.0  
**适用环境**: Cloudflare Pages + Workers  
**最后更新**: 2026-04-16
