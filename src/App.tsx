import { useState, useEffect, useCallback, useRef } from 'react';
import Header from './components/Header';
import ArticleList from './components/ArticleList';
import ArticleDetail from './components/ArticleDetail';
import BottomNav from './components/BottomNav';
import UpdateIndicator from './components/UpdateIndicator';
import UpdateNotification from './components/UpdateNotification';
import NewArticlesBanner from './components/NewArticlesBanner';
import LoadingSkeleton from './components/LoadingSkeleton';
import CategoryMenu from './components/CategoryMenu';
import SearchPanel from './components/SearchPanel';
import { useRealtimeUpdates } from './hooks/useRealtimeUpdates';
import { CATEGORIES } from '../config/categories';
import type { Article } from '../types/article';
import { mockArticles } from './data/mockArticles';
import { fetchArticlesByCategory } from './services/newsApi';
import { fetchRssArticlesByCategory } from './services/rssService';
import { fetchTrendingByCategory } from './services/trendingService';
import { translateArticles } from './services/translateService';
import { fetchSocialMediaArticles } from './services/socialMediaService';
import { fetchFreeApiArticles } from './services/freeApiService';
import { fetchKolArticles } from './services/kolService';
import {
  fetchServerArticles,
  type ArticlePipelineResult,
  type SourceStatus,
} from './services/serverArticleService';
import { buildValidationInfo, estimateEngagement } from './utils/articleQuality';

// ─────────────────────────────────────────────
// 辅助：构建合并数组（国内优先 80% / 国际 20%）
// 国内来源：热榜 + 国内RSS（source 含中文）
// 国际来源：国际RSS（source 全英文）+ 国际API
// ─────────────────────────────────────────────

