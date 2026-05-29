export const APP_CONFIG = {
  name: '热点资讯',
  description: '实时更新的新闻资讯网站',
  version: '1.0.0',
  author: 'Hot News Team',
  keywords: ['news', 'ai', 'medical', 'health', 'social'],
  
  contact: {
    email: 'contact@hotnews.example.com',
    website: 'https://hotnews.example.com',
  },
  
  social: {
    github: 'https://github.com/example/hot-news-web',
    twitter: '@hotnews',
    weibo: '@热点资讯',
  },
  
  limits: {
    maxTitleLength: 100,
    maxSummaryLength: 300,
    maxContentLength: 50000,
    maxTags: 10,
    maxRelatedArticles: 5,
    pageSize: 20,
    maxComments: 100,
  },
  
  features: {
    enableSearch: true,
    enableComments: true,
    enableSharing: true,
    enableNotifications: true,
    enableAutoUpdate: true,
    enableDarkMode: false,
  },
  
  ui: {
    defaultTheme: 'light',
    primaryColor: '#3b82f6',
    defaultCategory: 'ai-hot',
    showUpdateIndicator: true,
    showRatingBadge: true,
    showSourceLink: true,
    enableAnimations: true,
  },
  
  cache: {
    enableServiceWorker: false,
    cacheTimeout: 300000,
    maxCacheSize: 50,
  },
} as const;

export const API_ENDPOINTS = {
  articles: '/api/articles',
  categories: '/api/categories',
  sources: '/api/sources',
  search: '/api/search',
  user: '/api/user',
  comments: '/api/comments',
} as const;

export const STORAGE_KEYS = {
  userPreferences: 'hotnews_preferences',
  favoriteArticles: 'hotnews_favorites',
  readHistory: 'hotnews_history',
  notifications: 'hotnews_notifications',
  theme: 'hotnews_theme',
} as const;
