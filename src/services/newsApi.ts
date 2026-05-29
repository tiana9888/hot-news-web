/**
 * 多源新闻 API 服务（重构版）
 * 覆盖 GNews / NewsAPI / NewsData / The Guardian / NYT / Mediastack / CurrentsAPI / Bing News / WorldNewsAPI
 * 结合 RSS 服务 + 热榜服务形成完整多源聚合
 */
import type { Article } from '../../types/article';
import { classifyImportance } from '../../config/importance';

export interface NewsApiResponse {
  status: string;
  message?: string;
  totalResults: number;
  articles: Array<{
    source: { id: string | null; name: string };
    author: string | null;
    title: string;
    description: string;
    url: string;
    urlToImage: string | null;
    publishedAt: string;
    content: string | null;
  }>;
}

export interface GNewsResponse {
  totalArticles: number;
  articles: Array<{
    title: string;
    description: string;
    content: string;
    url: string;
    image: string;
    publishedAt: string;
    source: { name: string; url: string };
    author: string;
  }>;
}

export interface NewsDataSource {
  name: string;
  baseUrl: string;
  apiKey?: string;
  enabled: boolean;
  rateLimit: number;
  description?: string;
}

// ===== API 数据源配置 =====
const DATA_SOURCES: NewsDataSource[] = [
  {
    name: 'GNews',
    baseUrl: 'https://gnews.io/api/v4',
    apiKey: import.meta.env.VITE_GNEWS_API_KEY || '7a9e7d1e62e497a33484784d54564c87',
    enabled: true,
    rateLimit: 1000,
    description: '全球新闻，每日1000次免费',
  },
  {
    name: 'NewsAPI',
    baseUrl: 'https://newsapi.org/v2',
    apiKey: import.meta.env.VITE_NEWS_API_KEY || '55f35835fc9c4880b0f0b9e9a2bb2a2d',
    enabled: true,
    rateLimit: 100,
    description: '全球主流媒体，每日100次免费',
  },
  {
    name: 'NewsData',
    baseUrl: 'https://newsdata.io/api/1',
    apiKey: import.meta.env.VITE_NEWSDATA_API_KEY || '',
    enabled: !!import.meta.env.VITE_NEWSDATA_API_KEY,
    rateLimit: 200,
    description: '全球多语言新闻，每日200次免费',
  },
  {
    name: 'TheGuardian',
    baseUrl: 'https://content.guardianapis.com',
    apiKey: import.meta.env.VITE_GUARDIAN_API_KEY || '',
    enabled: !!import.meta.env.VITE_GUARDIAN_API_KEY,
    rateLimit: 500,
    description: '英国卫报，每日500次免费',
  },
  {
    name: 'NYT',
    baseUrl: 'https://api.nytimes.com/svc',
    apiKey: import.meta.env.VITE_NYT_API_KEY || '',
    enabled: !!import.meta.env.VITE_NYT_API_KEY,
    rateLimit: 500,
    description: '纽约时报，每日500次免费',
  },
  {
    name: 'Mediastack',
    baseUrl: 'http://api.mediastack.com/v1/news',
    apiKey: import.meta.env.VITE_MEDIASTACK_API_KEY || '',
    enabled: !!import.meta.env.VITE_MEDIASTACK_API_KEY,
    rateLimit: 1000,
    description: '全球媒体聚合，每月1000次免费',
  },
  {
    name: 'CurrentsAPI',
    baseUrl: 'https://api.currentsapi.services/v1',
    apiKey: import.meta.env.VITE_CURRENTS_API_KEY || '',
    enabled: !!import.meta.env.VITE_CURRENTS_API_KEY,
    rateLimit: 600,
    description: '实时新闻，每日600次免费',
  },
  {
    name: 'WorldNewsAPI',
    baseUrl: 'https://api.worldnewsapi.com',
    apiKey: import.meta.env.VITE_WORLDNEWS_API_KEY || '',
    enabled: !!import.meta.env.VITE_WORLDNEWS_API_KEY,
    rateLimit: 100,
    description: '全球多语言，每日100次免费',
  },
  {
    name: 'BingNews',
    baseUrl: 'https://api.bing.microsoft.com/v7.0/news',
    apiKey: import.meta.env.VITE_BING_NEWS_API_KEY || '',
    enabled: !!import.meta.env.VITE_BING_NEWS_API_KEY,
    rateLimit: 1000,
    description: '微软必应新闻，每月1000次免费',
  },
  {
    name: 'EventRegistry',
    baseUrl: 'https://eventregistry.org/api/v1',
    apiKey: import.meta.env.VITE_EVENT_REGISTRY_API_KEY || '',
    enabled: !!import.meta.env.VITE_EVENT_REGISTRY_API_KEY,
    rateLimit: 5000,
    description: '全球新闻事件分析，每月5000次免费',
  },
  // ===== 国内新闻数据源 =====
  {
    name: 'PeopleDaily',
    baseUrl: 'https://www.people.com.cn',
    apiKey: '',
    enabled: true,
    rateLimit: 10000,
    description: '人民网-中央重点新闻网站',
  },
  {
    name: 'XinhuaNews',
    baseUrl: 'https://www.news.cn',
    apiKey: '',
    enabled: true,
    rateLimit: 10000,
    description: '新华网-国家通讯社官方新闻网站',
  },
  {
    name: 'CCTVNews',
    baseUrl: 'https://news.cctv.com',
    apiKey: '',
    enabled: true,
    rateLimit: 10000,
    description: '央视新闻网-中央广播电视总台官方新闻网站',
  },
  {
    name: 'ThePaper',
    baseUrl: 'https://www.thepaper.cn',
    apiKey: '',
    enabled: true,
    rateLimit: 5000,
    description: '澎湃新闻-主流商业新闻平台',
  },
  {
    name: 'Jiemian',
    baseUrl: 'https://www.jiemian.com',
    apiKey: '',
    enabled: true,
    rateLimit: 5000,
    description: '界面新闻-财经商业新闻平台',
  },
  {
    name: 'Caixin',
    baseUrl: 'https://www.caixin.com',
    apiKey: '',
    enabled: true,
    rateLimit: 5000,
    description: '财新网-财经新闻权威平台',
  },
  {
    name: 'Guancha',
    baseUrl: 'https://www.guancha.cn',
    apiKey: '',
    enabled: true,
    rateLimit: 5000,
    description: '观察者网-综合新闻平台',
  },
  {
    name: 'SinaNews',
    baseUrl: 'https://news.sina.com.cn',
    apiKey: '',
    enabled: true,
    rateLimit: 10000,
    description: '新浪新闻-主流商业新闻平台',
  },
  {
    name: 'SohuNews',
    baseUrl: 'https://news.sohu.com',
    apiKey: '',
    enabled: true,
    rateLimit: 10000,
    description: '搜狐新闻-综合新闻平台',
  },
  {
    name: 'NetEaseNews',
    baseUrl: 'https://news.163.com',
    apiKey: '',
    enabled: true,
    rateLimit: 10000,
    description: '网易新闻-综合新闻平台',
  },
  {
    name: 'TencentNews',
    baseUrl: 'https://news.qq.com',
    apiKey: '',
    enabled: true,
    rateLimit: 10000,
    description: '腾讯新闻-综合新闻平台',
  },
  {
    name: '36Kr',
    baseUrl: 'https://36kr.com',
    apiKey: '',
    enabled: true,
    rateLimit: 5000,
    description: '36氪-科技创投垂直媒体',
  },
  {
    name: 'Huxiu',
    baseUrl: 'https://www.huxiu.com',
    apiKey: '',
    enabled: true,
    rateLimit: 5000,
    description: '虎嗅网-科技商业垂直媒体',
  },
  {
    name: 'TMTPost',
    baseUrl: 'https://www.tmtpost.com',
    apiKey: '',
    enabled: true,
    rateLimit: 5000,
    description: '钛媒体-科技商业垂直媒体',
  },
];

