# 🚀 快速启动指南

## 环境要求

- Node.js ≥ 18.0.0
- npm ≥ 9.0.0 或 yarn ≥ 1.22.0

## 安装步骤

### 1. 检查 Node.js 版本

```bash
node --version
npm --version
```

如果版本过低，请升级：

```bash
# 使用 nvm 升级 Node.js（推荐）
nvm install 18
nvm use 18

# 或直接下载安装
# https://nodejs.org/
```

### 2. 安装项目依赖

```bash
cd /Users/zzkj/Trae/hot\ news\ web
npm install
```

这会安装：
- React 18
- TypeScript
- Vite
- Tailwind CSS 3

### 3. 启动开发服务器

```bash
npm run dev
```

服务器会在 http://localhost:5173 启动。

### 4. 构建生产版本

```bash
npm run build
```

构建产物会输出到 `dist/` 目录。

### 5. 预览生产版本

```bash
npm run preview
```

## 常见问题

### 问题1：npm install 失败

**解决方案**：

```bash
# 清除缓存
npm cache clean --force

# 删除 node_modules
rm -rf node_modules package-lock.json

# 重新安装
npm install
```

### 问题2：端口被占用

Vite 默认使用 5173 端口，如果被占用，可以：

```bash
# 使用其他端口
npm run dev -- --port 3000

# 或自动选择可用端口
npm run dev -- --port 3001
```

### 问题3：TypeScript 错误

确保安装了所有依赖：

```bash
npm install
npm run build
```

如果还有错误，尝试：

```bash
# 删除 .vite 缓存
rm -rf node_modules/.vite

# 重新构建
npm run build
```

## 项目特性预览

### ✅ 已实现功能

1. **四大新闻分类**
   - AI热点 🤖
   - AI医疗 🏥
   - 社会健康 ❤️
   - 社会新闻 📰

2. **智能分级系统**
   - S级（红色）- 重大新闻
   - A级（橙色）- 重要新闻
   - B级（黄色）- 普通资讯
   - C级（灰色）- 一般信息

3. **多维验证**
   - 来源验证
   - 多源交叉验证
   - 事实核查
   - 时间线一致性
   - 作者可信度

4. **实时更新**
   - 自动轮询（不同分类不同频率）
   - 手动刷新
   - S/A级推送通知
   - 未读提示

5. **响应式设计**
   - 桌面端（多列布局）
   - 平板端（双列布局）
   - 移动端（单列+底部导航）

### 🎨 界面预览

**桌面端**：
- 顶部导航栏（分类切换、搜索）
- 更新状态指示器
- 新闻列表（首条大卡片+后续小卡片）
- 点击查看详情（居中弹窗）

**移动端**：
- 汉堡菜单
- 底部标签导航
- 全宽文章卡片
- 详情页底部抽屉

## 技术架构

```
├── config/          # 配置文件
│   ├── categories.ts
│   ├── news-rating.ts
│   ├── sources.ts
│   ├── validation.ts
│   ├── realtime.ts
│   └── app.ts
│
├── types/          # TypeScript 类型
│   └── article.ts
│
├── src/            # 源代码
│   ├── components/
│   │   ├── Header.tsx
│   │   ├── BottomNav.tsx
│   │   ├── ArticleCard.tsx
│   │   ├── ArticleList.tsx
│   │   ├── ArticleDetail.tsx
│   │   ├── UpdateIndicator.tsx
│   │   ├── UpdateNotification.tsx
│   │   ├── NewArticlesBanner.tsx
│   │   ├── SearchPanel.tsx
│   │   └── CategoryMenu.tsx
│   │
│   ├── hooks/
│   │   └── useRealtimeUpdates.ts
│   │
│   ├── utils/
│   │   └── helpers.ts
│   │
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
│
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.js
├── postcss.config.js
├── .gitignore
├── README.md
├── PRD.md
└── QUICKSTART.md
```

## 下一步

1. ✅ 阅读 [README.md](README.md)
2. ✅ 阅读 [PRD.md](PRD.md) 了解完整需求
3. 🚀 运行 `npm install && npm run dev`
4. 🎨 自定义配置（修改 `config/` 目录）
5. 📱 测试响应式布局

## 获取帮助

- 查看 [README.md](README.md) 了解项目详情
- 查看 [PRD.md](PRD.md) 了解产品需求
- 查看各个组件的注释了解功能实现

## 更新日志

### v1.0.0 (当前版本)
- ✅ 四大新闻分类
- ✅ S/A/B/C 四级分类
- ✅ 多维内容验证
- ✅ 实时更新机制
- ✅ 响应式设计
- ✅ 移动端适配
- ✅ 新闻详情页
- ✅ 来源可点击

---

**祝使用愉快！** 🎉
