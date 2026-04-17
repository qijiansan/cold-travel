# 🚀 Cold Travel 超简单部署指南

**由于 WSL2 环境没有 npm，请按以下步骤手动部署**

---

## 方案 1: 使用 GitHub Actions 自动部署（推荐⭐）

如果你的项目在 GitHub 上，可以设置自动部署：

### 步骤 1: 创建 GitHub Actions 工作流

在项目根目录创建 `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Cloudflare Pages

on:
  push:
    branches: [ master ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
      
      - name: Install dependencies
        run: |
          cd frontend
          npm ci
      
      - name: Build
        run: |
          cd frontend
          npm run build
      
      - name: Verify build
        run: |
          ls -la frontend/dist/
          cat frontend/dist/_routes.json
      
      - name: Deploy to Cloudflare Pages
        uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CF_API_TOKEN }}
          accountId: ${{ secrets.CF_ACCOUNT_ID }}
          command: pages deploy frontend/dist --project-name=cold-travel-prod --commit-dirty=true
```

### 步骤 2: 配置 GitHub Secrets

在 GitHub 仓库设置中添加：
- `CF_API_TOKEN`: 你的 Cloudflare API Token
- `CF_ACCOUNT_ID`: `785aca97072f2ba71c45476c35d287d5`

### 步骤 3: 推送代码

```bash
cd ~/cold-travel
git add .
git commit -m "feat: PWA + SEO + 移动端优化 (v1.1.0)"
git push
```

GitHub Actions 会自动构建和部署！

---

## 方案 2: 本地手动部署（快速）

### 在本地电脑（Windows/Mac）执行：

```bash
# 1. 克隆项目（如果还没有）
git clone https://github.com/qijiansan/cold-travel.git
cd cold-travel/frontend

# 2. 安装依赖
npm install

# 3. 构建
npm run build

# 4. 验证构建
ls dist/_routes.json dist/sw.js dist/manifest.json

# 5. 部署（需要 wrangler）
npm install -g wrangler
wrangler pages deploy dist --project-name=cold-travel-prod --commit-dirty=true
```

---

## 方案 3: Cloudflare Dashboard 手动上传（无需命令行）

### 步骤 1: 在本地构建

在**有 npm 的电脑**上：
```bash
cd ~/cold-travel/frontend
npm install
npm run build
```

### 步骤 2: 打包 dist 目录

```bash
cd ~/cold-travel/frontend
zip -r dist.zip dist/
```

### 步骤 3: 上传到 Cloudflare

1. 访问 https://dash.cloudflare.com
2. 进入 **Workers & Pages** → **cold-travel-prod**
3. 点击 **Deployments** 标签
4. 点击 **Create new deployment**
5. 选择 **Manual upload**
6. 上传 `dist/` 目录的所有文件（或上传 dist.zip 后解压）
7. 等待部署完成（约 1-2 分钟）

---

## 方案 4: 使用远程服务器（你有服务器！）

你有一个远程服务器 `www.3tree.top`，可以在上面部署：

### 步骤 1: SSH 登录服务器

```bash
ssh root@www.3tree.top
# 密码：QJS1029@
```

### 步骤 2: 在服务器上安装 Node.js

```bash
# 使用 nvm 安装 Node.js 20
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install 20
nvm use 20
```

### 步骤 3: 克隆项目并构建

```bash
cd ~
git clone https://github.com/qijiansan/cold-travel.git
cd cold-travel/frontend
npm install
npm run build
```

### 步骤 4: 部署到 CF Pages

```bash
npm install -g wrangler
wrangler login
wrangler pages deploy dist --project-name=cold-travel-prod --commit-dirty=true
```

---

## ✅ 部署后验证

无论使用哪个方案，部署后都要验证：

### 1. API 验证
```bash
curl https://travel.3tree.top/api/health
# 应该返回 JSON，不是 HTML
```

### 2. Service Worker 验证
```bash
curl https://travel.3tree.top/sw.js
# 应该返回 Vite PWA 生成的 SW
```

### 3. _routes.json 验证
```bash
curl https://travel.3tree.top/_routes.json
# 应该返回 JSON 配置
```

### 4. 浏览器验证
1. 访问 https://travel.3tree.top
2. 打开 DevTools → Application → Service Workers
3. 检查状态是否为 "Activated and running"
4. 等待 30 秒，应该显示 PWA 安装提示

---

## 📊 推荐方案对比

| 方案 | 难度 | 时间 | 推荐度 |
|------|------|------|--------|
| GitHub Actions | ⭐ | 5 分钟 | ⭐⭐⭐⭐⭐ |
| 本地手动部署 | ⭐⭐ | 10 分钟 | ⭐⭐⭐⭐ |
| Dashboard 上传 | ⭐⭐⭐ | 15 分钟 | ⭐⭐⭐ |
| 远程服务器 | ⭐⭐⭐ | 20 分钟 | ⭐⭐⭐⭐ |

**最推荐**: GitHub Actions（一次配置，以后自动部署）

---

## 🎯 立即执行（推荐方案 4）

既然你有远程服务器，这是最快的方案：

```bash
# 1. SSH 登录
ssh root@www.3tree.top

# 2. 安装 Node.js（如果还没有）
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install 20

# 3. 克隆和构建
cd ~
git clone https://github.com/qijiansan/cold-travel.git
cd cold-travel/frontend
npm install
npm run build

# 4. 部署
npm install -g wrangler
wrangler login
wrangler pages deploy dist --project-name=cold-travel-prod --commit-dirty=true
```

---

**选择哪个方案？告诉我，我可以帮你准备具体的命令！**