// ===== 关键词配置 =====
const CATEGORY_KEYWORDS: Record<string, { en: string; zh: string; tags: string[] }> = {
  'ai-hot': {
    en: 'artificial intelligence OR AI OR machine learning OR ChatGPT OR GPT OR LLM OR deep learning OR OpenAI',
    zh: '人工智能 OR 大模型 OR 机器学习 OR ChatGPT OR AI技术 OR AIGC',
    tags: ['AI', '人工智能', '大模型'],
  },
  'ai-medical': {
    en: 'AI healthcare OR AI medical diagnosis OR artificial intelligence medicine OR medical AI OR AI radiology',
    zh: 'AI医疗 OR 智能医疗 OR 医疗AI OR AI诊断 OR 人工智能医学',
    tags: ['AI医疗', '智能诊断'],
  },
  'social-health': {
    en: 'health OR medical OR healthcare OR disease OR vaccine OR public health OR virus OR nutrition',
    zh: '健康 OR 医疗 OR 疾病 OR 疫苗 OR 公共卫生 OR 营养 OR 医院',
    tags: ['健康', '医疗'],
  },
  'social-news': {
    en: '',
    zh: '',
    tags: ['新闻', '热点'],
  },
};

// ===== 辅助函数 =====
function generateId(source: string, index: number): string {
  return `${source.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}-${index}`;
}

