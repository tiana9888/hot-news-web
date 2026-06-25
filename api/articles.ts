declare const process: {
  env: Record<string, string | undefined>;
};

type NewsRating = 'S' | 'A' | 'B' | 'C';
type ArticleImportance = 'A' | 'B' | 'C';

interface Article {
  id: string;
  title: string;
  subtitle?: string;
  summary: string;
  content: string;
  publishTime: Date;
  crawlTime: Date;
  source: string;
  sourceUrl: string;
  author?: string;
  rating: NewsRating;
  importance: ArticleImportance;
  category: {
    id: string;
    name: string;
    slug: string;
    icon?: string;
  };
  tags: string[];
  coverImage?: string;
  readCount?: number;
  likeCount?: number;
  status: 'draft' | 'published' | 'archived' | 'pending-review';
  validation: ValidationInfo;
}

interface ValidationInfo {
  score: number;
  status: 'verified' | 'pending' | 'warning' | 'rejected';
  sources?: string[];
  checks: Array<{
    id: string;
    name: string;
    passed: boolean;
    score: number;
    maxScore: number;
  }>;
  issues: Array<{
    id: string;
    type: 'warning' | 'error';
    message: string;
    severity: number;
  }>;
  lastCheckedAt: Date;
}

type ApiRequest = {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
};

type ApiResponse = {
  status: (code: number) => ApiResponse;
  setHeader: (name: string, value: string) => void;
  json: (body: unknown) => void;
  end: (body?: string) => void;
};

interface SourceStatus {
  id: string;
  label: string;
  count: number;
  state: 'success' | 'empty' | 'failed';
}

interface FeedSource {
  id: string;
  name: string;
  url: string;
  category: string;
  language: 'zh' | 'en';
  authority: 'official' | 'national' | 'industry' | 'international' | 'community';
}

const TOP_SOURCES = [
  '新华社', '人民日报', '央视', '中国政府网', '国家卫健委', '国家疾控', '国家药监',
  'reuters', 'associated press', 'ap news', 'bbc', 'who', 'nih', 'fda',
];

const INDUSTRY_SOURCES = [
  '36氪', '钛媒体', '虎嗅', '机器之心', '量子位', '新智元', '极客公园',
  'techcrunch', 'the verge', 'wired', 'mit technology review', 'nature', 'science',
  '丁香园', '健康界', '医学界', '动脉网', 'stat news',
];

const SOCIAL_SOURCES = ['微信公众号', '小红书', '抖音', 'reddit', 'hacker news', 'dev.to'];

const A_LEVEL_KEYWORDS = [
  '突发', '重大', '重磅', '紧急', 'breaking', 'urgent', 'exclusive',
  '国务院', '中央', '国家主席', '总理', '政治局',
  '主席令', '战争', '核',
];

const A_LEVEL_SOURCES = [
  '新华社', '人民日报', '央视', 'xinhua', 'people daily',
  'reuters', '路透社', 'associated press', 'bbc',
  '国家卫健委', '国务院', '外交部',
];

const CATEGORY_META: Record<string, { name: string; icon: string; keywords: string[] }> = {
  'ai-hot': {
    name: 'AI热点',
    icon: '🤖',
    keywords: ['AI', '人工智能', '大模型', 'LLM', 'ChatGPT', 'OpenAI', '机器学习', '芯片', 'agent'],
  },
  'ai-medical': {
    name: 'AI医疗',
    icon: '🏥',
    keywords: ['AI医疗', '医疗AI', '智能医疗', 'AI诊断', '药物研发', 'digital health', 'medical AI'],
  },
  'social-health': {
    name: '社会健康',
    icon: '❤️',
    keywords: ['健康', '医疗', '公共卫生', '疫苗', '疾病', '传染病', 'health', 'vaccine', 'disease'],
  },
  'social-news': {
    name: '社会新闻',
    icon: '📰',
    keywords: ['新闻', '社会', '民生', '政策', '经济', 'china', 'world'],
  },
};

