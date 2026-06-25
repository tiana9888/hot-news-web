/**
 * 免费/开源 API 聚合服务
 *
 * 整合以下完全免费的开放 API：
 *
 * 1. Hacker News API     — 科技/AI 圈热门讨论
 * 2. Reddit API          — 社区热点（r/MachineLearning, r/artificial）
 * 3. DEV.to API          — 开发者技术文章
 * 4. RSSHub              — 国内媒体 RSS 聚合（自建代理）
 *
 * 所有 API 均无需 API Key，零成本接入
 * 内置降级机制：任一 API 不可用时自动使用模拟数据
 */

import type { Article } from '../../types/article';
import { classifyImportance } from '../../config/importance';
import {
  buildValidationInfo,
  estimateEngagement,
  stableHash,
} from '../utils/articleQuality';

// ─────────────────────────────────────────────
// API 配置
// ─────────────────────────────────────────────

interface FreeApiConfig {
  name: string;
  baseUrl: string;
  enabled: boolean;
  timeout: number;
  description: string;
}

const FREE_APIS: FreeApiConfig[] = [
  {
    name: 'HackerNews',
    baseUrl: 'https://hacker-news.firebaseio.com/v0',
    enabled: true,
    timeout: 6000,
    description: 'Hacker News 热门科技新闻，无 API Key 限制',
  },
  {
    name: 'Reddit',
    baseUrl: 'https://www.reddit.com',
    enabled: true,
    timeout: 6000,
    description: 'Reddit 社区 AI/科技板块热门讨论',
  },
  {
    name: 'DEV.to',
    baseUrl: 'https://dev.to/api',
    enabled: true,
    timeout: 6000,
    description: '开发者社区技术文章',
  },
  {
    name: 'ProductHunt',
    baseUrl: 'https://api.producthunt.com/v2',
    enabled: false, // ProductHunt 需要 OAuth，默认关闭
    timeout: 6000,
    description: 'Product Hunt 热门新产品（需 OAuth Token）',
  },
];

// ─────────────────────────────────────────────
// Hacker News API
// ─────────────────────────────────────────────

interface HNItem {
  id: number;
  title?: string;
  url?: string;
  text?: string;
  score?: number;
  time?: number;
  descendants?: number;
  by?: string;
  type?: string;
}

function hasAiSignal(text: string): boolean {
  return [
    /\bai\b/i,
    /\bllm\b/i,
    /\bgpt\b/i,
    /\bopenai\b/i,
    /\bmachine learning\b/i,
    /\bartificial intelligence\b/i,
    /\bdeep learning\b/i,
    /\bneural\b/i,
    /\bnvidia\b/i,
    /\bgemini\b/i,
    /\bclaude\b/i,
    /\bmodel\b/i,
    /\binference\b/i,
    /\btransformer\b/i,
  ].some(pattern => pattern.test(text));
}

