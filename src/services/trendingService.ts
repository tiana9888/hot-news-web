/**
 * 热榜聚合服务
 * 覆盖微博热搜、百度热搜、知乎热榜、今日头条热榜、抖音热点、B站热门
 * 通过免费第三方聚合 API 获取（vvhan.com / tenapi.cn / weibo.com）
 */
import type { Article } from '../../types/article';
import { classifyImportance } from '../../config/importance';
import {
  buildValidationInfo,
  classifyDeterministicRating,
  estimateEngagement,
} from '../utils/articleQuality';

interface TrendingItem {
  title: string;
  url?: string;
  hot?: number | string;
  desc?: string;
  cover?: string;
  category?: string;
  author?: string;
}

interface TrendingSource {
  name: string;
  platform: string;
  apiUrl: string;
  backupUrl?: string;
  category: string;
  parser: (data: unknown) => TrendingItem[];
  icon: string;
}

// 热榜数据源配置
const TRENDING_SOURCES: TrendingSource[] = [
  // ===== 微博热搜 =====
  {
    name: '微博热搜',
    platform: 'weibo',
    apiUrl: 'https://weibo.com/ajax/statuses/hot_band',
    backupUrl: 'https://tenapi.cn/v2/weibo',
    category: 'social-news',
    icon: '🔥',
    parser: (data: unknown) => {
      // 主站 Weibo API 格式
      if (
        data &&
        typeof data === 'object' &&
        'data' in data &&
        data.data &&
        typeof data.data === 'object' &&
        'band_list' in (data.data as object)
      ) {
        const d = data.data as { band_list?: Array<{ word?: string; num?: number; url?: string }> };
        return (d.band_list || []).map(item => ({
          title: item.word || '',
          hot: item.num,
          url: item.url ? `https://s.weibo.com/weibo?q=%23${encodeURIComponent(item.word || '')}%23` : undefined,
        }));
      }
      // tenapi 格式
      if (Array.isArray(data)) {
        return (data as Array<{ title?: string; hot?: number | string; url?: string }>).map(item => ({
          title: item.title || '',
          hot: item.hot,
          url: item.url,
        }));
      }
      if (data && typeof data === 'object' && 'list' in data) {
        const d = data as { list?: Array<{ title?: string; hot?: number | string; url?: string }> };
        return (d.list || []).map(item => ({
          title: item.title || '',
          hot: item.hot,
          url: item.url,
        }));
      }
      return [];
    },
  },

  // ===== 百度热搜 =====
  {
    name: '百度热搜',
    platform: 'baidu',
    apiUrl: 'https://tenapi.cn/v2/baidu',
    backupUrl: 'https://api.vvhan.com/api/hotlist/baiduRY',
    category: 'social-news',
    icon: '🔍',
    parser: (data: unknown) => {
      if (Array.isArray(data)) {
        return (data as Array<{ title?: string; hot?: number | string; url?: string }>).map(item => ({
          title: item.title || '',
          hot: item.hot,
          url: item.url,
        }));
      }
      if (data && typeof data === 'object' && 'list' in data) {
        const d = data as { list?: Array<{ name?: string; hot?: number | string; url?: string }> };
        return (d.list || []).map(item => ({
          title: item.name || '',
          hot: item.hot,
          url: item.url,
        }));
      }
      if (data && typeof data === 'object' && 'data' in data) {
        const d = data as { data?: Array<{ title?: string; hot?: number | string; url?: string }> };
        return (d.data || []).map(item => ({
          title: item.title || '',
          hot: item.hot,
          url: item.url,
        }));
      }
      return [];
    },
  },

  // ===== 知乎热榜 =====
  {
    name: '知乎热榜',
    platform: 'zhihu',
    apiUrl: 'https://tenapi.cn/v2/zhihu',
    backupUrl: 'https://api.vvhan.com/api/hotlist/zhihu',
    category: 'social-news',
    icon: '💡',
    parser: (data: unknown) => {
      if (Array.isArray(data)) {
        return (data as Array<{ title?: string; hot?: number | string; url?: string; excerpt?: string }>).map(item => ({
          title: item.title || '',
          hot: item.hot,
          url: item.url,
          desc: item.excerpt,
        }));
      }
      if (data && typeof data === 'object' && 'list' in data) {
        const d = data as { list?: Array<{ title?: string; hot?: number | string; url?: string; excerpt?: string }> };
        return (d.list || []).map(item => ({
          title: item.title || '',
          hot: item.hot,
          url: item.url,
          desc: item.excerpt,
        }));
      }
      if (data && typeof data === 'object' && 'data' in data) {
        const d = data as { data?: Array<{ title?: string; hot?: number | string; url?: string }> };
        return (d.data || []).map(item => ({
          title: item.title || '',
          hot: item.hot,
          url: item.url,
        }));
      }
      return [];
    },
  },

  // ===== 今日头条热榜 =====
  {
    name: '头条热榜',
    platform: 'toutiao',
    apiUrl: 'https://api.vvhan.com/api/hotlist/toutiao',
    backupUrl: 'https://tenapi.cn/v2/toutiao',
    category: 'social-news',
    icon: '📱',
    parser: (data: unknown) => {
      if (data && typeof data === 'object' && 'data' in data) {
        const d = data as { data?: Array<{ title?: string; hot?: number | string; url?: string; cover?: string }> };
        return (d.data || []).map(item => ({
          title: item.title || '',
          hot: item.hot,
          url: item.url,
          cover: item.cover,
        }));
      }
      if (Array.isArray(data)) {
        return (data as Array<{ title?: string; hot?: number | string; url?: string }>).map(item => ({
          title: item.title || '',
          hot: item.hot,
          url: item.url,
        }));
      }
      return [];
    },
  },

  // ===== 抖音热点 =====
  {
    name: '抖音热点',
    platform: 'douyin',
    apiUrl: 'https://api.vvhan.com/api/hotlist/douyinhot',
    backupUrl: 'https://tenapi.cn/v2/douyinhot',
    category: 'social-news',
    icon: '🎵',
    parser: (data: unknown) => {
      if (data && typeof data === 'object' && 'data' in data) {
        const d = data as { data?: Array<{ title?: string; hot?: number | string; url?: string; cover?: string }> };
        return (d.data || []).map(item => ({
          title: item.title || '',
          hot: item.hot,
          url: item.url,
          cover: item.cover,
        }));
      }
      if (Array.isArray(data)) {
        return (data as Array<{ title?: string; hot?: number | string; url?: string }>).map(item => ({
          title: item.title || '',
          hot: item.hot,
          url: item.url,
        }));
      }
      return [];
    },
  },

  // ===== B站热门 =====
  {
    name: 'B站热门',
    platform: 'bilibili',
    apiUrl: 'https://api.vvhan.com/api/hotlist/bili',
    backupUrl: 'https://tenapi.cn/v2/bili',
    category: 'ai-hot',
    icon: '📺',
    parser: (data: unknown) => {
      if (data && typeof data === 'object' && 'data' in data) {
        const d = data as { data?: Array<{ title?: string; author?: string; hot?: number | string; url?: string; cover?: string }> };
        return (d.data || []).map(item => ({
          title: item.title || '',
          hot: item.hot,
          url: item.url,
          cover: item.cover,
          author: item.author,
        }));
      }
      return [];
    },
  },

  // ===== 微博热门话题（原"公众号热文"，实际拉取微博热搜）=====
  {
    name: '微博热门',
    platform: 'weibo',
    apiUrl: 'https://api.vvhan.com/api/hotlist/weiboHot',
    backupUrl: 'https://tenapi.cn/v2/weibohot',
    category: 'social-news',
    icon: '💬',
    parser: (data: unknown) => {
      if (data && typeof data === 'object' && 'data' in data) {
        const d = data as { data?: Array<{ title?: string; hot?: number | string; url?: string }> };
        return (d.data || []).map(item => ({
          title: item.title || '',
          hot: item.hot,
          url: item.url,
        }));
      }
      if (Array.isArray(data)) {
        return (data as Array<{ title?: string; hot?: number | string; url?: string }>).map(item => ({
          title: item.title || '',
          hot: item.hot,
          url: item.url,
        }));
      }
      return [];
    },
  },

  // ===== IT热榜（科技类聚合）=====
  {
    name: 'IT热榜',
    platform: 'ithot',
    apiUrl: 'https://api.vvhan.com/api/hotlist/36Ke',
    backupUrl: 'https://tenapi.cn/v2/36kr',
    category: 'ai-hot',
    icon: '💻',
    parser: (data: unknown) => {
      if (data && typeof data === 'object' && 'data' in data) {
        const d = data as { data?: Array<{ title?: string; hot?: number | string; url?: string; cover?: string }> };
        return (d.data || []).map(item => ({
          title: item.title || '',
          hot: item.hot,
          url: item.url,
          cover: item.cover,
        }));
      }
      if (Array.isArray(data)) {
        return (data as Array<{ title?: string; hot?: number | string; url?: string }>).map(item => ({
          title: item.title || '',
          hot: item.hot,
          url: item.url,
        }));
      }
      return [];
    },
  },
];