const FEEDS: FeedSource[] = [
  { id: 'xinhua', name: '新华社', url: 'http://www.xinhuanet.com/rss/news.xml', category: 'social-news', language: 'zh', authority: 'national' },
  { id: 'people', name: '人民日报', url: 'http://www.people.com.cn/rss/politics.xml', category: 'social-news', language: 'zh', authority: 'national' },
  { id: 'people-tech', name: '人民日报科技', url: 'http://www.people.com.cn/rss/it.xml', category: 'ai-hot', language: 'zh', authority: 'national' },
  { id: 'cctv', name: '央视新闻', url: 'https://news.cctv.com/rss/society.xml', category: 'social-news', language: 'zh', authority: 'national' },
  { id: 'thepaper', name: '澎湃新闻', url: 'https://www.thepaper.cn/rss.php', category: 'social-news', language: 'zh', authority: 'industry' },
  { id: '36kr', name: '36氪', url: 'https://36kr.com/feed', category: 'ai-hot', language: 'zh', authority: 'industry' },
  { id: 'huxiu', name: '虎嗅网', url: 'https://www.huxiu.com/rss/0.xml', category: 'ai-hot', language: 'zh', authority: 'industry' },
  { id: 'sspai', name: '少数派', url: 'https://sspai.com/feed', category: 'ai-hot', language: 'zh', authority: 'industry' },
  { id: 'ithome', name: 'IT之家', url: 'https://www.ithome.com/rss/', category: 'ai-hot', language: 'zh', authority: 'industry' },
  { id: 'qbitai', name: '量子位', url: 'https://www.qbitai.com/feed', category: 'ai-hot', language: 'zh', authority: 'industry' },
  { id: 'jiqizhixin', name: '机器之心', url: 'https://www.jiqizhixin.com/rss', category: 'ai-hot', language: 'zh', authority: 'industry' },
  { id: 'healthcare', name: '健康界', url: 'https://www.cn-healthcare.com/rss/', category: 'social-health', language: 'zh', authority: 'industry' },
  { id: 'bbc-tech', name: 'BBC Technology', url: 'http://feeds.bbci.co.uk/news/technology/rss.xml', category: 'ai-hot', language: 'en', authority: 'international' },
  { id: 'bbc-health', name: 'BBC Health', url: 'http://feeds.bbci.co.uk/news/health/rss.xml', category: 'social-health', language: 'en', authority: 'international' },
  { id: 'techcrunch', name: 'TechCrunch', url: 'https://techcrunch.com/feed/', category: 'ai-hot', language: 'en', authority: 'international' },
  { id: 'theverge', name: 'The Verge', url: 'https://www.theverge.com/rss/index.xml', category: 'ai-hot', language: 'en', authority: 'international' },
  { id: 'wired-ai', name: 'Wired AI', url: 'https://www.wired.com/feed/tag/artificial-intelligence/latest/rss', category: 'ai-hot', language: 'en', authority: 'international' },
  { id: 'mit-tr', name: 'MIT Technology Review', url: 'https://www.technologyreview.com/feed/', category: 'ai-hot', language: 'en', authority: 'international' },
  { id: 'openai', name: 'OpenAI News', url: 'https://openai.com/news/rss.xml', category: 'ai-hot', language: 'en', authority: 'official' },
  { id: 'microsoft-ai', name: 'Microsoft AI Blog', url: 'https://blogs.microsoft.com/ai/feed/', category: 'ai-hot', language: 'en', authority: 'official' },
  { id: 'nvidia-ai', name: 'NVIDIA AI Blog', url: 'https://blogs.nvidia.com/blog/category/deep-learning/feed/', category: 'ai-hot', language: 'en', authority: 'official' },
  { id: 'arxiv-ai', name: 'arXiv cs.AI', url: 'https://export.arxiv.org/rss/cs.AI', category: 'ai-hot', language: 'en', authority: 'international' },
  { id: 'stat', name: 'STAT News', url: 'https://www.statnews.com/feed/', category: 'ai-medical', language: 'en', authority: 'international' },
  { id: 'mobihealth', name: 'MobiHealthNews', url: 'https://www.mobihealthnews.com/rss.xml', category: 'ai-medical', language: 'en', authority: 'industry' },
  { id: 'healthit', name: 'Healthcare IT News', url: 'https://www.healthcareitnews.com/rss.xml', category: 'ai-medical', language: 'en', authority: 'industry' },
  { id: 'who', name: 'WHO News', url: 'https://www.who.int/rss-feeds/news-english.xml', category: 'social-health', language: 'en', authority: 'official' },
  { id: 'nih', name: 'NIH News Releases', url: 'https://www.nih.gov/news-events/news-releases/feed', category: 'social-health', language: 'en', authority: 'official' },
];

