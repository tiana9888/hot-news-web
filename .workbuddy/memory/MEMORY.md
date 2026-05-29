# 项目长期记忆

## 项目概述
- 项目名：Hot News Web（AI 热点新闻聚合站）
- 工作目录：/Users/zzkj/Trae/hot news web
- 技术栈：React + TypeScript + Vite + Tailwind CSS
- 部署：CloudStudio → codebuddy.work 域名

## 四大板块
1. AI热点 (ai-hot) - 全球AI动态
2. AI医疗 (ai-medical) - AI+医疗健康
3. 社会健康 (social-health) - 公共卫生与健康（12个子类，100+关键词）
4. 社会新闻 (social-news) - 时政民生

## 数据源架构（六源并发）
1. 新闻API：GNews / NewsAPI / Guardian / NewsData / NYT / Mediastack / CurrentsAPI / Bing / WorldNews / EventRegistry
2. RSS订阅：40+ 国内外主流媒体 RSS
3. 热榜聚合：微博/百度/知乎/头条/抖音/B站
4. 社交媒体：微信公众号/小红书/抖音（搜狗微信搜索 + 降级模拟）
5. 开源社区：HackerNews / Reddit / DEV.to / GitHub Trending（免费，无 API Key）
6. AI KOL 行业大号：量子位 / 新智元 / 机器之心 / 极客公园 / 甲子光年 / Founder Park / 雷锋网 / AI前线 / 机器之能 / DeepTech深科技 / 硅星人 / 智药局 / 生辉 / 动脉橙果局 / 药明康德 / 药智网 / 健闻 / 贝壳社（18个KOL，搜狗微信定向检索，B级重要度）

## 核心服务
- 新闻API：10源并行拉取 + 去重
- 翻译服务：MyMemory API（主）+ LibreTranslate（备用），localStorage 持久化缓存（7天TTL），队列限速220ms
- 分类系统：A/B/C 重要程度单维度筛选（全部/重要/一般/普通）
- KOL服务：kolService.ts 定向抓取三个AI头部公众号，每板块最多8条精选
- 信息流：国内80% / 国际20%

## 关键配置
- config/categories.ts（板块+12子类关键词）
- config/sources.ts（58+ 来源：40+传统媒体 + 18个KOL + 4个社交媒体平台）
- config/importance.ts（A/B/C 三级重要程度分类规则）
- 翻译缓存 key: `hot-news-translation-cache`

## 部署记录
- 2026-05-28: 部署至 https://6ca260fc7b44424888e1cbc0c4082d1f.app.codebuddy.work