/** 格式化相对时间显示 */
function formatRelativeTime(date: Date): string {
  const now = Date.now();
  const diff = now - date.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  
  if (seconds < 10) return '刚刚更新';
  if (seconds < 60) return `${seconds}秒前更新`;
  if (minutes < 60) return `${minutes}分钟前更新`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}小时前更新`;
  return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
}

function mergeSources(
  trendingItems: Article[],
  rssArticles: Article[],
  apiArticles: Article[],
): Article[] {
  const isChineseSource = (a: Article) => /[\u4e00-\u9fa5]/.test(a.source || '');

  const domestic = [...trendingItems, ...rssArticles.filter(isChineseSource)];
  const international = [...rssArticles.filter(a => !isChineseSource(a)), ...apiArticles];

  // 国际内容最多占总量 20%（至少保留 5 条，保证有国际视角）
  const total = domestic.length + international.length;
  const maxIntl = total > 0 ? Math.max(Math.ceil(total * 0.2), 5) : 5;

  return [...domestic, ...international.slice(0, maxIntl)];
}

const inflightArticleLoads = new Map<string, Promise<ArticlePipelineResult>>();

function dedupeAndSortArticles(articles: Article[]): Article[] {
  const seen = new Set<string>();
  const deduped = articles.filter(article => {
    const key = `${article.source}-${article.title}`.toLowerCase().slice(0, 60);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return deduped.sort((a, b) => {
    const ta = a.publishTime instanceof Date ? a.publishTime.getTime() : new Date(a.publishTime).getTime();
    const tb = b.publishTime instanceof Date ? b.publishTime.getTime() : new Date(b.publishTime).getTime();
    return tb - ta;
  });
}

function markFallbackArticles(articles: Article[]): Article[] {
  return articles.map(article => {
    const engagement = estimateEngagement(`${article.source}-${article.title}`, 0.5);
    return {
      ...article,
      tags: Array.from(new Set([...(article.tags || []), '兜底示例'])).slice(0, 5),
      readCount: article.readCount ?? engagement.readCount,
      likeCount: article.likeCount ?? engagement.likeCount,
      validation: buildValidationInfo({
        title: article.title,
        source: article.source,
        sources: [article.source],
        url: article.sourceUrl,
        isFallback: true,
        issues: ['真实数据源未返回内容时的兜底示例'],
      }),
    };
  });
}

async function fetchArticlePipeline(categoryId: string, force = false): Promise<ArticlePipelineResult> {
  const cacheKey = categoryId;
  if (!force && inflightArticleLoads.has(cacheKey)) {
    return inflightArticleLoads.get(cacheKey)!;
  }

  const loadPromise = (async () => {
    try {
      const serverResult = await fetchServerArticles(categoryId, force);
      if (serverResult) return serverResult;
    } catch {
      // 本地开发或服务端接口不可用时，继续使用浏览器端兜底抓取。
    }

    const sourceDefs = [
      { id: 'news-api', label: '国际新闻 API', fetcher: () => fetchArticlesByCategory(categoryId) },
      { id: 'rss', label: 'RSS/官方媒体', fetcher: () => fetchRssArticlesByCategory(categoryId) },
      { id: 'trending', label: '热榜平台', fetcher: () => fetchTrendingByCategory(categoryId) },
      { id: 'social', label: '社交媒体搜索', fetcher: () => fetchSocialMediaArticles(categoryId) },
      ...(categoryId === 'ai-hot'
        ? [{ id: 'free-api', label: '开源社区 API', fetcher: () => fetchFreeApiArticles() }]
        : []),
      { id: 'kol', label: '公众号/KOL', fetcher: () => fetchKolArticles(categoryId) },
    ];

    const settled = await Promise.allSettled(sourceDefs.map(source => source.fetcher()));
    const buckets = new Map<string, Article[]>();
    const sourceStatuses = sourceDefs.map((source, index): SourceStatus => {
      const result = settled[index];
      if (result.status === 'rejected') {
        buckets.set(source.id, []);
        return { id: source.id, label: source.label, count: 0, state: 'failed' };
      }
      buckets.set(source.id, result.value);
      return {
        id: source.id,
        label: source.label,
        count: result.value.length,
        state: result.value.length > 0 ? 'success' : 'empty',
      };
    });

    const combined = mergeSources(
      buckets.get('trending') || [],
      buckets.get('rss') || [],
      buckets.get('news-api') || [],
    );
    combined.push(
      ...(buckets.get('social') || []),
      ...(buckets.get('free-api') || []),
      ...(buckets.get('kol') || []),
    );

    return {
      articles: dedupeAndSortArticles(combined).slice(0, 60),
      sourceStatuses,
    };
  })().finally(() => {
    inflightArticleLoads.delete(cacheKey);
  });

  inflightArticleLoads.set(cacheKey, loadPromise);
  return loadPromise;
}

export default function App() {
  const [activeCategory, setActiveCategory] = useState('ai-hot');
  const [activeImportance, setActiveImportance] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState('home');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [scrollToTop, setScrollToTop] = useState(false);
  const [updateInterval, setUpdateInterval] = useState(300); // 5 分钟自动刷新
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(10);
  const [isApiReady, setIsApiReady] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true); // 首次加载是否完成
  const [sourceStatuses, setSourceStatuses] = useState<SourceStatus[]>([]);
  const [isUsingFallback, setIsUsingFallback] = useState(false);
  const [lastFetchTime, setLastFetchTime] = useState<Date | null>(null); // 一次成功拉取的时间
  const [showCategoryMenu, setShowCategoryMenu] = useState(false);
  const [showSearchPanel, setShowSearchPanel] = useState(false);

  const topBarRef = useRef<HTMLDivElement>(null);
  const [topBarHeight, setTopBarHeight] = useState(0);
  const handleRefreshRef = useRef<(() => Promise<void>) | null>(null);
  const loadSeqRef = useRef(0);

  useEffect(() => {
    const el = topBarRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setTopBarHeight(el.offsetHeight);
    });
    ro.observe(el);
    setTopBarHeight(el.offsetHeight);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    // 切换板块时：清空旧数据 + 显示加载状态，不再先用 mock 数据占位
    setArticles([]);
    setIsApiReady(false);
    setIsInitialLoading(true);
    setSourceStatuses([]);
    setIsUsingFallback(false);
    const loadSeq = loadSeqRef.current + 1;
    loadSeqRef.current = loadSeq;

    const loadArticles = async () => {
      try {
        const result = await fetchArticlePipeline(activeCategory);
        if (loadSeqRef.current !== loadSeq) return;

        setSourceStatuses(result.sourceStatuses);
        if (result.articles.length > 0) {
          // 先展示原始数据（截取 maxArticles 条），再后台翻译替换
          setArticles(result.articles);
          setIsUsingFallback(false);
          setLastFetchTime(new Date());
          // 后台翻译，完成后更新
          translateArticles(result.articles).then(translated => {
            if (loadSeqRef.current !== loadSeq) return;
            setArticles(translated);
          }).catch(() => { /* 翻译失败静默，保留原文 */ });
        } else {
          // 所有数据源返回空时，fallback 到 mockArticles（仅作为最后兜底）
          const fallback = markFallbackArticles(mockArticles.filter(a => a.category.id === activeCategory));
          setArticles(fallback);
          setIsUsingFallback(true);
          setLastFetchTime(new Date());
        }
        setIsApiReady(true);
        setIsInitialLoading(false);
      } catch (error) {
        console.error('数据加载失败，使用模拟数据:', error);
        if (loadSeqRef.current !== loadSeq) return;
        // 仅在真的一篇都没有时用 mock 兜底
        const fallback = markFallbackArticles(mockArticles.filter(a => a.category.id === activeCategory));
        setArticles(fallback);
        setIsUsingFallback(true);
        setIsApiReady(true);
        setIsInitialLoading(false);
      }
    };
    loadArticles();
  }, [activeCategory]);

  const {
    newArticles,
    notifications,
    lastUpdate,
    isLoading,
    hasUnread,
    isAutoUpdating,
    addNewArticle,
    clearUnread,
    dismissNotification,
    toggleAutoUpdate,
  } = useRealtimeUpdates({
    categoryId: activeCategory,
    enabled: true,
    interval: updateInterval * 1000,
    onFetch: async () => {
      if (handleRefreshRef.current) {
        await handleRefreshRef.current();
      }
    },
  });

  const filteredArticles = articles.filter(article => {
    const categoryMatch = article.category.id === activeCategory;
    const importanceMatch = activeImportance === null || article.importance === activeImportance;
    const q = searchQuery.trim().toLowerCase();
    const searchMatch = !q ||
      article.title.toLowerCase().includes(q) ||
      article.summary.toLowerCase().includes(q) ||
      article.source.toLowerCase().includes(q) ||
      article.tags.some(tag => tag.toLowerCase().includes(q));
    return categoryMatch && importanceMatch && searchMatch;
  });

  const allArticles = [...newArticles, ...filteredArticles];
  const visibleArticles = allArticles.slice(0, visibleCount);
  const hasMore = visibleCount < allArticles.length;
  const connectedSourceCount = sourceStatuses.filter(source => source.state === 'success').length;
  const failedSourceCount = sourceStatuses.filter(source => source.state === 'failed').length;
  const totalSourceCount = sourceStatuses.length;

  const handleLoadMore = useCallback(() => {
    setVisibleCount(prev => Math.min(prev + 8, allArticles.length));
  }, [allArticles.length]);

  useEffect(() => {
    setVisibleCount(10);
  }, [activeCategory, activeImportance, searchQuery]);

  const handleArticleClick = (article: Article) => {
    setSelectedArticle(article);
  };

  const handleMobileTabChange = (tab: string) => {
    setMobileTab(tab);
    if (tab === 'home') {
      setSearchQuery('');
      setScrollToTop(true);
      return;
    }
    if (tab === 'categories') {
      setShowCategoryMenu(true);
      return;
    }
    if (tab === 'search') {
      setShowSearchPanel(true);
      return;
    }
    if (tab === 'trending') {
      setActiveImportance(null);
      setSearchQuery('热搜');
      setScrollToTop(true);
    }
  };

  const handleViewUpdates = useCallback(() => {
    if (newArticles.length > 0) {
      setArticles(prev => [...newArticles, ...prev]);
    }
    clearUnread();
    setScrollToTop(true);
  }, [newArticles, clearUnread]);

  const handleRefresh = useCallback(async () => {
    try {
      const result = await fetchArticlePipeline(activeCategory, true);
      setSourceStatuses(result.sourceStatuses);

      if (result.articles.length > 0) {
        const newOnes = result.articles.filter(
          newArt => !articles.some(existing => existing.title === newArt.title)
        );
        setArticles(result.articles);
        setIsUsingFallback(false);
        setLastFetchTime(new Date());
        newOnes.slice(0, 5).forEach(article => addNewArticle(article));
        // 后台翻译英文内容
        translateArticles(result.articles).then(translated => {
          setArticles(translated);
        }).catch(() => { /* 翻译失败静默 */ });
      } else {
        setArticles(markFallbackArticles(mockArticles.filter(a => a.category.id === activeCategory)));
        setIsUsingFallback(true);
      }
    } catch (error) {
      console.error('刷新失败:', error);
    }
  }, [activeCategory, articles, addNewArticle]);
  handleRefreshRef.current = handleRefresh;

  useEffect(() => {
    if (scrollToTop) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setScrollToTop(false);
    }
  }, [scrollToTop]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div ref={topBarRef} className="fixed top-0 left-0 right-0 z-40">
        <Header 
          activeCategory={activeCategory} 
          onCategoryChange={setActiveCategory}
          activeImportance={activeImportance}
          onImportanceChange={setActiveImportance}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
        <UpdateIndicator
          hasUnread={hasUnread}
          unreadCount={newArticles.length}
          lastUpdate={lastUpdate}
          isLoading={isLoading}
          isAutoUpdating={isAutoUpdating}
          updateInterval={updateInterval}
          onRefresh={handleRefresh}
          onToggleAutoUpdate={toggleAutoUpdate}
          onViewUpdates={handleViewUpdates}
          onUpdateIntervalChange={setUpdateInterval}
        />
      </div>
      
      <main style={{ paddingTop: topBarHeight || 160 }} className="pb-20 md:pb-8">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
          <div className="mb-4 sm:mb-6">
            {CATEGORIES.find(c => c.id === activeCategory) && (
              <>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900">
                  {CATEGORIES.find(c => c.id === activeCategory)!.icon} {CATEGORIES.find(c => c.id === activeCategory)!.name}
                </h1>
                <p className="text-sm sm:text-base text-gray-500 mt-1">
                  {CATEGORIES.find(c => c.id === activeCategory)!.description}
                </p>
                {isApiReady && (
                  <p className={`text-xs mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 ${
                    isUsingFallback ? 'text-amber-600' : 'text-green-600'
                  }`}>
                    <span className={`w-2 h-2 rounded-full ${isUsingFallback ? 'bg-amber-500' : 'bg-green-500 animate-pulse'}`} />
                    {isUsingFallback
                      ? `真实源暂无可用内容，当前为兜底示例 · ${lastFetchTime ? formatRelativeTime(lastFetchTime) : '刚刚更新'}`
                      : `已连接 ${connectedSourceCount}/${totalSourceCount || connectedSourceCount} 个数据源 · ${lastFetchTime ? formatRelativeTime(lastFetchTime) : '刚刚更新'}`}
                    {failedSourceCount > 0 && (
                      <span className="text-amber-600">
                        {failedSourceCount} 个源异常
                      </span>
                    )}
                  </p>
                )}
                {activeImportance && (
                  <p className="text-xs text-gray-400 mt-1">
                    当前筛选：{activeImportance === 'A' ? '重要' : activeImportance === 'B' ? '一般' : '普通'}
                  </p>
                )}
              </>
            )}
          </div>

          {/* 首次加载骨架屏 —— 替代原来的 mock 数据占位 */}
          {isInitialLoading ? (
            <LoadingSkeleton count={8} />
          ) : (
            <ArticleList 
              articles={visibleArticles} 
              layout="list"
              onArticleClick={handleArticleClick}
              hasMore={hasMore}
              onLoadMore={handleLoadMore}
            />
          )}

          {!isInitialLoading && allArticles.length === 0 && (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">{searchQuery ? '🔍' : '📭'}</div>
              <p className="text-gray-500">
                {searchQuery ? `未找到与"${searchQuery}"相关的新闻` : '暂无符合条件的新闻'}
              </p>
              <div className="flex gap-3 justify-center mt-4">
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="text-blue-600 hover:text-blue-700 text-sm"
                  >
                    清除搜索
                  </button>
                )}
                {activeImportance && (
                  <button
                    onClick={() => setActiveImportance(null)}
                    className="text-blue-600 hover:text-blue-700 text-sm"
                  >
                    清除筛选条件
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      <BottomNav activeTab={mobileTab} onTabChange={handleMobileTabChange} />

      {showCategoryMenu && (
        <CategoryMenu
          categories={CATEGORIES.map(category => ({
            id: category.id,
            name: category.name,
            icon: category.icon,
          }))}
          activeCategory={activeCategory}
          onCategoryChange={(categoryId) => {
            setActiveCategory(categoryId);
            setMobileTab('home');
          }}
          onClose={() => {
            setShowCategoryMenu(false);
            setMobileTab('home');
          }}
        />
      )}

      {showSearchPanel && (
        <SearchPanel
          articles={allArticles}
          onArticleClick={handleArticleClick}
          onClose={() => {
            setShowSearchPanel(false);
            setMobileTab('home');
          }}
        />
      )}

      {newArticles.length > 0 && (
        <NewArticlesBanner
          count={newArticles.length}
          articles={newArticles}
          onView={handleViewUpdates}
        />
      )}

      {notifications.length > 0 && (
        <UpdateNotification
          article={notifications[0].article}
          type={notifications[0].type}
          onDismiss={() => dismissNotification(notifications[0].id)}
          onClick={() => {
            handleArticleClick(notifications[0].article);
            dismissNotification(notifications[0].id);
          }}
        />
      )}

      {selectedArticle && (
        <ArticleDetail 
          article={selectedArticle} 
          onClose={() => setSelectedArticle(null)} 
        />
      )}
    </div>
  );
}