// ─────────────────────────────────────────────────────────
// 热榜标题关键词分类覆写（为通用热榜里混进来的内容打正确标签）
// ─────────────────────────────────────────────────────────
const AI_HOT_TITLE_KEYWORDS = [
  'ai', '人工智能', '大模型', 'llm', 'gpt', 'chatgpt', 'deepseek',
  '机器学习', '深度学习', '算法', '算力', '神经网络', 'ai芯片',
  'openai', 'anthropic', 'gemini', 'claude', '文心', '通义', 'kimi',
  '自动驾驶', '计算机视觉', '科技股', '芯片', '半导体', '英伟达',
  'nvidia', '机器人', '无人机', '量子', '数字化',
];

const AI_MEDICAL_TITLE_KEYWORDS = [
  'ai医疗', '医疗ai', 'ai诊断', '智能诊断', '手术机器人', '医学ai',
  '药物发现', '基因', '精准医疗', '远程医疗',
];

const SOCIAL_HEALTH_TITLE_KEYWORDS = [
  '疫情', '传染病', '疫苗', '流感', '病毒', '公共卫生',
  '食品安全', '心理健康', '养老', '医保', '医改',
];

function classifyTrendingTitle(title: string, defaultCategory: string): string {
  const t = title.toLowerCase();

  // AI医疗优先
  if (AI_MEDICAL_TITLE_KEYWORDS.some(k => t.includes(k))) return 'ai-medical';
  // AI热点
  if (AI_HOT_TITLE_KEYWORDS.some(k => t.includes(k))) return 'ai-hot';
  // 社会健康
  if (SOCIAL_HEALTH_TITLE_KEYWORDS.some(k => t.includes(k))) return 'social-health';

  return defaultCategory;
}