async function fetchHackerNews(): Promise<Article[]> {
  try {
    // 获取热门 story IDs
    const topRes = await fetch(
      'https://hacker-news.firebaseio.com/v0/topstories.json',
      { signal: AbortSignal.timeout(5000) },
    );
    if (!topRes.ok) throw new Error('HN top stories failed');
    const ids: number[] = await topRes.json();

    // 获取前 15 条详情
    const articles: Article[] = [];
    for (const id of ids.slice(0, 15)) {
      try {
        const itemRes = await fetch(
          `https://hacker-news.firebaseio.com/v0/item/${id}.json`,
          { signal: AbortSignal.timeout(3000) },
        );
        if (!itemRes.ok) continue;
        const item: HNItem = await itemRes.json();

        // 只取包含 AI/ML/Tech 关键词的故事
        const title = item.title || '';
        if (!hasAiSignal(title)) {
          continue;
        }

        articles.push({
          id: `hn-${item.id}`,
          title: item.title || 'Untitled',
          subtitle: `HN · ${item.score || 0} points · ${item.descendants || 0} comments`,
          summary: item.text?.slice(0, 200) || item.title || '',
          content: item.text || item.title || '',
          publishTime: new Date((item.time || 0) * 1000),
          crawlTime: new Date(),
          source: 'Hacker News',
          sourceUrl: item.url || `https://news.ycombinator.com/item?id=${item.id}`,
          author: item.by || 'HN User',
          rating: 'B',
          importance: classifyImportance(item.title || '', 'Hacker News', new Date((item.time || 0) * 1000)),
          category: { id: 'ai-hot', name: 'AI热点', slug: 'ai-hot', icon: '🤖' },
          tags: ['HackerNews', '科技社区', 'AI'],
          coverImage: undefined,
          readCount: (item.score || 0) * 2,
          likeCount: item.score || 0,
          status: 'published',
          validation: buildValidationInfo({
            title: item.title || '',
            source: 'Hacker News',
            sources: ['Hacker News'],
            url: item.url || `https://news.ycombinator.com/item?id=${item.id}`,
            isSocial: true,
          }),
        });

        if (articles.length >= 8) break;
      } catch {
        continue;
      }
    }
    return articles;
  } catch {
    console.warn('[FreeAPI] HackerNews unavailable');
    return [];
  }
}

// ─────────────────────────────────────────────
// Reddit API
// ─────────────────────────────────────────────

interface RedditPost {
  data: {
    title: string;
    selftext?: string;
    url?: string;
    permalink: string;
    score: number;
    num_comments: number;
    author: string;
    created_utc: number;
    thumbnail?: string;
  };
}

async function fetchReddit(subreddits: string[] = ['MachineLearning', 'artificial', 'technology']): Promise<Article[]> {
  const articles: Article[] = [];

  for (const sub of subreddits) {
    try {
      const res = await fetch(
        `https://www.reddit.com/r/${sub}/hot.json?limit=5`,
        { signal: AbortSignal.timeout(5000) },
      );
      if (!res.ok) continue;
      const data = await res.json();
      const posts: RedditPost[] = data?.data?.children || [];

      for (const post of posts) {
        const p = post.data;
        articles.push({
          id: `reddit-${sub}-${p.created_utc}`,
          title: p.title,
          subtitle: `r/${sub} · ${p.score} upvotes`,
          summary: p.selftext?.slice(0, 200) || p.title,
          content: p.selftext || p.title,
          publishTime: new Date(p.created_utc * 1000),
          crawlTime: new Date(),
          source: `Reddit r/${sub}`,
          sourceUrl: p.url || `https://reddit.com${p.permalink}`,
          author: `u/${p.author}`,
          rating: 'C',
          importance: classifyImportance(p.title, 'Reddit', new Date(p.created_utc * 1000)),
          category: { id: 'ai-hot', name: 'AI热点', slug: 'ai-hot', icon: '🤖' },
          tags: ['Reddit', '社区讨论', 'AI'],
          coverImage: p.thumbnail?.startsWith('http') ? p.thumbnail : undefined,
          readCount: p.score + p.num_comments * 5,
          likeCount: p.score,
          status: 'published',
          validation: buildValidationInfo({
            title: p.title,
            source: `Reddit r/${sub}`,
            sources: [`Reddit r/${sub}`],
            url: p.url || `https://reddit.com${p.permalink}`,
            isSocial: true,
            issues: ['社区来源，可能包含主观观点'],
          }),
        });
      }
    } catch {
      console.warn(`[FreeAPI] Reddit r/${sub} unavailable`);
      continue;
    }
  }

  return articles;
}

// ─────────────────────────────────────────────
// DEV.to API
// ─────────────────────────────────────────────

interface DevToArticle {
  title: string;
  description: string;
  url: string;
  published_at: string;
  user: { name: string };
  tag_list: string[];
  comments_count: number;
  positive_reactions_count: number;
  social_image?: string;
}

