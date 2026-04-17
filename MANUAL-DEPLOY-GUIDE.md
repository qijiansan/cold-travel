# 📦 Cloudflare Pages 手动部署指南

**原因**: API Token 认证失败，需要手动上传

---

## 🚀 部署步骤（2 分钟）

### 方法 1: 直接上传 dist 目录（推荐）

1. **打开 Cloudflare Dashboard**
   - 访问：https://dash.cloudflare.com/
   - 登录你的账号

2. **进入 Pages 项目**
   - 左侧菜单：Workers & Pages
   - 找到：`cold-travel-prod`
   - 点击进入

3. **创建新部署**
   - 点击 "Deployments" 标签
   - 点击 "Create new deployment" 或 "New deployment" 按钮

4. **上传文件**
   - 选择 "Manual upload"（手动上传）
   - 拖拽或选择目录：`~/cold-travel/frontend/dist/`
   - 或者上传打包文件：`~/cold-travel/deploy-package.tar.gz`

5. **等待部署**
   - 上传需要 1-2 分钟
   - 部署完成后会自动生效

6. **验证**
   - 访问：https://travel.3tree.top/
   - 检查五一推荐页面
   - 查看数据说明框是否显示

---

### 方法 2: 使用 Git 推送（如果已配置）

如果 Cloudflare Pages 已配置 Git 自动部署：

```bash
cd ~/cold-travel
git push origin main
```

部署会自动触发，等待 2-3 分钟即可。

---

## ✅ 验证清单

部署完成后，检查以下内容：

### 1. 数据说明框
打开 https://travel.3tree.top/#mayday

应该看到蓝色说明框：
```
📊 数据说明

价格数据：基于城市等级模型和历史溢价率估算（误差范围 ±15%）
热度数据：参考百度迁徙、马蜂窝游记等公开数据
使用建议：仅供参考，实际价格请以携程/美团实时查询为准
```

### 2. 平遥数据
访问 https://travel.3tree.top/may-day-data.json

搜索 "pingyao"，应该看到：
```json
{
  "name_cn": "平遥古城",
  "normal_price": 312,
  "holiday_price": 547,
  "premium_rate": 75.3,
  ...
}
```

**涨幅应该是 +75.3%**（不再是 -4.5%）

### 3. Top 5 推荐
页面显示的 Top 5 应该是：
1. 北海：+16.9%
2. 延吉：+21.4%
3. 呼和浩特：+24.9%
4. 西宁：+24.9%
5. 长春：+25.1%

---

## 📁 文件位置

**部署包**: `~/cold-travel/deploy-package.tar.gz` (367KB)

**dist 目录**: `~/cold-travel/frontend/dist/`

包含：
- index.html
- may-day-data.json (48KB)
- assets/ (JS/CSS 文件)
- manifest.json (PWA)
- sw.js (Service Worker)

---

## 🔧 如果遇到问题

### 问题 1: CDN 缓存
如果看到的是旧数据，等待 2-3 分钟或强制刷新：
- Chrome: Ctrl+Shift+R (Windows) 或 Cmd+Shift+R (Mac)
- 或清除浏览器缓存

### 问题 2: 上传失败
检查：
- 网络连接
- 文件大小（应该<50MB）
- 文件格式（应该是 dist 目录或 tar.gz 包）

### 问题 3: 部署后 404
检查：
- 是否上传了正确的目录（dist/）
- index.html 是否在根目录

---

## 📞 需要帮助？

如果部署遇到问题：
1. 截图错误信息
2. 发送到 Feishu
3. 我会帮你解决

---

**预计耗时**: 2-3 分钟  
**难度**: ⭐⭐☆☆☆（简单）