// ─────────────────────────────────────────────────────────
// 平台降级 URL 映射（热榜条目缺少具体链接时使用）
// ─────────────────────────────────────────────────────────
const TRENDING_FALLBACK_URLS: Record<string, string> = {
  weibo: 'https://s.weibo.com/top/summary',
  baidu: 'https://top.baidu.com/board',
  zhihu: 'https://www.zhihu.com/hot',
  toutiao: 'https://www.toutiao.com/trending/',
  douyin: 'https://www.douyin.com/hot',
  bilibili: 'https://www.bilibili.com/v/popular/all',
  ithot: 'https://36kr.com/hot-list',
};

// ─────────────────────────────────────────────────────────
// 将热榜条目转换为 Article 对象
// ─────────────────────────────────────────────────────────
function trendingItemToArticle(item: TrendingItem, source: TrendingSource, index: number): Article | null {
  if (!item.title || item.title.trim().length < 3) return null;

  // 对标题做关键词分类覆写（通用热榜中可能混入 AI/医疗相关内容）
  const categoryId = classifyTrendingTitle(item.title, source.category);
  const categoryNames: Record<string, string> = {
    'ai-hot': 'AI热点',
    'ai-medical': 'AI医疗',
    'social-health': '社会健康',
    'social-news': '社会新闻',
  };
  const categoryIcons: Record<string, string> = {
    'ai-hot': '🤖',
    'ai-medical': '🏥',
    'social-health': '❤️',
    'social-news': '📰',
  };

  const hotNum = typeof item.hot === 'string' ? parseInt(item.hot) : (item.hot || 0);
  const engagement = hotNum > 0
    ? { readCount: hotNum, likeCount: Math.round(hotNum / 50) }
    : estimateEngagement(`${source.name}-${item.title}`, 1.4);

  return {
    id: `trending-${source.platform}-${Date.now()}-${index}`,
    title: item.title.trim(),
    subtitle: item.desc || `${source.icon} ${source.name}热点 · 热度${hotNum > 0 ? hotNum.toLocaleString() : ''}`,
    summary: item.desc
      ? `${item.desc}（当前热度${hotNum > 0 ? hotNum.toLocaleString() : '较高'}，来源：${source.name}）`
      : `来自${source.name}的热门话题：${item.title}。该话题目前在该平台引发大量关注和讨论，反映了当前社会对相关议题的高度关注。`,
    content: `${item.title}\n\n${item.desc || '暂无详细描述'}\n\n【热度分析】\n\n该话题目前在${source.name}平台热度${hotNum > 0 ? hotNum.toLocaleString() : '较高'}，引发了广泛的关注和讨论。从话题趋势来看，反映了当前${source.name === '微博' ? '社会公众' : source.name === '知乎' ? '知识群体' : '用户群体'}对相关议题的高度关注和积极互动。\n\n【背景补充】\n\n该话题涉及${source.name}平台的热门讨论方向，代表了近期公众关注的核心议题。如需了解详细内容和用户讨论，请点击底部「来源官网」按钮查看原文报道。`,
    publishTime: new Date(Date.now() - index * 600000),
    crawlTime: new Date(),
    source: source.name,
    sourceUrl: item.url || TRENDING_FALLBACK_URLS[source.platform] || `https://www.${source.platform}.com`,
    author: item.author || source.name,
    rating: classifyDeterministicRating(item.title.trim(), source.name, hotNum),
    importance: classifyImportance(item.title.trim(), source.name),
    category: {
      id: categoryId,
      name: categoryNames[categoryId] || '热点',
      slug: categoryId,
      icon: categoryIcons[categoryId] || '🔥',
    },
    tags: ['热搜', source.name, '实时热点'],
    coverImage: item.cover || undefined,
    readCount: engagement.readCount,
    likeCount: engagement.likeCount,
    status: 'published',
    validation: buildValidationInfo({
      title: item.title.trim(),
      source: source.name,
      sources: [source.name],
      url: item.url,
      issues: ['热榜来源反映平台讨论热度，不等同于事实确认'],
    }),
  };
}