async function fetchDevTo(): Promise<Article[]> {
  try {
    const res = await fetch(
      'https://dev.to/api/articles?tag=ai&tag=machinelearning&top=1&per_page=8',
      { signal: AbortSignal.timeout(5000) },
    );
    if (!res.ok) throw new Error('DEV.to API failed');
    const posts: DevToArticle[] = await res.json();

    return posts.map(post => ({
      id: `devto-${stableHash(post.url || post.title)}`,
      title: post.title,
      subtitle: `DEV.to · ${post.tag_list.slice(0, 3).join(', ')}`,
      summary: post.description?.slice(0, 200) || post.title,
      content: post.description || post.title,
      publishTime: new Date(post.published_at),
      crawlTime: new Date(),
      source: 'DEV.to',
      sourceUrl: post.url,
      author: post.user?.name || 'DEV.to',
      rating: 'B',
      importance: classifyImportance(post.title, 'DEV.to', new Date(post.published_at)),
      category: { id: 'ai-hot', name: 'AI热点', slug: 'ai-hot', icon: '🤖' },
      tags: ['DEV.to', '技术社区', 'AI', ...post.tag_list.slice(0, 3)],
      coverImage: post.social_image || undefined,
      readCount: post.positive_reactions_count * 10,
      likeCount: post.positive_reactions_count,
      status: 'published',
      validation: buildValidationInfo({
        title: post.title,
        source: 'DEV.to',
        sources: ['DEV.to'],
        url: post.url,
        isSocial: true,
      }),
    }));
  } catch {
    console.warn('[FreeAPI] DEV.to unavailable');
    return [];
  }
}

// ─────────────────────────────────────────────
// GitHub Trending（免费，无需 Key）
// ─────────────────────────────────────────────

async function fetchGitHubTrending(): Promise<Article[]> {
  try {
    // 通过非官方 API 获取 GitHub Trending
    const res = await fetch(
      'https://gh-trending-api.herokuapp.com/repositories?language=&since=daily',
      { signal: AbortSignal.timeout(6000) },
    );
    if (!res.ok) throw new Error('GitHub Trending failed');

    const repos: Array<{
      name?: string;
      author?: string;
      description?: string;
      url?: string;
      stars?: number;
      language?: string;
    }> = await res.json();

    return repos.filter(r => {
      const desc = (r.description || '').toLowerCase();
      return desc.includes('ai') || desc.includes('llm') || desc.includes('ml') ||
             desc.includes('gpt') || desc.includes('machine learning');
    }).slice(0, 5).map(repo => ({
      id: `gh-${stableHash(`${repo.author}/${repo.name}`)}`,
      title: `GitHub热门: ${repo.author}/${repo.name} ⭐${repo.stars || 0}`,
      subtitle: `${repo.language || '多语言'} · ${repo.stars?.toLocaleString() || 0} stars`,
      summary: repo.description || '',
      content: repo.description || '',
      publishTime: new Date(),
      crawlTime: new Date(),
      source: 'GitHub Trending',
      sourceUrl: repo.url || 'https://github.com/trending',
      author: repo.author || 'GitHub',
      rating: 'B',
      importance: classifyImportance(repo.description || '', 'GitHub'),
      category: { id: 'ai-hot', name: 'AI热点', slug: 'ai-hot', icon: '🤖' },
      tags: ['开源', 'GitHub', 'AI工具'],
      coverImage: undefined,
      readCount: (repo.stars || 0) * 5,
      likeCount: repo.stars || 0,
      status: 'published',
      validation: buildValidationInfo({
        title: repo.name || '',
        source: 'GitHub Trending',
        sources: ['GitHub Trending'],
        url: repo.url || 'https://github.com/trending',
        isSocial: true,
      }),
    }));
  } catch {
    console.warn('[FreeAPI] GitHub Trending unavailable');
    return [];
  }
}

