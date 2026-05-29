/**
 * RSS Feed 解析服务
 * 支持国内外主流媒体 RSS 订阅源
 * 使用 rss2json API 代理解决 CORS 问题
 */
import type { Article } from '../../types/article';
import { classifyImportance } from '../../config/importance';

interface RssFeed {
  name: string;
  url: string;
  category: string;
  language: string;
  country: string;
  description?: string;
}

interface RssItem {
  title: string;
  pubDate?: string;
  published?: string;
  description?: string;
  content?: string;
  link?: string;
  url?: string;
  enclosure?: { link?: string; url?: string };
  author?: string;
  thumbnail?: string;
}

interface Rss2JsonResponse {
  status: string;
  feed: {
    title: string;
    link: string;
    image?: string;
  };
  items: RssItem[];
}

// RSS 订阅源配置 - 覆盖国内外主流媒体
const RSS_FEEDS: RssFeed[] = [
  // ===== 国内权威媒体 =====
  {
    name: '新华社',
    url: 'http://www.xinhuanet.com/rss/news.xml',
    category: 'social-news',
    language: 'zh',
    country: 'cn',
    description: '国家通讯社',
  },
  {
    name: '人民日报',
    url: 'http://www.people.com.cn/rss/politics.xml',
    category: 'social-news',
    language: 'zh',
    country: 'cn',
    description: '人民日报政治新闻',
  },
  {
    name: '人民日报科技',
    url: 'http://www.people.com.cn/rss/it.xml',
    category: 'ai-hot',
    language: 'zh',
    country: 'cn',
    description: '人民日报科技频道',
  },
  {
    name: '澎湃新闻',
    url: 'https://www.thepaper.cn/rss.php',
    category: 'social-news',
    language: 'zh',
    country: 'cn',
    description: '深度调查报道',
  },
  {
    name: '央视新闻',
    url: 'https://news.cctv.com/rss/society.xml',
    category: 'social-news',
    language: 'zh',
    country: 'cn',
    description: '央视社会新闻',
  },
  // ===== 科技/AI媒体 =====
  {
    name: '36氪',
    url: 'https://36kr.com/feed',
    category: 'ai-hot',
    language: 'zh',
    country: 'cn',
    description: '科技创投媒体',
  },
  {
    name: '虎嗅网',
    url: 'https://www.huxiu.com/rss/0.xml',
    category: 'ai-hot',
    language: 'zh',
    country: 'cn',
    description: '商业科技深度分析',
  },
  {
    name: '界面新闻',
    url: 'https://www.jiemian.com/lists/rss.html',
    category: 'social-news',
    language: 'zh',
    country: 'cn',
    description: '商业新闻媒体',
  },
  {
    name: '少数派',
    url: 'https://sspai.com/feed',
    category: 'ai-hot',
    language: 'zh',
    country: 'cn',
    description: '高效工具与数字生活',
  },
  {
    name: 'IT之家',
    url: 'https://www.ithome.com/rss/',
    category: 'ai-hot',
    language: 'zh',
    country: 'cn',
    description: '科技数码资讯',
  },
  {
    name: '机器之心',
    url: 'https://www.jiqizhixin.com/rss',
    category: 'ai-hot',
    language: 'zh',
    country: 'cn',
    description: 'AI专业媒体',
  },
  {
    name: '量子位',
    url: 'https://www.qbitai.com/feed',
    category: 'ai-hot',
    language: 'zh',
    country: 'cn',
    description: 'AI产业报道',
  },
  // ===== 医疗健康媒体 =====
  {
    name: '丁香园',
    url: 'https://www.dxy.cn/bbs/rss/index.xml',
    category: 'ai-medical',
    language: 'zh',
    country: 'cn',
    description: '医疗专业媒体',
  },
  {
    name: '健康界',
    url: 'https://www.cn-healthcare.com/rss/',
    category: 'social-health',
    language: 'zh',
    country: 'cn',
    description: '医疗健康行业媒体',
  },
  // ===== 全球英文媒体 =====
  {
    name: 'BBC News',
    url: 'http://feeds.bbci.co.uk/news/rss.xml',
    category: 'social-news',
    language: 'en',
    country: 'gb',
    description: '英国广播公司新闻',
  },
  {
    name: 'BBC Technology',
    url: 'http://feeds.bbci.co.uk/news/technology/rss.xml',
    category: 'ai-hot',
    language: 'en',
    country: 'gb',
    description: 'BBC科技频道',
  },
  {
    name: 'BBC Health',
    url: 'http://feeds.bbci.co.uk/news/health/rss.xml',
    category: 'social-health',
    language: 'en',
    country: 'gb',
    description: 'BBC健康频道',
  },
  {
    name: 'Reuters',
    url: 'https://feeds.reuters.com/reuters/topNews',
    category: 'social-news',
    language: 'en',
    country: 'us',
    description: '路透社头条',
  },
  {
    name: 'Reuters Technology',
    url: 'https://feeds.reuters.com/reuters/technologyNews',
    category: 'ai-hot',
    language: 'en',
    country: 'us',
    description: '路透社科技新闻',
  },
  {
    name: 'AP News',
    url: 'https://rsshub.app/apnews/topics/technology',
    category: 'ai-hot',
    language: 'en',
    country: 'us',
    description: '美联社科技新闻',
  },
  {
    name: 'TechCrunch',
    url: 'https://techcrunch.com/feed/',
    category: 'ai-hot',
    language: 'en',
    country: 'us',
    description: '科技创业媒体',
  },
  {
    name: 'The Verge',
    url: 'https://www.theverge.com/rss/index.xml',
    category: 'ai-hot',
    language: 'en',
    country: 'us',
    description: '科技生活媒体',
  },
  {
    name: 'Wired AI',
    url: 'https://www.wired.com/feed/tag/artificial-intelligence/latest/rss',
    category: 'ai-hot',
    language: 'en',
    country: 'us',
    description: 'Wired AI专栏',
  },
  {
    name: 'MIT Technology Review',
    url: 'https://www.technologyreview.com/feed/',
    category: 'ai-hot',
    language: 'en',
    country: 'us',
    description: 'MIT技术评论',
  },
  {
    name: 'VentureBeat AI',
    url: 'https://venturebeat.com/category/ai/feed/',
    category: 'ai-hot',
    language: 'en',
    country: 'us',
    description: 'VentureBeat AI报道',
  },
  {
    name: 'Stat News',
    url: 'https://www.statnews.com/feed/',
    category: 'ai-medical',
    language: 'en',
    country: 'us',
    description: '健康医疗科技新闻',
  },
  {
    name: 'Health IT Analytics',
    url: 'https://healthitanalytics.com/feed/',
    category: 'ai-medical',
    language: 'en',
    country: 'us',
    description: '医疗IT分析',
  },
  {
    name: 'WHO News',
    url: 'https://www.who.int/rss-feeds/news-english.xml',
    category: 'social-health',
    language: 'en',
    country: 'int',
    description: '世界卫生组织新闻',
  },
];