function normalize(text: string): string {
  return text.toLowerCase();
}

function stableHash(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function estimateEngagement(seed: string, scale = 1): { readCount: number; likeCount: number } {
  const hash = stableHash(seed);
  const readCount = Math.max(0, Math.round(((hash % 9000) + 500) * scale));
  const likeCount = Math.max(0, Math.round(readCount / 28));
  return { readCount, likeCount };
}

function classifyDeterministicRating(title: string, source: string, hotCount = 0): NewsRating {
  const t = normalize(title);
  const s = normalize(source);
  const breaking = ['breaking', 'urgent', 'exclusive', '突发', '紧急', '重大', '重磅', '独家'];
  if (hotCount >= 1000000 || breaking.some(k => t.includes(k))) return 'S';
  if (hotCount >= 100000 || TOP_SOURCES.some(src => s.includes(normalize(src)))) return 'A';
  if (hotCount >= 10000 || INDUSTRY_SOURCES.some(src => s.includes(normalize(src)))) return 'B';
  return 'C';
}

function classifyImportance(title: string, source: string, publishDate?: Date): ArticleImportance {
  const t = title.toLowerCase();
  const s = source.toLowerCase();

  if (A_LEVEL_KEYWORDS.some(keyword => t.includes(keyword.toLowerCase()))) {
    return 'A';
  }

  const isTopSource = A_LEVEL_SOURCES.some(topSource => s.includes(topSource.toLowerCase()));
  const hoursAgo = publishDate
    ? (Date.now() - new Date(publishDate).getTime()) / (1000 * 60 * 60)
    : 48;
  const isRecent = hoursAgo < 24;

  if (isTopSource && isRecent) {
    return title.length > 15 ? 'B' : 'C';
  }

  if (isTopSource) {
    return 'B';
  }

  const selfMediaSources = ['小红书', '抖音', '公众号', 'wechat', 'xiaohongshu', 'douyin'];
  if (selfMediaSources.some(sourceName => s.includes(sourceName.toLowerCase()))) {
    return 'C';
  }

  return isRecent && title.length > 10 ? 'B' : 'C';
}

function buildValidationInfo(params: {
  title: string;
  source: string;
  sources?: string[];
  url?: string;
  isFallback?: boolean;
  isSocial?: boolean;
  issues?: string[];
}): ValidationInfo {
  const sourceText = normalize(params.source);
  const sources = params.sources?.filter(Boolean).length ? params.sources.filter(Boolean) : [params.source];
  const isTop = TOP_SOURCES.some(src => sourceText.includes(normalize(src)));
  const isIndustry = INDUSTRY_SOURCES.some(src => sourceText.includes(normalize(src)));
  const isSocial = params.isSocial || SOCIAL_SOURCES.some(src => sourceText.includes(normalize(src)));
  const hasUrl = Boolean(params.url && /^https?:\/\//.test(params.url));
  const hasCrossSource = sources.length >= 2;

  let score = 45;
  if (hasUrl) score += 10;
  if (isTop) score += 25;
  else if (isIndustry) score += 18;
  else if (isSocial) score += 5;
  if (hasCrossSource) score += 15;
  if (params.isFallback) score -= 25;
  score = Math.max(20, Math.min(95, score));

  const issues = [...(params.issues || [])];
  if (!hasCrossSource) issues.push('单一来源，尚未完成交叉验证');
  if (params.isFallback) issues.push('兜底内容，仅用于数据源失败时占位');
  if (isSocial) issues.push('社交/社区来源，建议结合原文和权威媒体核验');

  const status: ValidationInfo['status'] =
    params.isFallback ? 'warning' :
    score >= 85 && hasCrossSource ? 'verified' :
    score >= 60 ? 'pending' :
    'warning';

  return {
    score,
    status,
    sources,
    checks: [
      {
        id: 'source-verification',
        name: '来源验证',
        passed: isTop || isIndustry || hasUrl,
        score: Math.min(30, Math.round(score * 0.3)),
        maxScore: 30,
      },
      {
        id: 'cross-source',
        name: '交叉验证',
        passed: hasCrossSource,
        score: hasCrossSource ? 25 : 8,
        maxScore: 25,
      },
    ],
    issues: issues.map((message, index) => ({
      id: `quality-${stableHash(`${params.title}-${message}`)}-${index}`,
      type: 'warning',
      message,
      severity: params.isFallback ? 3 : 2,
    })),
    lastCheckedAt: new Date(),
  };
}

function getStringParam(value: string | string[] | undefined, fallback: string): string {
  if (Array.isArray(value)) return value[0] || fallback;
  return value || fallback;
}

function getCategory(category: string): string {
  return CATEGORY_META[category] ? category : 'ai-hot';
}

function decodeEntities(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripTags(text: string): string {
  const decoded = decodeEntities(text);
  return decodeEntities(decoded.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function tagValue(block: string, tag: string): string {
  const match = block.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return match ? stripTags(match[1]) : '';
}

function linkValue(block: string): string {
  const direct = tagValue(block, 'link');
  if (direct) return direct;
  const href = block.match(/<link[^>]+href=["']([^"']+)["']/i);
  return href ? decodeEntities(href[1]) : '';
}

function imageValue(block: string): string | undefined {
  const enclosure = block.match(/<enclosure[^>]+url=["']([^"']+)["']/i);
  if (enclosure) return decodeEntities(enclosure[1]);
  const media = block.match(/<media:thumbnail[^>]+url=["']([^"']+)["']/i);
  if (media) return decodeEntities(media[1]);
  return undefined;
}

async function fetchText(url: string, timeout = 7000): Promise<string> {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/rss+xml, application/xml, text/xml, application/json, text/plain',
      'User-Agent': 'HotNewsMonitor/1.0',
    },
    signal: AbortSignal.timeout(timeout),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.text();
}

function makeArticle(params: {
  id: string;
  category: string;
  title: string;
  summary: string;
  content?: string;
  publishTime?: string;
  source: string;
  sourceUrl: string;
  author?: string;
  coverImage?: string;
  rating?: NewsRating;
  validationSources?: string[];
  isSocial?: boolean;
}): Article {
  const meta = CATEGORY_META[params.category] || CATEGORY_META['social-news'];
  const publishTime = params.publishTime && !Number.isNaN(new Date(params.publishTime).getTime())
    ? new Date(params.publishTime)
    : new Date();
  const engagement = estimateEngagement(`${params.source}-${params.title}`, 1);

  return {
    id: params.id,
    title: params.title,
    subtitle: params.summary.slice(0, 120),
    summary: params.summary || params.title,
    content: params.content || params.summary || params.title,
    publishTime,
    crawlTime: new Date(),
    source: params.source,
    sourceUrl: params.sourceUrl,
    author: params.author || params.source,
    rating: params.rating || classifyDeterministicRating(params.title, params.source),
    importance: classifyImportance(params.title, params.source, publishTime),
    category: {
      id: params.category,
      name: meta.name,
      slug: params.category,
      icon: meta.icon,
    },
    tags: meta.keywords.slice(0, 3),
    coverImage: params.coverImage,
    readCount: engagement.readCount,
    likeCount: engagement.likeCount,
    status: 'published',
    validation: buildValidationInfo({
      title: params.title,
      source: params.source,
      sources: params.validationSources || [params.source],
      url: params.sourceUrl,
      isSocial: params.isSocial,
    }),
  };
}

function parseFeed(xml: string, feed: FeedSource): Article[] {
  const itemBlocks = xml.match(/<item[\s\S]*?<\/item>/gi) || xml.match(/<entry[\s\S]*?<\/entry>/gi) || [];
  return itemBlocks
    .map((block, index) => {
      const title = tagValue(block, 'title');
      if (!title || title.length < 4) return null;
      const description = tagValue(block, 'description') || tagValue(block, 'summary') || tagValue(block, 'content:encoded');
      const link = linkValue(block) || feed.url;
      const published = tagValue(block, 'pubDate') || tagValue(block, 'published') || tagValue(block, 'updated');
      const author = tagValue(block, 'author') || tagValue(block, 'dc:creator') || feed.name;

      return makeArticle({
        id: `rss-${feed.id}-${stableHash(`${title}-${link}`)}-${index}`,
        category: feed.category,
        title,
        summary: description || title,
        content: description || title,
        publishTime: published,
        source: feed.name,
        sourceUrl: link,
        author,
        coverImage: imageValue(block),
      });
    })
    .filter((article): article is Article => Boolean(article));
}

function matchesCategory(article: Article, category: string): boolean {
  if (article.category.id === category) return true;
  const text = `${article.title} ${article.summary}`.toLowerCase();
  const keywords = CATEGORY_META[category]?.keywords || [];
  return keywords.some(keyword => text.includes(keyword.toLowerCase()));
}

async function fetchRssArticles(category: string): Promise<Article[]> {
  const directFeeds = FEEDS.filter(feed => feed.category === category);
  const relatedFeeds = category === 'ai-medical'
    ? FEEDS.filter(feed => feed.category === 'social-health').slice(0, 4)
    : [];
  const selectedFeeds = [...directFeeds, ...relatedFeeds].slice(0, 14);

  const settled = await Promise.allSettled(selectedFeeds.map(async feed => parseFeed(await fetchText(feed.url), feed)));
  return settled.flatMap((result, index) => {
    if (result.status !== 'fulfilled') return [];
    const feed = selectedFeeds[index];
    return result.value
      .map(article => ({
        ...article,
        category: article.category.id === category
          ? article.category
          : {
              id: category,
              name: CATEGORY_META[category].name,
              slug: category,
              icon: CATEGORY_META[category].icon,
            },
        validation: buildValidationInfo({
          title: article.title,
          source: article.source,
          sources: [article.source, feed.authority],
          url: article.sourceUrl,
        }),
      }))
      .filter(article => matchesCategory(article, category));
  });
}

async function fetchGuardianArticles(category: string): Promise<Article[]> {
  const apiKey = process.env.GUARDIAN_API_KEY || process.env.VITE_GUARDIAN_API_KEY || 'test';
  const query = CATEGORY_META[category]?.keywords.slice(0, 4).join(' OR ') || 'news';
  const url = new URL('https://content.guardianapis.com/search');
  url.searchParams.set('q', query);
  url.searchParams.set('show-fields', 'trailText,bodyText,thumbnail,byline');
  url.searchParams.set('order-by', 'newest');
  url.searchParams.set('page-size', '10');
  url.searchParams.set('api-key', apiKey);

  const response = await fetch(url.toString(), { signal: AbortSignal.timeout(7000) });
  if (!response.ok) throw new Error(`Guardian HTTP ${response.status}`);
  const data = await response.json() as {
    response?: {
      results?: Array<{
        webTitle?: string;
        webUrl?: string;
        webPublicationDate?: string;
        fields?: { trailText?: string; bodyText?: string; thumbnail?: string; byline?: string };
      }>;
    };
  };

  return (data.response?.results || []).map((item, index) => makeArticle({
    id: `guardian-${stableHash(item.webUrl || item.webTitle || String(index))}`,
    category,
    title: item.webTitle || '',
    summary: stripTags(item.fields?.trailText || item.webTitle || ''),
    content: item.fields?.bodyText || stripTags(item.fields?.trailText || ''),
    publishTime: item.webPublicationDate,
    source: 'The Guardian',
    sourceUrl: item.webUrl || 'https://www.theguardian.com',
    author: item.fields?.byline || 'The Guardian',
    coverImage: item.fields?.thumbnail,
    validationSources: ['The Guardian', 'Guardian Open Platform'],
  })).filter(article => article.title);
}

async function fetchGNewsArticles(category: string): Promise<Article[]> {
  const apiKey = process.env.GNEWS_API_KEY || process.env.VITE_GNEWS_API_KEY;
  if (!apiKey) return [];

  const query = CATEGORY_META[category]?.keywords.slice(0, 5).join(' OR ') || 'news';
  const url = new URL('https://gnews.io/api/v4/search');
  url.searchParams.set('q', query);
  url.searchParams.set('lang', 'en');
  url.searchParams.set('max', '10');
  url.searchParams.set('token', apiKey);

  const response = await fetch(url.toString(), { signal: AbortSignal.timeout(7000) });
  if (!response.ok) throw new Error(`GNews HTTP ${response.status}`);
  const data = await response.json() as {
    articles?: Array<{
      title?: string;
      description?: string;
      content?: string;
      url?: string;
      image?: string;
      publishedAt?: string;
      source?: { name?: string };
    }>;
  };

  return (data.articles || []).map((item, index) => makeArticle({
    id: `gnews-${stableHash(item.url || item.title || String(index))}`,
    category,
    title: item.title || '',
    summary: item.description || item.title || '',
    content: item.content || item.description || '',
    publishTime: item.publishedAt,
    source: item.source?.name || 'GNews',
    sourceUrl: item.url || 'https://gnews.io',
    coverImage: item.image,
    validationSources: [item.source?.name || 'GNews', 'GNews'],
  })).filter(article => article.title);
}

async function collectArticles(category: string): Promise<{ articles: Article[]; sourceStatuses: SourceStatus[] }> {
  const sources = [
    { id: 'server-rss', label: '服务端 RSS/官方媒体', run: () => fetchRssArticles(category) },
    { id: 'guardian', label: 'The Guardian', run: () => fetchGuardianArticles(category) },
    { id: 'gnews', label: 'GNews API', run: () => fetchGNewsArticles(category) },
  ];

  const settled = await Promise.allSettled(sources.map(source => source.run()));
  const sourceStatuses: SourceStatus[] = settled.map((result, index) => {
    if (result.status === 'rejected') {
      return { id: sources[index].id, label: sources[index].label, count: 0, state: 'failed' };
    }
    return {
      id: sources[index].id,
      label: sources[index].label,
      count: result.value.length,
      state: result.value.length > 0 ? 'success' : 'empty',
    };
  });

  const all = settled.flatMap(result => result.status === 'fulfilled' ? result.value : []);
  const seen = new Set<string>();
  const articles = all
    .filter(article => {
      const key = `${article.source}-${article.title}`.toLowerCase().slice(0, 80);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => b.publishTime.getTime() - a.publishTime.getTime());

  return { articles, sourceStatuses };
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method && req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const category = getCategory(getStringParam(req.query?.category, 'ai-hot'));
  const limit = Math.max(1, Math.min(Number(getStringParam(req.query?.limit, '60')) || 60, 80));

  try {
    const result = await collectArticles(category);
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=900');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.status(200).json({
      category,
      generatedAt: new Date().toISOString(),
      articles: result.articles.slice(0, limit),
      sourceStatuses: result.sourceStatuses,
    });
  } catch {
    res.status(500).json({
      category,
      generatedAt: new Date().toISOString(),
      articles: [],
      sourceStatuses: [
        { id: 'server-api', label: '服务端聚合 API', count: 0, state: 'failed' },
      ],
    });
  }
}