async function fetchTrendingSource(source: TrendingSource): Promise<Article[]> {
  const urls = [source.apiUrl, source.backupUrl].filter(Boolean) as string[];

  for (const url of urls) {
    try {
      const res = await fetch(url, {
        signal: AbortSignal.timeout(6000),
        headers: { 'Accept': 'application/json' },
      });
      if (!res.ok) continue;
      const data = await res.json();
      const items = source.parser(data);
      const articles = items
        .slice(0, 15)
        .map((item, i) => trendingItemToArticle(item, source, i))
        .filter((a): a is Article => a !== null);
      if (articles.length > 0) return articles;
    } catch {
      // try next url
    }
  }
  console.warn(`[Trending] Failed to fetch ${source.name}`);
  return [];
}

// 按分类获取热榜文章
export async function fetchTrendingByCategory(categoryId: string, limit = 20): Promise<Article[]> {
  // 严格按板块专属热榜过滤，ai-hot 只取 ai-hot 类热榜（IT热榜/B站），不混入社会新闻热榜
  const relevantSources = TRENDING_SOURCES.filter(s => s.category === categoryId);

  const results = await Promise.allSettled(relevantSources.map(fetchTrendingSource));
  const articles: Article[] = [];
  results.forEach(r => {
    if (r.status === 'fulfilled') articles.push(...r.value);
  });

  return articles
    .sort((a, b) => (b.readCount ?? 0) - (a.readCount ?? 0))
    .slice(0, limit);
}

// 获取所有热榜（综合分类用）
export async function fetchAllTrending(limit = 50): Promise<Article[]> {
  const results = await Promise.allSettled(TRENDING_SOURCES.map(fetchTrendingSource));
  const articles: Article[] = [];
  results.forEach(r => {
    if (r.status === 'fulfilled') articles.push(...r.value);
  });
  return articles
    .sort((a, b) => (b.readCount ?? 0) - (a.readCount ?? 0))
    .slice(0, limit);
}

export { TRENDING_SOURCES };
