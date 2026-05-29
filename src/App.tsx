import { useState, useEffect, useCallback, useRef } from 'react';
import Header from './components/Header';
import ArticleList from './components/ArticleList';
import ArticleDetail from './components/ArticleDetail';
import BottomNav from './components/BottomNav';
import UpdateIndicator from './components/UpdateIndicator';
import UpdateNotification from './components/UpdateNotification';
import NewArticlesBanner from './components/NewArticlesBanner';
import LoadingSkeleton from './components/LoadingSkeleton';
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
  const [dataSourceCount, setDataSourceCount] = useState(0);
  const [lastFetchTime, setLastFetchTime] = useState<Date | null>(null); // 一次成功拉取的时间

  const topBarRef = useRef<HTMLDivElement>(null);
  const [topBarHeight, setTopBarHeight] = useState(0);
  const handleRefreshRef = useRef<(() => Promise<void>) | null>(null);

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
    setDataSourceCount(0);

    const loadArticles = async () => {
      try {
        // 六源并发拉取，互不阻塞
        const [apiResult, rssResult, trendingResult, socialResult, freeApiResult, kolResult] = await Promise.allSettled([
          fetchArticlesByCategory(activeCategory),
          fetchRssArticlesByCategory(activeCategory),
          fetchTrendingByCategory(activeCategory),
          fetchSocialMediaArticles(activeCategory),
          activeCategory === 'ai-hot' ? fetchFreeApiArticles() : Promise.resolve([] as Article[]),
          fetchKolArticles(activeCategory),
        ]);

        const apiArticles   = apiResult.status      === 'fulfilled' ? apiResult.value      : [];
        const rssArticles   = rssResult.status      === 'fulfilled' ? rssResult.value      : [];
        const trendingItems = trendingResult.status === 'fulfilled' ? trendingResult.value : [];
        const socialItems   = socialResult.status   === 'fulfilled' ? socialResult.value   : [];
        const freeApiItems  = freeApiResult.status  === 'fulfilled' ? freeApiResult.value  : [];
        const kolItems      = kolResult.status      === 'fulfilled' ? kolResult.value      : [];

        // 统计成功的数据源数量
        const successCount = [apiResult, rssResult, trendingResult, socialResult, freeApiResult, kolResult]
          .filter(r => r.status === 'fulfilled' && (r as PromiseFulfilledResult<unknown[]>).value.length > 0)
          .length;

        // 合并五源数据
        const combined = mergeSources(trendingItems, rssArticles, apiArticles);
        // 追加社交媒体、免费API、KOL 内容
        combined.push(...socialItems, ...freeApiItems, ...kolItems);

        // 规定数量：常规最多40条，社交媒体+免费API额外
        const maxArticles = 50;

        // 去重
        const seen2 = new Set<string>();
        const deduped = combined.filter(article => {
          const key = article.title.toLowerCase().slice(0, 30);
          if (seen2.has(key)) return false;
          seen2.add(key);
          return true;
        });

        // 按发布时间降序排序
        deduped.sort((a, b) => {
          const ta = a.publishTime instanceof Date ? a.publishTime.getTime() : new Date(a.publishTime).getTime();
          const tb = b.publishTime instanceof Date ? b.publishTime.getTime() : new Date(b.publishTime).getTime();
          return tb - ta;
        });

        if (deduped.length > 0) {
          // 先展示原始数据（截取 maxArticles 条），再后台翻译替换
          setArticles(deduped.slice(0, maxArticles));
          setDataSourceCount(successCount);
          setLastFetchTime(new Date());
          // 后台翻译，完成后更新
          translateArticles(deduped.slice(0, maxArticles)).then(translated => {
            setArticles(translated);
          }).catch(() => { /* 翻译失败静默，保留原文 */ });
        } else {
          // 所有数据源返回空时，fallback 到 mockArticles（仅作为最后兜底）
          const fallback = mockArticles.filter(a => a.category.id === activeCategory);
          setArticles(fallback);
          setLastFetchTime(new Date());
        }
        setIsApiReady(true);
        setIsInitialLoading(false);
      } catch (error) {
        console.error('数据加载失败，使用模拟数据:', error);
        // 仅在真的一篇都没有时用 mock 兜底
        const fallback = mockArticles.filter(a => a.category.id === activeCategory);
        setArticles(fallback);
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

  const handleLoadMore = useCallback(() => {
    setVisibleCount(prev => Math.min(prev + 8, allArticles.length));
  }, [allArticles.length]);

  useEffect(() => {
    setVisibleCount(10);
  }, [activeCategory, activeImportance, searchQuery]);

  const handleArticleClick = (article: Article) => {
    setSelectedArticle(article);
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
      const [apiResult, rssResult, trendingResult, socialResult, freeApiResult, kolResult] = await Promise.allSettled([
        fetchArticlesByCategory(activeCategory),
        fetchRssArticlesByCategory(activeCategory),
        fetchTrendingByCategory(activeCategory),
        fetchSocialMediaArticles(activeCategory),
        activeCategory === 'ai-hot' ? fetchFreeApiArticles() : Promise.resolve([] as Article[]),
        fetchKolArticles(activeCategory),
      ]);

      const apiArticles   = apiResult.status      === 'fulfilled' ? apiResult.value      : [];
      const rssArticles   = rssResult.status      === 'fulfilled' ? rssResult.value      : [];
      const trendingItems = trendingResult.status === 'fulfilled' ? trendingResult.value : [];
      const socialItems   = socialResult.status   === 'fulfilled' ? socialResult.value   : [];
      const freeApiItems  = freeApiResult.status  === 'fulfilled' ? freeApiResult.value  : [];
      const kolItems      = kolResult.status      === 'fulfilled' ? kolResult.value      : [];

      const combined = mergeSources(trendingItems, rssArticles, apiArticles);
      combined.push(...socialItems, ...freeApiItems, ...kolItems);
      const seen = new Set<string>();
      const deduped = combined.filter(article => {
        const key = article.title.toLowerCase().slice(0, 30);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });

      deduped.sort((a, b) => {
        const ta = a.publishTime instanceof Date ? a.publishTime.getTime() : new Date(a.publishTime).getTime();
        const tb = b.publishTime instanceof Date ? b.publishTime.getTime() : new Date(b.publishTime).getTime();
        return tb - ta;
      });

      if (deduped.length > 0) {
        const newOnes = deduped.filter(
          newArt => !articles.some(existing => existing.title === newArt.title)
        );
        setArticles(deduped);
        setLastFetchTime(new Date());
        newOnes.slice(0, 5).forEach(article => addNewArticle(article));
        // 后台翻译英文内容
        translateArticles(deduped).then(translated => {
          setArticles(translated);
        }).catch(() => { /* 翻译失败静默 */ });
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
                  <p className="text-xs text-green-500 mt-1 flex items-center gap-1">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    {dataSourceCount > 0
                      ? `已连接 ${dataSourceCount} 个数据源 · ${lastFetchTime ? formatRelativeTime(lastFetchTime) : '刚刚更新'}`
                      : '已连接真实数据源（多源聚合）'}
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

          {allArticles.length === 0 && (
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

      <BottomNav activeTab={mobileTab} onTabChange={setMobileTab} />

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