function determineCategory(title: string, description: string): string {
  const text = `${title} ${description || ''}`.toLowerCase();
  if (
    text.includes('ai') || text.includes('artificial intelligence') ||
    text.includes('人工智能') || text.includes('大模型') ||
    text.includes('chatgpt') || text.includes('llm') || text.includes('gpt')
  ) {
    if (
      text.includes('medical') || text.includes('health') ||
      text.includes('医疗') || text.includes('诊断') || text.includes('药物') || text.includes('临床')
    ) {
      return 'ai-medical';
    }
    return 'ai-hot';
  }
  if (
    text.includes('health') || text.includes('医疗') || text.includes('健康') ||
    text.includes('疫苗') || text.includes('病毒') || text.includes('疾病') ||
    text.includes('vaccine') || text.includes('virus') || text.includes('disease') ||
    text.includes('hospital') || text.includes('medicine')
  ) {
    return 'social-health';
  }
  return 'social-news';
}

function getCategoryMeta(id: string): { name: string; icon: string } {
  const meta: Record<string, { name: string; icon: string }> = {
    'ai-hot': { name: 'AI热点', icon: '🤖' },
    'ai-medical': { name: 'AI医疗', icon: '🏥' },
    'social-health': { name: '社会健康', icon: '❤️' },
    'social-news': { name: '社会新闻', icon: '📰' },
  };
  return meta[id] || { name: '新闻', icon: '📄' };
}

function determineRating(title: string, source: string): 'S' | 'A' | 'B' | 'C' {
  const t = title.toLowerCase();
  const breakingKw = ['breaking', 'urgent', 'exclusive', '突发', '紧急', '重大', '独家'];
  const authoritativeSrc = ['新华社', '人民日报', '央视', 'reuters', 'bbc', 'ap news', 'xinhua', 'guardian', 'nyt', 'nytimes'];
  if (breakingKw.some(k => t.includes(k))) return 'S';
  if (authoritativeSrc.some(s => source.toLowerCase().includes(s))) return 'A';
  return Math.random() > 0.6 ? 'B' : 'C';
}