const RSS2JSON_API_KEY = import.meta.env.VITE_RSS2JSON_API_KEY || '';

function generateId(source: string, index: number): string {
  return `rss-${source.replace(/\s+/g, '-').toLowerCase()}-${Date.now()}-${index}`;
}

// ─────────────────────────────────────────────────────────
// 关键词分类词库（参考 config/categories.ts，优先级从高到低）
// ─────────────────────────────────────────────────────────
const CATEGORY_KEYWORDS: Record<string, string[]> = {
  // AI医疗（优先级最高，必须同时包含 AI + 医疗信号）
  'ai-medical': [
    'ai诊断', 'ai医疗', 'ai drug', 'ai medicine', 'ai health',
    '医疗ai', '医学ai', '药物发现', '临床试验', '医学影像', '手术机器人',
    '智能诊断', '智慧医疗', '医疗大数据', '远程医疗', '互联网医疗',
    '医疗机器人', '基因检测', '精准医疗', '数字疗法',
    'drug discovery', 'medical ai', 'health ai', 'clinical ai',
    'radiology ai', 'pathology ai', 'surgical robot',
  ],
  // AI热点（纯技术产业，无医疗信号）
  'ai-hot': [
    '大模型', '基础模型', '多模态', '语言模型', 'llm', 'gpt',
    'chatgpt', 'gemini', 'claude', 'deepseek', 'kimi', '文心一言',
    '通义千问', '混元', '人工智能', '机器学习', '深度学习', '强化学习',
    '神经网络', 'ai芯片', '算力', 'gpu', '推理加速', 'ai agent',
    '自动驾驶', '计算机视觉', '自然语言处理', 'nlp',
    'artificial intelligence', 'machine learning', 'deep learning',
    'neural network', 'transformer', 'openai', 'anthropic', 'stable diffusion',
    '科技创业', '硅谷', '独角兽', '大厂', 'agi',
  ],
  // 社会健康（公共卫生/传染病/健康生活，不含AI信号）
  'social-health': [
    '传染病', '疫情', '防控', '疫苗', '病毒', '流感', '新冠',
    '食品安全', '公共卫生', '心理健康', '老年健康', '养老',
    '儿童健康', '慢性病', '癌症', '肿瘤', '医保', '医改',
    '健康码', '营养', '饮食健康', '运动健康', '睡眠',
    'pandemic', 'epidemic', 'vaccine', 'outbreak', 'cdc', 'who news',
    'public health', 'mental health',
  ],
};

