# Trip.com API 价格采集脚本

## 快速开始

### 1. 注册 RapidAPI
- 访问：https://rapidapi.com/
- 搜索 "Trip.com" 或 "Trip.com Flight"
- 订阅免费套餐

### 2. 获取 API Key
- 在 API 页面获取 `X-RapidAPI-Key`

### 3. 配置环境变量
```bash
export RAPIDAPI_KEY=your_api_key_here
export RAPIDAPI_HOST=trip-com.p.rapidapi.com
```

### 4. 运行采集
```bash
node collect-china-prices.cjs
```

## 冷门判断逻辑

```
冷门指数 = (机票均价 × 0.4 + 酒店均价 × 0.6) 归一化到 0-100

- 冷门指数 < 30 → 热门目的地
- 冷门指数 30-60 → 中等
- 冷门指数 > 60 → 冷门目的地
```