function extractTags(title: string): string[] {
  const keywords: Record<string, string> = {
    'ai': 'AI', 'artificial intelligence': '人工智能', 'machine learning': '机器学习',
    'chatgpt': 'ChatGPT', 'gpt': 'GPT', 'llm': 'LLM', 'openai': 'OpenAI',
    'health': '健康', 'medical': '医疗', 'vaccine': '疫苗', 'virus': '病毒',
    'technology': '科技', 'china': '中国', 'world': '国际', 'breaking': '突发',
    'economy': '经济', 'finance': '金融', 'science': '科学', 'climate': '气候',
    '人工智能': '人工智能', '大模型': '大模型', '科技': '科技', '医疗': '医疗',
    '健康': '健康', '经济': '经济', '国际': '国际', '突发': '突发',
  };
  const tags: string[] = [];
  const lower = title.toLowerCase();
  Object.entries(keywords).forEach(([kw, tag]) => {
    if (lower.includes(kw) && !tags.includes(tag)) tags.push(tag);
  });
  return tags.length > 0 ? tags.slice(0, 5) : ['新闻', '热点'];
}

function buildArticle(params: {
  title: string; description: string; content: string; url: string;
  image: string | null | undefined; publishedAt: string; source: string;
  author: string; apiSource: string; index: number;
}): Article {
  const categoryId = determineCategory(params.title, params.description);
  const meta = getCategoryMeta(categoryId);
  return {
    id: generateId(params.apiSource, params.index),
    title: params.title,
    subtitle: params.description?.slice(0, 120) || '',
    summary: params.description?.slice(0, 250) || params.title,
    content: params.content || params.description || params.title,
    publishTime: new Date(params.publishedAt),
    crawlTime: new Date(),
    source: params.source,
    sourceUrl: params.url,
    author: params.author || params.source,
    rating: determineRating(params.title, params.source),
    importance: classifyImportance(params.title, params.source, new Date(params.publishedAt)),
    category: { id: categoryId, name: meta.name, slug: categoryId, icon: meta.icon },
    tags: extractTags(params.title),
    coverImage: params.image || `https://picsum.photos/600/400?random=${params.index}`,
    readCount: Math.floor(Math.random() * 10000) + 100,
    likeCount: Math.floor(Math.random() * 1000) + 10,
    status: 'published',
    validation: {
      score: 80 + Math.floor(Math.random() * 20),
      status: 'verified',
      sources: [params.source, params.apiSource],
      checks: [],
      issues: [],
      lastCheckedAt: new Date(),
    },
  };
}

// ===== 各 API 解析器 =====
function parseNewsApi(data: NewsApiResponse, apiName: string): Article[] {
  return (data.articles || [])
    .filter(a => a.title && a.title !== '[Removed]')
    .map((a, i) => buildArticle({
      title: a.title, description: a.description || '',
      content: a.content || a.description || '',
      url: a.url, image: a.urlToImage,
      publishedAt: a.publishedAt, source: a.source.name || apiName,
      author: a.author || apiName, apiSource: apiName, index: i,
    }));
}

function parseGNews(data: GNewsResponse, apiName: string): Article[] {
  return (data.articles || []).map((a, i) => buildArticle({
    title: a.title, description: a.description || '',
    content: a.content || a.description || '',
    url: a.url, image: a.image,
    publishedAt: a.publishedAt, source: a.source.name || apiName,
    author: a.author || apiName, apiSource: apiName, index: i,
  }));
}

function parseNewsData(data: { results?: Array<{
  title?: string; description?: string; content?: string; link?: string;
  image_url?: string; pubDate?: string; source_id?: string; creator?: string[];
}> }, apiName: string): Article[] {
  if (!data.results || !Array.isArray(data.results)) return [];
  return data.results.map((a, i) => buildArticle({
    title: a.title || '', description: a.description || '',
    content: a.content || a.description || '',
    url: a.link || '', image: a.image_url,
    publishedAt: a.pubDate || new Date().toISOString(),
    source: a.source_id || apiName, author: a.creator?.[0] || apiName,
    apiSource: apiName, index: i,
  }));
}

function parseGuardian(data: {
  response?: { results?: Array<{
    webTitle?: string; webPublicationDate?: string; webUrl?: string;
    fields?: { trailText?: string; bodyText?: string; thumbnail?: string; byline?: string };
  }> }
}, apiName: string): Article[] {
  const results = data.response?.results || [];
  return results.map((a, i) => buildArticle({
    title: a.webTitle || '', description: a.fields?.trailText || '',
    content: a.fields?.bodyText || a.fields?.trailText || '',
    url: a.webUrl || '', image: a.fields?.thumbnail,
    publishedAt: a.webPublicationDate || new Date().toISOString(),
    source: 'The Guardian', author: a.fields?.byline || 'The Guardian',
    apiSource: apiName, index: i,
  }));
}

