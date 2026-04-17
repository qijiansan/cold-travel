# 🚀 Cold Travel 快速参考

## ⚡ 一键命令

```bash
# 开发模式
cd ~/cold-travel/frontend && npm run dev

# 构建生产版本
cd ~/cold-travel/frontend && npm run build

# 部署到 Cloudflare Pages
cd ~/cold-travel && ./scripts/deploy.sh deploy

# 查看优化文档
cat ~/cold-travel/docs/OPTIMIZATION_SUMMARY.md

# 查看 CF Pages 部署指南
cat ~/cold-travel/docs/CF_PAGES_DEPLOYMENT.md
```

---

## 新增组件

### PWAInstallPrompt
```tsx
// 自动显示 PWA 安装提示（30 秒后）
// 位置：App.tsx 底部
// 特性：本地存储记忆，一键安装
```

### SEO
```tsx
// 使用示例
<SEO
  title="页面标题"
  description="页面描述"
  keywords="关键词 1，关键词 2"
  canonical="https://travel.3tree.top/#/page"
/>
```

---

## 新增 CSS 类

### 移动端优化
```css
.touch-target      /* 最小 44x44px 点击区域 */
.no-double-tap     /* 禁用双击缩放 */
.safe-area         /* iOS 安全区域 */
.pb-safe           /* 底部安全填充 */
.hide-scrollbar    /* 隐藏滚动条 */
```

### 动画
```css
.animate-slide-up  /* 上滑入场 */
.animate-fade-in   /* 淡入 */
.animate-pulse-subtle /* 微脉冲 */
```

---

## 缓存策略

| 资源类型 | 策略 | 缓存时长 |
|---------|------|----------|
| 字体 | CacheFirst | 1 年 |
| 图片 | CacheFirst | 30 天 |
| API | NetworkFirst | 1 天 |
| HTML/JS/CSS | 默认 | 版本控制 |

---

## 验证清单

### 部署后验证
```bash
# 1. 访问网站
https://travel.3tree.top

# 2. 检查 PWA
DevTools → Application → Service Workers

# 3. 测试 SEO
https://search.google.com/test/rich-results

# 4. 性能测试
DevTools → Lighthouse → Run audit
```

---

## 文件位置

```
cold-travel/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── PWAInstallPrompt.tsx  ← 新增
│   │   │   └── SEO.tsx               ← 新增
│   │   └── pages/
│   │       ├── HomePage.tsx          ← 更新
│   │       └── SearchPage.tsx        ← 更新
│   ├── vite.config.ts                ← 更新
│   └── package.json                  ← 更新
├── docs/
│   ├── OPTIMIZATION_COMPLETE.md      ← 详细报告
│   ├── OPTIMIZATION_SUMMARY.md       ← 总结
│   ├── ACCEPTANCE_TEST.md            ← 测试清单
│   └── IMPROVEMENT_PLAN.md           ← 优化计划
└── scripts/
    └── deploy.sh                     ← 部署脚本
```

---

## 依赖版本

```json
{
  "vite-plugin-pwa": "^0.20.0",
  "workbox-window": "^7.3.0",
  "lucide-react": "^0.460.0"
}
```

---

## 关键配置

### vite.config.ts
```typescript
VitePWA({
  registerType: 'autoUpdate',
  manifest: { /* ... */ },
  workbox: {
    runtimeCaching: [ /* ... */ ]
  }
})
```

### SEO 组件
```tsx
<SEO
  title="标题"
  description="描述"
  canonical="URL"
  noIndex={false}
/>
```

---

## 目标评分

| Lighthouse | 目标 |
|-----------|------|
| Performance | ≥90 |
| SEO | ≥90 |
| PWA | ≥90 |
| Accessibility | ≥90 |

---

**最后更新**: 2026-04-16  
**版本**: v1.1.0
