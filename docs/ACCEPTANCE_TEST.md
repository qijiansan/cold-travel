# Cold Travel 验收测试清单

## PWA 测试

### 1. Service Worker 注册
- [ ] 打开 https://travel.3tree.top
- [ ] F12 → Application → Service Workers
- [ ] 状态应显示 "Activated and running"
- [ ] 缓存存储中应包含以下缓存：
  - [ ] `offline-v1`
  - [ ] `google-fonts-cache`
  - [ ] `images-cache`
  - [ ] `api-cache`

### 2. 离线功能
- [ ] 打开 DevTools → Network
- [ ] 选择 "Offline"
- [ ] 刷新页面
- [ ] 验证：
  - [ ] 首页可正常访问
  - [ ] 已缓存的页面可访问
  - [ ] 未访问过的页面显示离线提示

### 3. 安装到主屏幕
- [ ] 访问网站 30 秒后显示安装提示
- [ ] 点击 "稍后再说" 后不再显示（本地存储记录）
- [ ] 点击 "立即安装" 弹出浏览器安装对话框
- [ ] 安装后：
  - [ ] 应用图标正确显示
  - [ ] 应用名称为 "冷门旅行"
  - [ ] 以独立应用模式打开（无浏览器 UI）

### 4. 自动更新
- [ ] 修改代码并重新部署
- [ ] 刷新页面
- [ ] Service Worker 应自动检测并更新
- [ ] 新版本加载后功能正常

---

## SEO 测试

### 1. Meta 标签验证
- [ ] 首页 Title: "首页 | 冷门旅行 - 发现小众旅行目的地"
- [ ] 首页 Description 包含关键词
- [ ] 搜索页 Title: "搜索目的地 | 冷门旅行 - 发现小众旅行目的地"
- [ ] 每个页面有独立的 Canonical URL

### 2. 结构化数据
- [ ] 访问 [Google Rich Results Test](https://search.google.com/test/rich-results)
- [ ] 输入 https://travel.3tree.top
- [ ] 验证通过：
  - [ ] TravelAgency Schema 识别成功
  - [ ] 无错误警告
  - [ ] 所有必填字段完整

### 3. Open Graph 分享
- [ ] 复制链接到微信
- [ ] 分享卡片显示：
  - [ ] 标题：冷门旅行 - 发现小众旅行目的地
  - [ ] 描述：探索中国 100+ 个小众旅行目的地
  - [ ] 图片：og-image.jpg

### 4. robots.txt 和 sitemap
- [ ] 访问 https://travel.3tree.top/robots.txt
- [ ] 验证允许搜索引擎爬取
- [ ] 生成 sitemap.xml（后续优化）

---

## 移动端测试

### 1. iOS Safari
- [ ] iPhone 打开网站
- [ ] 验证：
  - [ ] 字体大小适中，无需缩放
  - [ ] 按钮点击区域 ≥ 44x44px
  - [ ] 底部内容不被 Home Indicator 遮挡
  - [ ] 输入框聚焦时不自动放大
  - [ ] 地图可正常缩放和拖拽

### 2. Android Chrome
- [ ] Android 手机打开网站
- [ ] 验证：
  - [ ] 响应式布局正常
  - [ ] 触摸交互流畅
  - [ ] 滚动无卡顿
  - [ ] 弹窗可正常关闭

### 3. 响应式断点
- [ ] 320px (iPhone SE) - 布局正常
- [ ] 375px (iPhone 12/13) - 布局正常
- [ ] 414px (iPhone 14 Pro Max) - 布局正常
- [ ] 768px (iPad) - 布局正常
- [ ] 1024px (Desktop) - 布局正常

### 4. 触摸优化
- [ ] 所有按钮有 `.touch-target` 类
- [ ] 无双击缩放问题
- [ ] 长按无文本选择（除文字内容外）
- [ ] 滑动流畅无阻塞

---

## 性能测试

### Lighthouse 测试
- [ ] 打开 Chrome DevTools → Lighthouse
- [ ] 选择：Performance, Accessibility, Best Practices, SEO, PWA
- [ ] 运行测试
- [ ] 目标评分：
  - [ ] Performance: ≥ 90
  - [ ] Accessibility: ≥ 90
  - [ ] Best Practices: ≥ 90
  - [ ] SEO: ≥ 90
  - [ ] PWA: ≥ 90

### Core Web Vitals
- [ ] First Contentful Paint (FCP): < 1.8s
- [ ] Largest Contentful Paint (LCP): < 2.5s
- [ ] Time to Interactive (TTI): < 3.5s
- [ ] Cumulative Layout Shift (CLS): < 0.1
- [ ] Total Blocking Time (TBT): < 200ms

---

## 功能测试

### 1. 首页
- [ ] 地图正常加载
- [ ] 城市散点显示正确
- [ ] 热度颜色分级正确
- [ ] 点击城市显示详情弹窗
- [ ] 搜索功能正常
- [ ] 筛选面板正常

### 2. 搜索页
- [ ] 关键词搜索正常
- [ ] 省份筛选正常
- [ ] 热度等级筛选正常
- [ ] 标签筛选正常
- [ ] 排序功能正常
- [ ] 加载更多功能正常

### 3. 详情页
- [ ] 城市信息完整显示
- [ ] 图片正常加载
- [ ] 收藏按钮功能正常
- [ ] 返回按钮正常

### 4. 用户功能
- [ ] 注册功能正常
- [ ] 登录功能正常
- [ ] JWT 认证正常
- [ ] 收藏功能正常
- [ ] 行程创建/编辑正常

---

## 浏览器兼容性

### 桌面浏览器
- [ ] Chrome (最新)
- [ ] Firefox (最新)
- [ ] Safari (最新)
- [ ] Edge (最新)

### 移动浏览器
- [ ] iOS Safari (iOS 14+)
- [ ] Chrome (Android 10+)
- [ ] Samsung Internet
- [ ]微信内置浏览器

---

## 回归测试

### 已有功能
- [ ] 地图热力图正常
- [ ] 城市榜单正常
- [ ] 节假日选择器正常
- [ ] 出发地选择器正常
- [ ] 行程规划功能正常
- [ ] 收藏管理功能正常

---

## 测试报告模板

```markdown
## 测试报告

**测试日期**: YYYY-MM-DD
**测试人员**: [姓名]
**测试环境**: [设备/浏览器]

### 通过率
- PWA: X/Y ✅
- SEO: X/Y ✅
- 移动端：X/Y ✅
- 性能：X/Y ✅
- 功能：X/Y ✅

### 发现的问题
1. [问题描述]
   - 严重程度：高/中/低
   - 复现步骤：...
   - 预期结果：...

### 备注
[其他说明]
```

---

**最后更新**: 2026-04-16