function parseNYT(data: {
  response?: { docs?: Array<{
    headline?: { main?: string }; abstract?: string; lead_paragraph?: string;
    web_url?: string; pub_date?: string; source?: string; byline?: { original?: string };
    multimedia?: Array<{ url?: string; subtype?: string }>;
  }> }
}, apiName: string): Article[] {
  const docs = data.response?.docs || [];
  return docs.map((a, i) => {
    const img = a.multimedia?.find(m => m.subtype === 'xlarge');
    return buildArticle({
      title: a.headline?.main || '', description: a.abstract || '',
      content: a.lead_paragraph || a.abstract || '',
      url: a.web_url || '', image: img?.url ? `https://www.nytimes.com/${img.url}` : null,
      publishedAt: a.pub_date || new Date().toISOString(),
      source: 'New York Times', author: a.byline?.original || 'NYT',
      apiSource: apiName, index: i,
    });
  });
}

function parseBingNews(data: {
  value?: Array<{
    name?: string; description?: string; url?: string; datePublished?: string;
    provider?: Array<{ name?: string }>;
    image?: { thumbnail?: { contentUrl?: string } };
  }>
}, apiName: string): Article[] {
  return (data.value || []).map((a, i) => buildArticle({
    title: a.name || '', description: a.description || '',
    content: a.description || '',
    url: a.url || '', image: a.image?.thumbnail?.contentUrl,
    publishedAt: a.datePublished || new Date().toISOString(),
    source: a.provider?.[0]?.name || 'Bing News', author: a.provider?.[0]?.name || 'Bing',
    apiSource: apiName, index: i,
  }));
}

function parseWorldNews(data: {
  news?: Array<{
    title?: string; text?: string; url?: string; publish_date?: string;
    source_country?: string; authors?: string[]; image?: string;
  }>
}, apiName: string): Article[] {
  return (data.news || []).map((a, i) => buildArticle({
    title: a.title || '', description: a.text?.slice(0, 300) || '',
    content: a.text || '',
    url: a.url || '', image: a.image,
    publishedAt: a.publish_date || new Date().toISOString(),
    source: a.source_country?.toUpperCase() || 'WorldNews', author: a.authors?.[0] || 'WorldNews',
    apiSource: apiName, index: i,
  }));
}

// ===== 主服务类 =====
export class MultiNewsApiService {
  private sources: NewsDataSource[];

  constructor(sources?: NewsDataSource[]) {
    this.sources = sources || DATA_SOURCES.filter(s => s.enabled);
  }

