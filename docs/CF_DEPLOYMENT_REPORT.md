# 🔍 Cloudflare Pages 部署检查报告

**检查时间**: 2026-04-16 19:20 UTC  
**检查工具**: Cloudflare API  
**项目**: cold-travel-prod

---

## ✅ 项目基本信息

| 项目 | 值 |
|------|-----|
| **Project ID** | `ad419a67-3809-4af1-89a5-ffb848a3a6f6` |
| **项目名称** | `cold-travel-prod` |
| **自定义域名** | `https://travel.3tree.top` ✅ |
| **Pages 子域名** | `https://cold-travel-prod.pages.dev` |
| **生产分支** | `master` |
| **构建输出目录** | `dist` |
| **D1 数据库** | `145b866e-039a-456d-92d6-97526c750a7f` ✅ |

---

## 📊 当前部署状态

### 最新部署 (Production)

| 属性 | 值 |
|------|-----|
| **Deployment ID** | `9e1e41a9-f108-44ad-8854-d850f10ca43c` |
| **短 ID** | `9e1e41a9` |
| **环境** | `production` |
| **状态** | ✅ `success` |
| **部署时间** | 2026-04-15 04:29:10 UTC (昨天) |
| **部署 URL** | https://9e1e41a9.cold-travel-prod.pages.dev |
| **触发类型** | `ad_hoc` (手动部署) |
| **使用 Functions** | ❌ `false` |

### 环境变量

| 变量名 | 类型 | 值 |
|--------|------|-----|
| `ENVIRONMENT` | plain_text | `production` |
| `JWT_ACCESS_EXPIRY` | plain_text | `15m` |
| `JWT_ISSUER` | plain_text | `travel.3tree.top` |
| `JWT_REFRESH_EXPIRY` | plain_text | `7d` |
| `JWT_SECRET` | secret_text | `***` (加密) |

---

## ⚠️ 发现的问题

### 问题 1: 最新部署没有使用 Functions

**现象**:
```json
"uses_functions": false
```

**影响**:
- ⚠️ API 路由可能不工作
- ⚠️ `_routes.json` 可能被忽略

**原因**:
- 部署时没有检测到 Functions 代码
- 或者 `_routes.json` 配置不正确

### 问题 2: 之前的部署使用了 Functions

对比历史部署：

| 部署 ID | 时间 | uses_functions |
|--------|------|----------------|
| `9e1e41a9` | 2026-04-15 (最新) | ❌ `false` |
| `591b5e70` | 2026-04-14 | ✅ `true` |
| `5dc18c8f` | 2026-04-14 | ✅ `true` |

**分析**:
- 4 月 14 日的部署使用了 Functions (`uses_functions: true`)
- 4 月 15 日的最新部署**没有使用 Functions**
- 这解释了为什么 API 路由失败

### 问题 3: 构建配置

```json
"build_config": {
  "build_command": null,
  "destination_dir": "dist",
  "build_caching": null,
  "root_dir": null
}
```

**注意**:
- 没有自定义 `build_command`
- 使用默认构建流程
- 输出目录为 `dist`

---

## 🔍 部署历史对比

### 4 月 15 日部署 (当前)
```
Deployment: 9e1e41a9
Status: success ✅
uses_functions: false ❌
Commit: (empty)
Dirty: true
```

### 4 月 14 日部署 (之前)
```
Deployment: 591b5e70
Status: success ✅
uses_functions: true ✅
Commit: 3afa27a6f825bb9f1818ec37ecd7163e0972ecd2
Message: feat(frontend): 完成阶段二核心功能开发
Dirty: true
```

---

## 📋 根本原因分析

### API 路由失败的原因

1. **最新部署没有检测到 Functions**
   - 可能是因为 `dist/` 目录中没有 `_routes.json`
   - 或者 `_routes.json` 格式不正确
   - 或者没有 Functions 代码

2. **_routes.json 位置问题**
   - 文件应该在 `public/_routes.json`
   - 构建时应该复制到 `dist/_routes.json`
   - 如果文件不存在，CF Pages 不会使用 Functions

3. **部署方式问题**
   - 最新部署是 `ad_hoc` (手动)
   - 可能直接上传了构建产物，跳过了某些步骤

---

## 🚀 解决方案

### 方案 1: 检查并修复 _routes.json

```bash
# 1. 确认文件位置
ls ~/cold-travel/frontend/public/_routes.json

# 2. 检查文件内容
cat ~/cold-travel/frontend/public/_routes.json

# 3. 确保构建时复制
cd ~/cold-travel/frontend
npm run build

# 4. 验证构建输出
ls dist/_routes.json
cat dist/_routes.json
```

### 方案 2: 重新部署

```bash
cd ~/cold-travel/frontend

# 清理
rm -rf dist

# 重新构建
npm install
npm run build

# 验证输出
ls -la dist/
cat dist/_routes.json

# 重新部署
wrangler pages deploy dist --project-name=cold-travel-prod --commit-dirty=true
```

### 方案 3: 通过 CF Dashboard 重新部署

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com)
2. 进入 **Workers & Pages** → **cold-travel-prod**
3. 点击 **Deployments** 标签
4. 点击 **Retry deployment** 或 **Create new deployment**
5. 选择 `master` 分支重新构建

---

## ✅ 验证清单

重新部署后验证：

- [ ] `uses_functions: true` (在 API 响应中)
- [ ] https://travel.3tree.top/_routes.json 返回 JSON
- [ ] https://travel.3tree.top/api/health 返回 API 响应
- [ ] 网站功能正常

---

## 📞 需要采取的行动

### 立即行动

1. **检查本地 _routes.json**
   ```bash
   cat ~/cold-travel/frontend/public/_routes.json
   ```

2. **重新构建并验证**
   ```bash
   cd ~/cold-travel/frontend
   npm run build
   ls dist/_routes.json
   cat dist/_routes.json
   ```

3. **重新部署**
   ```bash
   wrangler pages deploy dist --project-name=cold-travel-prod
   ```

### 或者通过 Dashboard

如果无法使用 wrangler CLI：
1. 访问 https://dash.cloudflare.com
2. Workers & Pages → cold-travel-prod
3. Deployments → Create new deployment
4. 选择 master 分支重新构建

---

**检查人**: Hermes Agent (通过 Cloudflare API)  
**检查时间**: 2026-04-16 19:20 UTC  
**状态**: ⚠️ 需要重新部署以恢复 Functions