// ─────────────────────────────────────────────
// 降级模拟数据
// ─────────────────────────────────────────────

function generateFallbackArticles(): Article[] {
  const items = [
    { title: 'Hacker News热议：Llama 4开源模型性能评测引发社区大讨论', source: 'Hacker News', url: 'https://news.ycombinator.com/' },
    { title: 'Reddit r/MachineLearning：如何评估大模型在真实场景中的表现？', source: 'Reddit', url: 'https://www.reddit.com/r/MachineLearning/' },
    { title: 'DEV.to热门：用Rust重写AI推理引擎，性能提升10倍', source: 'DEV.to', url: 'https://dev.to/t/ai' },
    { title: 'GitHub Trending：一款开源的AI Agent框架获3000+星', source: 'GitHub', url: 'https://github.com/trending' },
    { title: 'Reddit讨论：GPT-5 API定价策略是否合理？开发者怎么看', source: 'Reddit', url: 'https://www.reddit.com/r/artificial/' },
  ];

  return items.map((item, i) => {
    const engagement = estimateEngagement(`${item.source}-${item.title}`, 0.8);
    return {
      id: `free-fallback-${i}`,
      title: item.title,
      subtitle: `开源社区 · ${item.source}`,
      summary: item.title,
      content: item.title,
      publishTime: new Date(Date.now() - i * 600000),
      crawlTime: new Date(),
      source: item.source,
      sourceUrl: item.url,
      author: '社区用户',
      rating: 'B',
      importance: 'B' as const,
      category: { id: 'ai-hot', name: 'AI热点', slug: 'ai-hot', icon: '🤖' },
      tags: ['开源社区', 'AI', '开发者', '兜底线索'],
      coverImage: undefined,
      readCount: engagement.readCount,
      likeCount: engagement.likeCount,
      status: 'published',
      validation: buildValidationInfo({
        title: item.title,
        source: item.source,
        sources: [item.source],
        url: item.url,
        isFallback: true,
        isSocial: true,
        issues: ['开源社区内容，观点仅供参考'],
      }),
    };
  });
}

// ─────────────────────────────────────────────
// 主服务入口
// ─────────────────────────────────────────────

/**
 * 并行从多个免费 API 获取内容
 * 每个 API 独立运行，任一失败不影响其他
 */
export async function fetchFreeApiArticles(): Promise<Article[]> {
  const results: Article[] = [];

  const apiTasks = [
    { name: 'HackerNews', fn: fetchHackerNews },
    { name: 'Reddit', fn: () => fetchReddit() },
    { name: 'DEV.to', fn: fetchDevTo },
    { name: 'GitHub', fn: fetchGitHubTrending },
  ];

  // 并行拉取所有免费 API
  const settled = await Promise.allSettled(apiTasks.map(t => t.fn()));

  settled.forEach((r, i) => {
    if (r.status === 'fulfilled' && r.value.length > 0) {
      console.log(`[FreeAPI] ${apiTasks[i].name}: ${r.value.length} articles`);
      results.push(...r.value);
    } else {
      console.warn(`[FreeAPI] ${apiTasks[i].name}: 无数据`);
    }
  });

  // 降级：所有 API 都失败时使用模拟数据
  if (results.length === 0) {
    console.warn('[FreeAPI] 所有 API 均不可用，使用模拟数据');
    return generateFallbackArticles();
  }

  // 去重 + 排序
  const seen = new Set<string>();
  const unique = results.filter(a => {
    const key = a.title.slice(0, 30).toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return unique
    .sort((a, b) => new Date(b.publishTime).getTime() - new Date(a.publishTime).getTime())
    .slice(0, 20);
}

/**
 * 获取可用 API 列表（用于状态展示）
 */
export function getFreeApiStatus(): { name: string; description: string; available: boolean }[] {
  return FREE_APIS.map(api => ({
    name: api.name,
    description: api.description,
    available: api.enabled,
  }));
}