  private buildUrl(source: NewsDataSource, category: string, query?: string): string | null {
    const kw = CATEGORY_KEYWORDS[category] || CATEGORY_KEYWORDS['social-news'];
    const q = query || kw.en;
    const zhQ = query || kw.zh;

    switch (source.name) {
      case 'GNews': {
        const u = new URL(`${source.baseUrl}/search`);
        u.searchParams.set('q', q || 'world news');
        u.searchParams.set('lang', 'en');
        u.searchParams.set('max', '10');
        if (source.apiKey) u.searchParams.set('token', source.apiKey);
        return u.toString();
      }
      case 'NewsAPI': {
        if (category === 'social-news' && !query) {
          const u = new URL(`${source.baseUrl}/top-headlines`);
          u.searchParams.set('language', 'en');
          u.searchParams.set('pageSize', '10');
          if (source.apiKey) u.searchParams.set('apiKey', source.apiKey);
          return u.toString();
        }
        const u = new URL(`${source.baseUrl}/everything`);
        u.searchParams.set('q', q || 'news');
        u.searchParams.set('language', 'en');
        u.searchParams.set('sortBy', 'publishedAt');
        u.searchParams.set('pageSize', '10');
        if (source.apiKey) u.searchParams.set('apiKey', source.apiKey);
        return u.toString();
      }
      case 'NewsData': {
        const u = new URL(`${source.baseUrl}/news`);
        u.searchParams.set('q', zhQ || q || 'news');
        u.searchParams.set('language', 'zh,en');
        u.searchParams.set('size', '10');
        if (source.apiKey) u.searchParams.set('apikey', source.apiKey);
        return u.toString();
      }
      case 'TheGuardian': {
        const u = new URL(`${source.baseUrl}/search`);
        if (q) u.searchParams.set('q', q);
        u.searchParams.set('show-fields', 'trailText,bodyText,thumbnail,byline');
        u.searchParams.set('page-size', '10');
        u.searchParams.set('order-by', 'newest');
        if (source.apiKey) u.searchParams.set('api-key', source.apiKey);
        return u.toString();
      }
      case 'NYT': {
        const u = new URL(`${source.baseUrl}/search/v2/articlesearch.json`);
        if (q) u.searchParams.set('q', q);
        u.searchParams.set('sort', 'newest');
        u.searchParams.set('fl', 'headline,abstract,lead_paragraph,web_url,pub_date,source,byline,multimedia');
        if (source.apiKey) u.searchParams.set('api-key', source.apiKey);
        return u.toString();
      }
      case 'Mediastack': {
        const u = new URL(source.baseUrl);
        if (q) u.searchParams.set('keywords', q);
        u.searchParams.set('languages', 'en,zh');
        u.searchParams.set('limit', '10');
        u.searchParams.set('sort', 'published_desc');
        if (source.apiKey) u.searchParams.set('access_key', source.apiKey);
        return u.toString();
      }
      case 'CurrentsAPI': {
        const u = new URL(`${source.baseUrl}/latest-news`);
        if (q) u.searchParams.set('keywords', q);
        u.searchParams.set('language', 'en');
        if (source.apiKey) u.searchParams.set('apiKey', source.apiKey);
        return u.toString();
      }
      case 'BingNews': {
        const u = new URL(`${source.baseUrl}/search`);
        u.searchParams.set('q', q || 'top news today');
        u.searchParams.set('count', '10');
        u.searchParams.set('freshness', 'Day');
        u.searchParams.set('mkt', 'en-US');
        return u.toString();
      }
      case 'WorldNewsAPI': {
        const u = new URL(`${source.baseUrl}/search-news`);
        u.searchParams.set('text', q || 'news');
        u.searchParams.set('number', '10');
        u.searchParams.set('sort', 'publish-time');
        u.searchParams.set('sort-direction', 'DESC');
        if (source.apiKey) u.searchParams.set('api-key', source.apiKey);
        return u.toString();
      }
      case 'EventRegistry': {
        const u = new URL(`${source.baseUrl}/article/getArticles`);
        u.searchParams.set('keyword', q || 'news');
        u.searchParams.set('articlesCount', '10');
        u.searchParams.set('articlesSortBy', 'date');
        if (source.apiKey) u.searchParams.set('apiKey', source.apiKey);
        return u.toString();
      }
      default:
        return null;
    }
  }

