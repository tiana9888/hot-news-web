# 热点资讯 - Hot News Web

实时更新的新闻资讯网站，涵盖 AI热点、AI医疗、社会健康和社会新闻四大板块。

## ✨ 特性

- 🤖 **AI热点新闻** - 技术突破、产业应用、政策法规、企业动态
- 🏥 **AI医疗新闻** - 诊断辅助、药物研发、健康管理、医疗机器人
- ❤️ **社会健康新闻** - 传染病防控、老年健康、食品安全、心理健康
- 📰 **社会新闻** - 时政要闻、民生热点、经济发展、社会事件
- 🏆 **智能分级** - S/A/B/C 四级分类，重要新闻优先展示
- ✅ **多维验证** - 五重验证机制，确保内容真实可信
- ⚡ **实时更新** - 智能轮询+推送通知，重要新闻即时送达
- 📱 **响应式设计** - 完美支持桌面端和移动端

## 🛠️ 技术栈

- **框架**: React 18 + TypeScript
- **构建**: Vite
- **样式**: Tailwind CSS 3
- **组件**: React Hooks

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 📁 项目结构

```
hot-news-web/
├── config/                    # 配置文件
│   ├── categories.ts         # 分类配置
│   ├── news-rating.ts        # 分级配置
│   ├── sources.ts           # 来源配置
│   ├── validation.ts        # 验证配置
│   └── realtime.ts          # 实时更新配置
│
├── types/                    # 类型定义
│   └── article.ts           # 文章类型
│
├── src/                      # 源代码
│   ├── components/          # React 组件
│   │   ├── Header.tsx
│   │   ├── BottomNav.tsx
│   │   ├── ArticleCard.tsx
│   │   ├── ArticleList.tsx
│   │   ├── ArticleDetail.tsx
│   │   ├── UpdateIndicator.tsx
│   │   ├── UpdateNotification.tsx
│   │   └── NewArticlesBanner.tsx
│   │
│   ├── hooks/               # 自定义 Hooks
│   │   └── useRealtimeUpdates.ts
│   │
│   ├── App.tsx             # 主应用组件
│   ├── main.tsx           # 入口文件
│   └── index.css          # 全局样式
│
├── index.html               # HTML 模板
├── package.json             # 项目配置
├── vite.config.ts         # Vite 配置
├── tsconfig.json           # TypeScript 配置
├── tailwind.config.js     # Tailwind 配置
└── postcss.config.js      # PostCSS 配置
```

## 📖 使用指南

### 新闻分级

| 等级 | 说明 | 颜色 |
|------|------|------|
| S级 | 全网重大事件 | 红色 |
| A级 | 行业重要新闻 | 橙色 |
| B级 | 常规资讯 | 黄色 |
| C级 | 一般信息 | 灰色 |

### 实时更新

- 不同分类有不同的更新频率
- S/A 级新闻会推送通知
- 可手动开启/关闭自动更新
- 随时可以手动刷新

### 内容验证

每条新闻都经过五重验证：
1. 来源验证
2. 多源交叉验证
3. 事实核查
4. 时间线一致性
5. 作者可信度

## 🔧 配置

### 分类配置

编辑 `config/categories.ts` 添加或修改分类。

### 来源配置

编辑 `config/sources.ts` 管理新闻来源。

### 分级规则

编辑 `config/news-rating.ts` 调整分级标准。

## 📱 响应式设计

- **桌面端 (≥1024px)**: 完整导航栏，多列布局
- **平板端 (768px-1024px)**: 收缩导航，双列布局
- **移动端 (<768px)**: 底部导航，单列布局，汉堡菜单

## 🌐 浏览器支持

- Chrome (最新版)
- Firefox (最新版)
- Safari (最新版)
- Edge (最新版)

## 📄 许可证

MIT License

## 🙏 致谢

- [React](https://reactjs.org/)
- [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [TypeScript](https://www.typescriptlang.org/)
