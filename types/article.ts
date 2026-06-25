import type { NewsRating } from '../config/news-rating';
export type { NewsRating } from '../config/news-rating';
export type { ArticleImportance } from '../config/importance';

export interface Article {
  id: string;
  title: string;
  subtitle?: string;
  summary: string;
  content: string;
  publishTime: Date;
  crawlTime: Date;
  source: string;
  sourceUrl: string;
  sourceId?: string;
  author?: string;
  rating: NewsRating;
  importance: 'A' | 'B' | 'C';
  category: Category;
  subcategory?: Subcategory;
  tags: string[];
  coverImage?: string;
  readCount?: number;
  likeCount?: number;
  status: 'draft' | 'published' | 'archived' | 'pending-review';
  validation: ValidationInfo;
  popularityMetrics?: PopularityMetrics;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon?: string;
}

export interface Subcategory {
  id: string;
  name: string;
  slug: string;
}

export interface ValidationInfo {
  score: number;
  status: 'verified' | 'pending' | 'warning' | 'rejected';
  sources?: string[];
  checks: ValidationCheck[];
  issues: ValidationIssue[];
  lastCheckedAt: Date;
}

export interface ValidationCheck {
  id: string;
  name: string;
  passed: boolean;
  score: number;
  maxScore: number;
}

export interface ValidationIssue {
  id: string;
  type: 'warning' | 'error';
  message: string;
  severity: number;
}

export interface PopularityMetrics {
  viewCount: number;
  shareCount: number;
  commentCount: number;
  favoriteCount: number;
  trendingScore: number;
  socialEngagement: number;
}

export interface ArticleListQuery {
  categoryId?: string;
  subcategoryId?: string;
  rating?: NewsRating;
  tag?: string;
  keyword?: string;
  page?: number;
  pageSize?: number;
  sortBy?: 'publishTime' | 'readCount' | 'likeCount' | 'rating' | 'trending';
  sortOrder?: 'asc' | 'desc';
  validationStatus?: 'verified' | 'pending' | 'warning';
}

export interface ArticleDetail extends Article {
  comments: Comment[];
  relatedArticles: Article[];
}

export interface Comment {
  id: string;
  articleId: string;
  userId: string;
  userName: string;
  content: string;
  createdAt: Date;
  likeCount: number;
  replies?: Comment[];
}