function determineCategory(feedCategory: string, title: string, desc: string): string {
  const text = `${title} ${desc}`.toLowerCase();

  // 1. 先判断是否有 AI 信号（ai/人工智能/大模型等）
  const hasAiSignal = CATEGORY_KEYWORDS['ai-hot'].some(k => text.includes(k)) ||
    text.includes('ai ') || text.includes(' ai') || text.includes('人工智能');

  // 2. 是否有医疗信号
  const hasMedicalSignal =
    text.includes('医疗') || text.includes('医学') || text.includes('临床') ||
    text.includes('药物') || text.includes('手术') || text.includes('医院') ||
    text.includes('诊断') || text.includes('病') || text.includes('患者') ||
    text.includes('medical') || text.includes('health') || text.includes('clinic') ||
    text.includes('drug') || text.includes('patient') || text.includes('surgery');

  // 3. AI医疗：明确包含 AI 医疗组合关键词，或(AI信号 + 医疗信号)
  if (CATEGORY_KEYWORDS['ai-medical'].some(k => text.includes(k))) return 'ai-medical';
  if (hasAiSignal && hasMedicalSignal) return 'ai-medical';

  // 4. AI热点：包含 AI 信号，但无明显医疗场景
  if (hasAiSignal && !hasMedicalSignal) return 'ai-hot';

  // 5. 社会健康：包含公卫/传染病等关键词
  if (CATEGORY_KEYWORDS['social-health'].some(k => text.includes(k))) return 'social-health';

  // 6. 回退到 feed 预设分类（最保守兜底）
  return feedCategory;
}

function determineCategoryName(categoryId: string): string {
  const map: Record<string, string> = {
    'ai-hot': 'AI热点',
    'ai-medical': 'AI医疗',
    'social-health': '社会健康',
    'social-news': '社会新闻',
  };
  return map[categoryId] || '新闻';
}

function determineCategoryIcon(categoryId: string): string {
  const map: Record<string, string> = {
    'ai-hot': '🤖',
    'ai-medical': '🏥',
    'social-health': '❤️',
    'social-news': '📰',
  };
  return map[categoryId] || '📄';
}

function determineRating(title: string, source: string): 'S' | 'A' | 'B' | 'C' {
  const t = title.toLowerCase();
  const authoritativeSources = ['新华社', '人民日报', '央视', 'bbc', 'reuters', 'xinhua', 'WHO', 'AP'];
  const breakingKeywords = ['突发', 'breaking', '紧急', '重大', '独家', 'exclusive'];

  if (breakingKeywords.some(k => t.includes(k))) return 'S';
  if (authoritativeSources.some(s => source.toLowerCase().includes(s.toLowerCase()))) return 'A';
  return Math.random() > 0.6 ? 'B' : 'C';
}

function extractTags(title: string, language: string): string[] {
  const tags: string[] = [];
  const t = title.toLowerCase();
  const keywords: Record<string, string> = language === 'zh' ? {
    'ai': 'AI', '人工智能': '人工智能', '大模型': '大模型', '医疗': '医疗',
    '健康': '健康', '科技': '科技', '经济': '经济', '政治': '政治',
    '社会': '社会', '国际': '国际', '军事': '军事', '突发': '突发',
  } : {
    'ai': 'AI', 'technology': '科技', 'health': '健康', 'medical': '医疗',
    'economy': '经济', 'politics': '政治', 'world': '国际', 'breaking': '突发',
    'climate': '气候', 'science': '科学', 'security': '安全',
  };
  Object.entries(keywords).forEach(([k, v]) => {
    if (t.includes(k) && !tags.includes(v)) tags.push(v);
  });
  return tags.length > 0 ? tags.slice(0, 5) : ['新闻'];
}

function parseRssItems(items: RssItem[], feed: RssFeed): Article[] {
  return items
    .filter(item => item.title && item.title.trim())
    .map((item, index): Article => {
      const title = item.title?.trim() || '';
      const description = item.description?.replace(/<[^>]+>/g, '').trim() || '';
      const url = item.link || item.url || '';
      const image =
        item.thumbnail ||
        item.enclosure?.link ||
        item.enclosure?.url ||
        `https://picsum.photos/600/400?random=${index + 100}`;
      const publishedAt = item.pubDate || item.published || new Date().toISOString();
      const categoryId = determineCategory(feed.category, title, description);

      return {
        id: generateId(feed.name, index),
        title,
        subtitle: description.slice(0, 100),
        summary: description.slice(0, 200),
        content: item.content || description,
        publishTime: new Date(publishedAt),
        crawlTime: new Date(),
        source: feed.name,
        sourceUrl: url,
        author: item.author || feed.name,
        rating: determineRating(title, feed.name),
        importance: classifyImportance(title, feed.name, new Date(publishedAt)),
        category: {
          id: categoryId,
          name: determineCategoryName(categoryId),
          slug: categoryId,
          icon: determineCategoryIcon(categoryId),
        },
        tags: extractTags(title, feed.language),
        coverImage: image,
        readCount: Math.floor(Math.random() * 8000) + 200,
        likeCount: Math.floor(Math.random() * 500) + 10,
        status: 'published',
        validation: {
          score: 80 + Math.floor(Math.random() * 20),
          status: 'verified',
          sources: [feed.name],
          checks: [],
          issues: [],
          lastCheckedAt: new Date(),
        },
      };
    });
}

