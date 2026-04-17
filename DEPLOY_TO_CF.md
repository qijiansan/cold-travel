# 🚀 部署到 Cloudflare Pages - 快速指南

**数据已准备好**: `frontend/dist/may-day-data.json` (39KB)

---

## 📋 部署步骤（2 选 1）

### 方案 1: Cloudflare Dashboard 手动上传（推荐，5 分钟）

#### 步骤 1: 打开 Dashboard
访问：https://dash.cloudflare.com/

#### 步骤 2: 进入项目
Workers & Pages → **cold-travel-prod**

#### 步骤 3: 创建新部署
1. 点击 **Deployments** 标签
2. 点击 **Create new deployment**
3. 选择 **Manual upload**

#### 步骤 4: 上传文件
上传 `frontend/dist/` 目录的所有文件：
```
dist/
├── may-day-data.json    ← 新增的五一数据 ⭐
├── index.html
├── assets/
├── manifest.json
└── ...
```

#### 步骤 5: 等待部署
约 1-2 分钟后完成

---

### 方案 2: 使用 wrangler CLI（如果你有）

```bash
# 安装 wrangler
npm install -g wrangler --registry=https://registry.npmmirror.com

# 登录
wrangler login

# 部署
cd ~/cold-travel/frontend
wrangler pages deploy dist --project-name=cold-travel-prod --commit-dirty=true
```

---

## ✅ 验证部署

部署完成后，访问：

1. **网站首页**: https://travel.3tree.top
2. **数据文件**: https://travel.3tree.top/may-day-data.json
3. **验证数据加载**: 打开浏览器 DevTools → Network → 刷新页面

---

## 📊 数据文件内容

`may-day-data.json` 包含：

```json
[
  {
    "name_cn": "长春",
    "normal_price": 303,
    "holiday_price": 258,
    "premium_rate": -14.9,
    "recommend_level": 5,
    "recommend_reason": "超值！五一比平时还便宜"
  },
  // ... 共 68 个城市
]
```

---

## 🎯 集成到网站

### 前端调用示例

```javascript
// 加载五一数据
fetch('/may-day-data.json')
  .then(r => r.json())
  .then(data => {
    // 筛选推荐城市
    const recommended = data.filter(c => c.recommend_level >= 4);
    // 渲染到页面
    renderRecommendations(recommended);
  });
```

### 添加到首页

在 `HomePage.tsx` 中添加：

```tsx
useEffect(() => {
  fetch('/may-day-data.json')
    .then(r => r.json())
    .then(data => {
      setMayDayData(data);
      // 显示 Top 10 冷门推荐
      setTop10(data.slice(0, 10));
    });
}, []);
```

---

## 📞 部署完成后

告诉我部署状态，我会帮你：

1. ✅ 验证数据是否正确加载
2. ✅ 检查前端是否正常显示
3. ✅ 生成发布文案（公众号/小红书）

---

**现在就去 Dashboard 上传吧！5 分钟搞定！** 🚀