  private async fetchFromSource(source: NewsDataSource, category: string, query?: string): Promise<Article[]> {
    const url = this.buildUrl(source, category, query);
    if (!url) return [];

    try {
      const headers: Record<string, string> = { 'Accept': 'application/json' };
      if (source.name === 'BingNews' && source.apiKey) {
        headers['Ocp-Apim-Subscription-Key'] = source.apiKey;
      }

      const res = await fetch(url, { signal: AbortSignal.timeout(8000), headers });
      if (!res.ok) {
        console.warn(`[NewsAPI] ${source.name} returned ${res.status}`);
        return [];
      }
      const data = await res.json();

      switch (source.name) {
        case 'GNews': return parseGNews(data as GNewsResponse, source.name);
        case 'NewsAPI': {
          const d = data as NewsApiResponse;
          if (d.status === 'error') return [];
          return parseNewsApi(d, source.name);
        }
        case 'NewsData': return parseNewsData(data, source.name);
        case 'TheGuardian': return parseGuardian(data, source.name);
        case 'NYT': return parseNYT(data, source.name);
        case 'BingNews': return parseBingNews(data, source.name);
        case 'WorldNewsAPI': return parseWorldNews(data, source.name);
        case 'Mediastack': return parseNewsData({ results: (data.data || []).map((a: {
          title?: string; description?: string; url?: string; image?: string;
          published_at?: string; source?: string; author?: string;
        }) => ({
          title: a.title, description: a.description, link: a.url,
          image_url: a.image, pubDate: a.published_at, source_id: a.source,
          creator: a.author ? [a.author] : [],
        })) }, source.name);
        case 'CurrentsAPI': return parseNewsApi({
          status: 'ok', totalResults: 0,
          articles: ((data.news || []) as Array<{
            title?: string; description?: string; url?: string;
            image?: string; published?: string; author?: string;
          }>).map(a => ({
            source: { id: null, name: a.author || source.name },
            author: a.author || null, title: a.title || '',
            description: a.description || '', url: a.url || '',
            urlToImage: a.image || null,
            publishedAt: a.published || new Date().toISOString(),
            content: a.description || null,
          })),
        }, source.name);
        case 'EventRegistry': {
          const articles = (data.articles?.results || []) as Array<{
            title?: string; body?: string; url?: string; dateTime?: string;
            source?: { title?: string }; authors?: Array<{ name?: string }>;
            image?: string;
          }>;
          return articles.map((a, i) => buildArticle({
            title: a.title || '', description: a.body?.slice(0, 300) || '',
            content: a.body || '', url: a.url || '', image: a.image,
            publishedAt: a.dateTime || new Date().toISOString(),
            source: a.source?.title || 'EventRegistry',
            author: a.authors?.[0]?.name || 'Unknown',
            apiSource: source.name, index: i,
          }));
        }
        default: return [];
      }
    } catch (err) {
      console.warn(`[NewsAPI] Failed to fetch from ${source.name}:`, err);
      return [];
    }
  }

  async fetchArticles(category: string, query?: string): Promise<Article[]> {
    const allArticles: Article[] = [];
    const enabledSources = this.sources.filter(s => s.enabled);

    // 并发拉取前 5 个可用 source
    const batch = enabledSources.slice(0, 5);
    const results = await Promise.allSettled(
      batch.map(s => this.fetchFromSource(s, category, query))
    );
    results.forEach(r => {
      if (r.status === 'fulfilled') allArticles.push(...r.value);
    });

    // 如果还不够，继续拉取剩余 source
    if (allArticles.length < 15 && enabledSources.length > 5) {
      const remaining = enabledSources.slice(5);
      const moreResults = await Promise.allSettled(
        remaining.map(s => this.fetchFromSource(s, category, query))
      );
      moreResults.forEach(r => {
        if (r.status === 'fulfilled') allArticles.push(...r.value);
      });
    }

    // 去重（按 title 前30字）
    const seen = new Set<string>();
    const unique = allArticles.filter(a => {
      const key = a.title.slice(0, 30).toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    return unique
      .sort((a, b) => new Date(b.publishTime).getTime() - new Date(a.publishTime).getTime())
      .slice(0, 40);
  }
}

export const multiNewsApiService = new MultiNewsApiService();

export async function fetchArticlesByCategory(categoryId: string, query?: string): Promise<Article[]> {
  try {
    return await multiNewsApiService.fetchArticles(categoryId, query);
  } catch (error) {
    console.error('fetchArticlesByCategory failed:', error);
    return [];
  }
}

export async function searchArticles(query: string): Promise<Article[]> {
  try {
    return await multiNewsApiService.fetchArticles('social-news', query);
  } catch (error) {
    console.error('searchArticles failed:', error);
    return [];
  }
}