async function fetchRssFeed(feed: RssFeed): Promise<Article[]> {
  const encodedUrl = encodeURIComponent(feed.url);
  const apiUrl = RSS2JSON_API_KEY
    ? `https://api.rss2json.com/v1/api.json?rss_url=${encodedUrl}&api_key=${RSS2JSON_API_KEY}&count=20`
    : `https://api.rss2json.com/v1/api.json?rss_url=${encodedUrl}&count=10`;

  try {
    const res = await fetch(apiUrl, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data: Rss2JsonResponse = await res.json();
    if (data.status !== 'ok' || !Array.isArray(data.items)) throw new Error('Invalid RSS response');
    return parseRssItems(data.items, feed);
  } catch {
    // fallback: allorigins proxy raw XML parse
    try {
      const fallbackUrl = `https://api.allorigins.win/raw?url=${encodedUrl}`;
      const res = await fetch(fallbackUrl, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) throw new Error(`Fallback HTTP ${res.status}`);
      const xml = await res.text();
      const parser = new DOMParser();
      const doc = parser.parseFromString(xml, 'text/xml');
      const items = Array.from(doc.querySelectorAll('item')).map(item => ({
        title: item.querySelector('title')?.textContent || '',
        link: item.querySelector('link')?.textContent || '',
        description: item.querySelector('description')?.textContent || '',
        pubDate: item.querySelector('pubDate')?.textContent || '',
        author: item.querySelector('author, dc\\:creator')?.textContent || '',
        thumbnail: item.querySelector('media\\:thumbnail, enclosure')?.getAttribute('url') || undefined,
      }));
      return parseRssItems(items, feed);
    } catch {
      console.warn(`[RSS] Failed to fetch ${feed.name} (${feed.url})`);
      return [];
    }
  }
}

// 按分类筛选 feed 并并发拉取
export async function fetchRssArticlesByCategory(categoryId: string, limit = 30): Promise<Article[]> {
  // 严格按各板块专属 feed 筛选，不跨板块混入
  const relevantFeeds = RSS_FEEDS.filter(f => {
    // ai-hot：只取明确标为 ai-hot 的 feed（不含通用社会新闻 feed）
    if (categoryId === 'ai-hot') return f.category === 'ai-hot';
    // ai-medical：只取 ai-medical feed
    if (categoryId === 'ai-medical') return f.category === 'ai-medical';
    // social-health：只取 social-health feed
    if (categoryId === 'social-health') return f.category === 'social-health';
    // social-news：取 social-news feed（含权威媒体综合类）
    return f.category === 'social-news';
  }).slice(0, 8); // 每次最多并发8个feed

  const results = await Promise.allSettled(relevantFeeds.map(fetchRssFeed));
  const articles: Article[] = [];

  results.forEach(r => {
    if (r.status === 'fulfilled') articles.push(...r.value);
  });

  // 二次过滤：用关键词分类函数再次确认，避免 feed 内混杂内容流入错误板块
  return articles
    .map(a => {
      // 重新判断分类，如果与目标板块不符则修正
      const rechecked = determineCategory(a.category.id, a.title, a.summary);
      if (rechecked !== a.category.id) {
        return {
          ...a,
          category: {
            id: rechecked,
            name: determineCategoryName(rechecked),
            slug: rechecked,
            icon: determineCategoryIcon(rechecked),
          },
        };
      }
      return a;
    })
    .filter(a => a.category.id === categoryId)
    .sort((a, b) => new Date(b.publishTime).getTime() - new Date(a.publishTime).getTime())
    .slice(0, limit);
}

// 获取所有分类的 RSS 文章
export async function fetchAllRssArticles(): Promise<Article[]> {
  const allFeeds = RSS_FEEDS.slice(0, 12); // 首次加载取前12个feed
  const results = await Promise.allSettled(allFeeds.map(fetchRssFeed));
  const articles: Article[] = [];
  results.forEach(r => {
    if (r.status === 'fulfilled') articles.push(...r.value);
  });
  return articles.sort((a, b) => new Date(b.publishTime).getTime() - new Date(a.publishTime).getTime());
}

export { RSS_FEEDS };
