# 冷门旅行平台 - 前端应用

一个专注于冷门旅行目的地的前端应用，核心功能是中国地图热力图展示。

## 技术栈

- **React 18** - 前端框架
- **TypeScript** - 类型安全
- **ECharts** - 地图可视化
- **TailwindCSS** - 样式框架
- **Vite** - 构建工具

## 功能特性

### 核心功能
- ✅ 中国地图热力图展示
- ✅ 城市点击交互（显示详情弹窗）
- ✅ 热度等级颜色区分
- ✅ 出发地选择器
- ✅ 节假日选择器
- ✅ 筛选与排序功能
- ✅ 热门/冷门城市榜单
- ✅ 响应式设计（手机/PC 适配）

### 地图颜色方案
- 🔥 热门：红色 `#dc2626`
- ⚠️ 较热：橙色 `#f97316`
- ⚖️ 中等：黄色 `#eab308`
- ✅ 冷门：绿色 `#22c55e`
- 💎 超冷门：深绿 `#15803d`

## 项目结构

```
frontend/
├── public/
│   └── vite.svg
├── src/
│   ├── components/
│   │   ├── Header.tsx          # 头部导航
│   │   ├── Hero.tsx            # 英雄区域（标题 + 搜索）
│   │   ├── DepartureSelector.tsx  # 出发地选择器
│   │   ├── HolidaySelector.tsx    # 节假日选择器
│   │   ├── ChinaMap.tsx           # 中国地图热力图（核心）
│   │   ├── CityRanking.tsx        # 城市榜单
│   │   ├── FilterPanel.tsx        # 筛选面板
│   │   └── Footer.tsx             # 页脚
│   ├── data/
│   │   └── cityData.ts         # 城市数据和配置
│   ├── App.tsx                  # 主应用组件
│   ├── main.tsx                 # 入口文件
│   └── index.css                # 全局样式
├── index.html
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── vite.config.ts
```

## 快速开始

### 安装依赖
```bash
npm install
```

### 启动开发服务器
```bash
npm run dev
```

访问 `http://localhost:3000` 查看应用。

### 构建生产版本
```bash
npm run build
```

### 预览生产版本
```bash
npm run preview
```

## 数据说明

### 城市数据
包含 25 个中国主要城市，每个城市包含：
- ID、名称、省份
- 热度等级（1-5）
- 描述信息
- 地理坐标

### 省份数据
包含 31 个省级行政区的热度等级，用于地图区域着色。

## 交互功能

1. **地图交互**
   - 鼠标悬停显示省份/城市信息
   - 点击城市显示详情弹窗
   - 支持缩放和拖拽

2. **筛选功能**
   - 按热度等级筛选
   - 多种排序方式
   - 实时地图更新

3. **响应式设计**
   - 移动端优化布局
   - 自适应地图大小
   - 触摸友好的交互

## 开发规范

- 使用 TypeScript 严格模式
- 遵循 React Hooks 最佳实践
- 使用 TailwindCSS 进行样式开发
- 组件化开发，保持代码可维护性

## 后续优化

- [ ] 添加更多城市数据
- [ ] 集成后端 API
- [ ] 添加用户收藏功能
- [ ] 添加行程规划功能
- [ ] 优化移动端体验
- [ ] 添加动画效果
- [ ] SEO 优化

## 许可证

MIT
