import type { Article } from '../../types/article';

export interface SourceStatus {
  id: string;
  label: string;
  count: number;
  state: 'success' | 'empty' | 'failed';
}

export interface ArticlePipelineResult {
  articles: Article[];
  sourceStatuses: SourceStatus[];
}

interface SerializedArticle extends Omit<Article, 'publishTime' | 'crawlTime' | 'validation'> {
  publishTime: string;
  crawlTime: string;
  validation: Omit<Article['validation'], 'lastCheckedAt'> & {
    lastCheckedAt: string;
  };
}

interface ServerArticlesResponse {
  articles: SerializedArticle[];
  sourceStatuses: SourceStatus[];
}

function reviveArticle(article: SerializedArticle): Article {
  return {
    ...article,
    publishTime: new Date(article.publishTime),
    crawlTime: new Date(article.crawlTime),
    validation: {
      ...article.validation,
      lastCheckedAt: new Date(article.validation.lastCheckedAt),
    },
  };
}

export async function fetchServerArticles(categoryId: string, force = false): Promise<ArticlePipelineResult | null> {
  const params = new URLSearchParams({ category: categoryId, limit: '60' });
  if (force) params.set('refresh', '1');

  const response = await fetch(`/api/articles?${params.toString()}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) return null;

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) return null;

  const data = await response.json() as ServerArticlesResponse;
  if (!Array.isArray(data.articles) || !Array.isArray(data.sourceStatuses)) return null;

  return {
    articles: data.articles.map(reviveArticle),
    sourceStatuses: data.sourceStatuses,
  };
}
